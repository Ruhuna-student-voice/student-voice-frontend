<?php

namespace App\Services;

use App\Models\OfficerComplaint as Cases;
use App\Models\StatusHistory;
use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

class Voice
{
    const CLOSED = ['Resolved', 'Rejected', 'Closed'];

    const DEFAULTS = [
        'categories' => 'Academic,Exam,Hostel,Facilities,IT,Disciplinary,Library,Canteen',
        'locations' => 'Main Library,Hostel B,Science Faculty,Canteen,Other',
        'days' => 7, 'auto' => true, 'leastBusy' => false, 'reminders' => true, 'email' => false, 'alerts' => true,
        'classify' => true, 'priority' => true, 'summary' => true, 'duplicates' => true, 'threshold' => 75, 'writing' => true, 'chat' => true, 'faq' => '',
        'otp' => 10, 'session' => 480, 'mfa' => false, 'upload' => 5, 'backup' => false, 'retention' => 30];

    public static function settings()
    {
        return DB::table('voice_settings')->get()->mapWithKeys(fn ($r) => [$r->name => json_decode($r->value, true)])->all() + self::DEFAULTS;
    }

    public static function save($k, $v)
    {
        DB::table('voice_settings')->updateOrInsert(['name' => $k], ['value' => json_encode($v)]);
    }

    public static function log($id, $action)
    {
        $u = auth()->user();
        DB::table('voice_events')->insert(['case_id' => $id, 'action' => $action, 'actor' => $u instanceof User ? $u->name : ($u ? 'Student' : 'System'), 'created_at' => now()]);
    }

    public static function ai($text, $mode = 'analyse', $others = [])
    {
        $s = self::settings();
        $faq = [];
        foreach (explode("\n", $s['faq'] ?? '') as $row) {
            if (str_contains($row, '|')) {
                $faq[] = [...explode('|', $row, 2), '/englishGuide'];
            }
        }
        $p = Process::timeout(60)->input(json_encode(compact('text', 'mode', 'faq') + ['others' => (object) $others, 'categories' => explode(',', $s['categories'])]))->run(['python3', '-B', base_path('../ai/assist.py')]);
        abort_unless($p->successful(), 503, 'Local assistant unavailable');

        return json_decode($p->output(), true);
    }

    public static function route($case, $data, $token)
    {
        $s = self::settings();
        $cat = $data['category'] ?? 'Other';
        $case->category = $cat;
        $case->location = $data['location'] ?? null;
        $case->qr_hash = hash('sha256', $token);
        $case->due_date = today()->addDays($s['deadlines'][$cat] ?? $s['days']);
        if (($s['routing'][$cat] ?? $s['leastBusy']) && $cat != 'Other' && $case->type === 'complaint') {
            $case->assigned_deputy_proctor_id = User::whereRole('deputy_proctor')->orderBy(Cases::selectRaw('count(*)')->whereColumn('assigned_deputy_proctor_id', 'users.id')->whereNotIn('status', self::CLOSED))->orderBy('id')->value('id');
        }
        $case->save();
        self::log($case->id, 'Submitted to '.$case->committee->type.' committee'.($case->assigned_deputy_proctor_id ? ' · Deputy #'.$case->assigned_deputy_proctor_id : ''));
    }

    public static function scope($u)
    {
        return match ($u->role) {
            'dcsc','chairperson' => Cases::forOfficer($u),
            'deputy_proctor' => Cases::where('assigned_deputy_proctor_id', $u->id),
            'dean' => Cases::whereIn('status', Cases::DEAN_REVIEW_STATUSES),
            default => abort(403)
        };
    }

    public static function sweep()
    {
        $s = self::settings();
        Cases::whereNotIn('status', [...self::CLOSED, 'Reopened', 'Escalated'])->where('due_date', '<=', today()->addDay())->eachById(function ($row) use ($s) {
            DB::transaction(function () use ($row, $s) {
                $c = Cases::lockForUpdate()->find($row->id);
                if (! $c || $c->status !== $row->status || ! $c->due_date || $c->due_date > today()->addDay()->toDateString()) {
                    return;
                }
                $late = $c->due_date < today()->toDateString();
                if ($late && $s['auto']) {
                    $old = $c->status;
                    $c->update(['status' => 'Escalated']);
                    StatusHistory::create(['complaint_id' => $c->id, 'old_status' => $old, 'new_status' => 'Escalated', 'reason' => 'SLA deadline passed', 'student_message' => 'Sent to Dean for review.']);
                    $action = 'Automatically escalated to Dean';
                } elseif (! $late && $s['reminders']) {
                    $action = 'Deadline reminder '.$c->due_date;
                    if (DB::table('voice_events')->where(['case_id' => $c->id, 'action' => $action])->exists()) {
                        return;
                    }
                } else {
                    return;
                }
                self::log($c->id, $action);
                if ($s['email']) {
                    DB::afterCommit(function () use ($c, $late, $action) {
                        try {
                            Mail::raw($action.'. Sign in to Student Voice.', fn ($m) => $m->bcc(User::whereRole($late ? 'dean' : $c->officerRole())->pluck('email')->all())->subject('Student Voice deadline'));
                        } catch (\Throwable $e) {
                            report($e);
                        }
                    });
                }
            });
        });
    }

    public static function backup()
    {
        abort_unless(DB::connection()->getDriverName() === 'sqlite', 422, 'SQLite only');
        $tmp = tempnam(sys_get_temp_dir(), 'voice');
        try {
            DB::statement('VACUUM INTO '.DB::getPdo()->quote($tmp));
            $disk = Storage::disk('local');
            $path = 'snapshots/'.now()->format('Ymd-His-u').'.enc';
            $bytes = file_get_contents($tmp);
            abort_unless($disk->put($path, Crypt::encryptString($bytes)) && Crypt::decryptString($disk->get($path)) === $bytes, 500);
            self::log(null, 'Database snapshot verified');
            $expiry = now()->subDays(self::settings()['retention'])->timestamp;
            foreach ($disk->files('snapshots') as $f) {
                if (str_ends_with($f,'.enc') && $disk->lastModified($f) < $expiry) {
                    $disk->delete($f);
                }
            }
        } finally {
            unlink($tmp);
        }
    }
}
