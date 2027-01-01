<?php

use App\Http\Middleware\RequireDeanProctorRole as Staff;
use App\Models\OfficerComplaint as Cases;
use App\Models\Student;
use App\Models\User;
use App\Services\Voice as V;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::prefix('voice')->group(function () {
    Route::get('options', fn () => array_intersect_key(V::settings(), array_flip(['categories', 'locations', 'writing', 'classify', 'chat', 'upload'])));
    Route::post('qr', function (Request $r) {
        $token = $r->validate(['token' => 'required|string|size:48'])['token'];

        return ['reference' => Cases::where('qr_hash', hash('sha256', $token))->firstOrFail()->reference];
    })->middleware('throttle:30,1');
    Route::post('chat', function (Request $r) {
        abort_unless(V::settings()['chat'], 403);

        return V::ai($r->validate(['text' => 'required|string|max:400'])['text'], 'chat');
    })->middleware('throttle:20,1');
    Route::post('assist', function (Request $r) {
        abort_unless($r->user() instanceof Student && $r->user()->tokenCan('submit'), 403);
        $data = $r->validate(['mode' => 'required|in:write,translate,analyse', 'text' => 'required|string|max:5000']);
        abort_unless(V::settings()[$data['mode'] === 'analyse' ? 'classify' : 'writing'], 403);

        return V::ai($data['text'], $data['mode']);
    })->middleware(['auth:sanctum', 'throttle:30,1']);
    Route::middleware(['auth:sanctum', Staff::class])->group(function () {
        Route::get('unread', function (Request $r) {
            $u = $r->user();

            return ['count' => V::settings()['alerts'] ? DB::table('voice_events')->whereIn('case_id', V::scope($u)->select('id'))->where('id', '>', $u->seen)->count() : 0];
        });
        Route::get('desk', function (Request $r) {
            $u = $r->user();
            $q = V::scope($u);
            $today = today()->toDateString();
            $events = V::settings()['alerts'] ? DB::table('voice_events')->whereIn('case_id', (clone $q)->select('id'))->latest('id')->limit(100)->get() : [];
            $cases = $q->get(['id', 'reference', 'category', 'location', 'status', 'priority', 'due_date', 'created_at'])->map(function ($c) use ($today) {
                $c->due_date ??= $c->created_at->addDays(7)->toDateString();
                $c->late = ! in_array($c->status, V::CLOSED) && $c->due_date < $today;

                return $c;
            });

            return ['cases' => $cases, 'events' => $events, 'seen' => $u->seen, 'soon' => today()->addDays(7)->toDateString()];
        });
        Route::post('seen', function (Request $r) {
            $u = $r->user();
            $u->seen = $r->validate(['id' => 'required|integer|min:0'])['id'];
            $u->save();

            return ['ok' => true];
        });
        Route::get('insight/{id}', function (Request $r, $id) {
            $q = V::scope($r->user());
            $c = (clone $q)->findOrFail($id);
            $s = V::settings();
            $others = $s['duplicates'] ? $q->where('id', '!=', $id)->latest('id')->limit(200)->get(['id', 'subject', 'reference', 'description']) : collect();
            $a = V::ai($c->description, 'analyse', $others->pluck('description', 'id')->all());
            $matches = $others->map(function ($o) use ($a) {
                $o->score = $a['matches'][$o->id] ?? 0;

                return $o;
            })->where('score', '>=', $s['threshold'])->sortByDesc('score')->take(6)->values();

            return ['matches' => $matches, 'bullets' => $s['summary'] ? $a['bullets'] : [], 'priority' => $s['priority'] ? $a['priority'] : null, 'reason' => $s['priority'] ? $a['reason'] : null, 'history' => DB::table('voice_events')->where('case_id', $id)->latest('id')->get()];
        });
        Route::post('link', function (Request $r) {
            $d = $r->validate(['a' => 'required|integer', 'b' => 'required|integer|different:a']);
            $cases = V::scope($r->user())->whereIn('id', array_values($d))->get();
            abort_unless($cases->count() === 2, 403);
            DB::transaction(function () use ($cases) {
                foreach ($cases as $i => $c) {
                    if (DB::table('voice_events')->where(['case_id' => $c->id, 'action' => 'Linked to '.$cases[1 - $i]->reference])->exists()) {
                        continue;
                    }
                    V::log($c->id, 'Linked to '.$cases[1 - $i]->reference);
                }
            });

            return ['ok' => true];
        });
        Route::get('analytics', function (Request $r) {
            abort_unless($r->user()->role === 'dean', 403);
            $r->validate(['from' => 'required|date_format:Y-m-d', 'to' => 'required|date_format:Y-m-d|after_or_equal:from']);
            $q = Cases::whereBetween('created_at', [$r->from.' 00:00:00', $r->to.' 23:59:59']);
            if ($r->filled('category')) {
                $q->where('category', $r->category);
            }
            $rows = $q->get();
            $ratings = $rows->pluck('ratings')->filter()->map(fn ($v) => round(array_sum(json_decode($v, true)) / 3));
            $locations = $rows->groupBy('location')->filter(fn ($g, $k) => $k && count($g) >= 5)->map(fn ($g) => $g->countBy('status'));
            $dimensions = ['Response time', 'Communication', 'Resolution quality'];
            $means = [];
            foreach ($dimensions as $i => $label) {
                $mean = $rows->pluck('ratings')->filter()->avg(fn ($v) => json_decode($v, true)[$i]);
                if ($mean !== null) {
                    $means[$label] = round($mean, 2);
                }
            }
            asort($means);

            return ['means' => $means, 'points' => V::settings()['points'] ?? [], 'total' => $rows->count(), 'categories' => $rows->countBy('category'), 'priority' => $rows->countBy('priority'), 'status' => $rows->countBy('status'), 'monthly' => $rows->countBy(fn ($c) => $c->created_at->format('Y-m'))->sortKeys(), 'ratings' => $ratings->countBy(), 'average' => $ratings->avg(), 'locations' => $locations, 'overdue' => $rows->whereNotIn('status', V::CLOSED)->filter(fn ($c) => $c->due_date && $c->due_date < today()->toDateString())->count(), 'days' => $rows->whereNotNull('resolved_at')->avg(fn ($c) => $c->created_at->diffInDays($c->resolved_at))];
        });
    });
    Route::middleware(['auth:sanctum', Staff::class.':super_admin'])->group(function () {
        Route::get('admin', function () {
            $disk = Storage::disk('local');

            return ['settings' => V::settings(), 'staff' => User::get(['id', 'name', 'email', 'role']), 'logs' => DB::table('voice_events')->whereNull('case_id')->latest('id')->limit(500)->get(), 'health' => ['Python assistant' => is_file(base_path('../ai/assist.py')) ? 'Installed' : 'Missing', 'Mail transport' => config('mail.default'), 'Database' => DB::connection()->getDriverName()], 'files' => array_reverse($disk->files('snapshots'))];
        });
        Route::post('backup', function () {
            V::backup();

            return ['ok' => true];
        })->middleware('throttle:2,1');
        Route::post('staff', function (Request $r) {
            $d = $r->validate(['id' => 'nullable|integer', 'name' => 'required|string|max:100', 'email' => 'required|email|max:200', 'role' => 'required|in:dcsc,chairperson,dean,deputy_proctor,inactive', 'password' => 'nullable|required_without:id|string|min:12|max:100']);
            DB::transaction(function () use ($d) {
                $u = isset($d['id']) ? User::lockForUpdate()->findOrFail($d['id']) : new User;
                abort_if($u->role === 'super_admin', 403);
                abort_if(User::whereEmail($d['email'])->where('id', '!=', $u->id ?? 0)->exists(), 422, 'Email already registered');
                $u->forceFill(array_filter($d))->save();
                $u->tokens()->delete();
                V::log(null, 'Updated staff #'.$u->id.' · '.$u->role);
            });

            return ['ok' => true];
        });
        Route::post('settings', function (Request $r) {
            $rules = ['points' => 'array|max:50', 'points.*' => 'array|size:2', 'points.*.0' => 'numeric|between:-90,90', 'points.*.1' => 'numeric|between:-180,180', 'categories' => 'required|string|max:500', 'locations' => 'required|string|max:500', 'days' => 'integer|min:1|max:365', 'session' => 'integer|min:10|max:480', 'threshold' => 'integer|min:10|max:100', 'otp' => 'integer|min:2|max:15', 'upload' => 'integer|min:1|max:5', 'retention' => 'integer|min:7|max:365', 'faq' => 'nullable|string|max:5000', 'deadlines' => 'array|max:50', 'deadlines.*' => 'integer|min:1|max:365', 'routing' => 'array|max:50', 'routing.*' => 'boolean'];
            foreach (V::DEFAULTS as $k => $v) {
                if (is_bool($v)) {
                    $rules[$k] = 'boolean';
                }
            }
            $data = $r->validate($rules);
            DB::transaction(function () use ($data) {
                foreach ($data as $k => $v) {
                    if ($v !== (V::settings()[$k] ?? null)) {
                        V::save($k, $v);
                        V::log(null, 'Changed '.$k);
                    }
                }
            });

            return ['ok' => true];
        });
    });
});
