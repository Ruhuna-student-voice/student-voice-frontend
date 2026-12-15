<?php

namespace App\Http\Controllers;

use App\Models\ComplaintFile;
use App\Models\InternalNote;
use App\Models\OfficerComplaint;
use App\Models\StatusHistory;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class OfficerComplaintController extends Controller
{
    private const STATUSES = [
        'Submitted',
        'Under review',
        'Assigned',
        'Under investigation',
        'Awaiting information',
        'Awaiting decision',
        'Resolved',
        'Escalated',
        'Rejected',
        'Closed',
    ];

    private const DUE_DAYS = 7;

    private const CLOSED_STATUSES = ['Resolved', 'Closed', 'Rejected'];

    private function displayStatus(?string $status): string
    {
        return ($status === null || $status === 'pending') ? 'Submitted' : $status;
    }

    private function dueSql(): string
    {
        if (DB::getDriverName() === 'sqlite') {
            return "COALESCE(due_date, DATE(created_at, '+7 days'))";
        }

        return 'COALESCE(due_date, DATE_ADD(DATE(created_at), INTERVAL '.self::DUE_DAYS.' DAY))';
    }

    private function dueInfo($c): array
    {
        $due = $c->due_date
            ? Carbon::parse($c->due_date)->startOfDay()
            : $c->created_at->copy()->startOfDay()->addDays(self::DUE_DAYS);

        $closed = in_array($this->displayStatus($c->status), self::CLOSED_STATUSES, true);
        $daysLeft = (int) now()->startOfDay()->diffInDays($due, false);

        return [
            'due_date' => $due->toDateString(),
            'days_left' => $closed ? null : $daysLeft,
            'is_overdue' => ! $closed && $daysLeft < 0,
        ];
    }

    private function applySort($query, string $sort, string $today)
    {
        $due = $this->dueSql();
        $closed = "'".implode("','", self::CLOSED_STATUSES)."'";
        $priority = "CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END";

        return match ($sort) {
            'updated' => $query->orderByDesc('updated_at')->orderByDesc('id'),
            'priority' => $query->orderByRaw($priority)->orderByDesc('updated_at')->orderByDesc('id'),
            'due' => $query->orderByRaw("status IN ({$closed}) ASC")->orderByRaw("{$due} ASC")->orderByDesc('id'),
            default => $query
                ->orderByRaw("(status NOT IN ({$closed}) AND {$due} < ?) DESC", [$today])
                ->orderByRaw($priority)
                ->orderByRaw("{$due} ASC")
                ->orderByDesc('id'),
        };
    }

    public function index(Request $request)
    {
        $request->validate([
            'type' => ['nullable', Rule::in(['grievance', 'complaint'])],
            'status' => ['nullable', Rule::in(array_merge(self::STATUSES, ['Reopened']))],
            'priority' => ['nullable', Rule::in(['Low', 'Medium', 'High'])],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', Rule::in(['urgent', 'updated', 'priority', 'due'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $base = OfficerComplaint::forOfficer($request->user());
        if ($request->filled('type')) {
            $base->where('type', $request->input('type'));
        }

        $month = [now()->startOfMonth(), now()->endOfMonth()];

        $stats = [
            'open' => (clone $base)->whereNotIn('status', self::CLOSED_STATUSES)->count(),
            'under_investigation' => (clone $base)->where('status', 'Under investigation')->count(),
            'awaiting_decision' => (clone $base)->whereIn('status', ['Awaiting information', 'Awaiting decision'])->count(),
            'resolved_this_month' => (clone $base)->where('status', 'Resolved')->whereBetween('updated_at', $month)->count(),
        ];

        $query = clone $base;

        if ($request->filled('status')) {
            $status = $request->input('status');
            if ($status === 'Submitted') {
                $query->whereIn('status', ['Submitted', 'pending']);
            } else {
                $query->where('status', $status);
            }
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->input('priority'));
        }

        if ($request->filled('search')) {
            $term = '%'.addcslashes(trim($request->input('search')), '\\%_').'%';
            $query->where(function ($q) use ($term) {
                $q->where('reference', 'like', $term)
                    ->orWhere('subject', 'like', $term)
                    ->orWhere('description', 'like', $term);
            });
        }

        $page = $this->applySort($query, $request->input('sort', 'urgent'), now()->toDateString())
            ->paginate((int) $request->input('per_page', 15));

        $cases = collect($page->items())->map(fn ($c) => [
            'id' => $c->id,
            'reference_no' => $c->reference,
            'title' => $c->subject,
            'description' => $c->description,
            'type' => ucfirst($c->type),
            'category' => null,
            'status' => $this->displayStatus($c->status),
            'priority' => $c->priority,
            'assigned_role' => $c->officerRole(),
            ...$this->dueInfo($c),
            'created_at' => $c->created_at,
            'updated_at' => $c->updated_at,
        ]);

        return response()->json([
            'stats' => $stats,
            'cases' => $cases->values(),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'per_page' => $page->perPage(),
                'total' => $page->total(),
                'from' => $page->firstItem(),
                'to' => $page->lastItem(),
            ],
        ]);
    }

    public function show($id)
    {
        $c = OfficerComplaint::forOfficer(request()->user())->with(['student', 'files', 'notes.user', 'histories'])->findOrFail($id);

        return response()->json([
            'id' => $c->id,
            'reference_no' => $c->reference,
            'proctors' => User::where('role', 'deputy_proctor')->get(['id', 'name']),
            'assigned_deputy_proctor_id' => $c->assigned_deputy_proctor_id,
            'student_index_no' => $c->student->reg_no ?? '',
            'student_name' => $c->student->full_name ?? 'N/A',
            'student_email' => $c->student->email ?? 'N/A',
            'student_phone' => $c->student->phone ?? 'N/A',
            'title' => $c->subject,
            'description' => $c->description,
            'type' => ucfirst($c->type),
            'category' => null,
            'status' => $this->displayStatus($c->status),
            'priority' => $c->priority,
            'updated_at' => $c->updated_at,
            'files' => $c->files->map(fn ($f) => [
                'id' => $f->id,
                'name' => $f->original_name,
                'mime_type' => $f->mime,
                'size' => $f->size,
            ]),
            'notes' => $c->notes->map(fn ($n) => [
                'id' => $n->id,
                'note' => $n->note,
                'author' => $n->user->name ?? 'Staff',
                'created_at' => $n->created_at,
            ]),
            'history' => $c->histories->map(fn ($h) => [
                'id' => $h->id,
                'old_status' => $h->old_status,
                'new_status' => $h->new_status,
                'student_message' => $h->student_message,
                'student_action' => $h->student_action,
                'reason' => $h->reason,
                'created_at' => $h->created_at,
            ]),
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
            'student_message' => ['nullable', 'string', 'max:2000'],
            'reason' => ['nullable', 'string', 'max:2000'],
        ]);

        return DB::transaction(function () use ($id, $data) {
            $c = OfficerComplaint::forOfficer(request()->user())->lockForUpdate()->findOrFail($id);
            abort_if($c->isAwaitingDeanReview(), 409, 'The Dean is reviewing this case. Refresh it after the Dean returns it.');
            $old = $this->displayStatus($c->status);
            if ($old !== $data['status'] && in_array($data['status'], ['Resolved', 'Rejected', 'Closed', 'Escalated'], true)) {
                abort_unless(filled($data['reason'] ?? null), 422, 'A reason is required for a decision or escalation.');
            }
            $c->update(['status' => $data['status']]);

            StatusHistory::create([
                'complaint_id' => $c->id,
                'user_id' => request()->user()->id,
                'old_status' => $old,
                'new_status' => $data['status'],
                'student_message' => $data['student_message'] ?? null,
                'reason' => $data['reason'] ?? null,
            ]);

            if (! empty($data['student_message']) || $old !== $c->status) {
                $c->notifyStudent($data['student_message'] ?? 'Status updated to '.$c->status);
            }

            return response()->json(['message' => 'Status updated', 'status' => $c->status]);
        });
    }

    public function assign(Request $request, $id)
    {
        $data = $request->validate(['proctor_id' => ['present', 'nullable', 'integer',
            Rule::exists('users', 'id')->where('role', 'deputy_proctor')]]);

        return DB::transaction(function () use ($request, $id, $data) {
            $case = OfficerComplaint::forOfficer($request->user())->lockForUpdate()->findOrFail($id);
            abort_if($case->isAwaitingDeanReview(), 409, 'Awaiting Dean review.');
            $case->update(['assigned_deputy_proctor_id' => $data['proctor_id']]);
            StatusHistory::create([
                'complaint_id' => $id, 'user_id' => $request->user()->id,
                'old_status' => $case->status, 'new_status' => $case->status,
                'reason' => $data['proctor_id'] ? 'Assigned Deputy Proctor #'.$data['proctor_id'] : 'Assignment removed',
            ]);

            return response()->json(['message' => 'Assignment updated']);
        });
    }

    public function addNote(Request $request, $id)
    {
        $data = $request->validate(['note' => ['required', 'string', 'max:5000']]);

        $c = OfficerComplaint::forOfficer(request()->user())->findOrFail($id);
        $note = InternalNote::create([
            'complaint_id' => $c->id,
            'user_id' => request()->user()->id,
            'note' => $data['note'],
        ]);

        return response()->json(['message' => 'Note saved', 'id' => $note->id], 201);
    }

    public function file($id, $fileId)
    {
        OfficerComplaint::forOfficer(request()->user())->findOrFail($id);
        $file = ComplaintFile::where('complaint_id', $id)->findOrFail($fileId);

        abort_unless(Storage::disk('local')->exists($file->path), 404, 'File not found.');

        $mime = Storage::disk('local')->mimeType($file->path);
        $safe = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'];

        return Storage::disk('local')->response($file->path, $file->original_name, [
            'Content-Type' => in_array($mime, $safe) ? $mime : 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function updatePriority(Request $request, $id)
    {
        $data = $request->validate([
            'priority' => ['required', Rule::in(['Low', 'Medium', 'High'])],
        ]);

        $c = OfficerComplaint::forOfficer(request()->user())->findOrFail($id);
        $old = $c->priority;

        if ($old === $data['priority']) {
            return response()->json(['message' => 'Priority unchanged', 'priority' => $c->priority]);
        }

        $c->update(['priority' => $data['priority']]);
        $status = $this->displayStatus($c->status);

        StatusHistory::create([
            'complaint_id' => $c->id,
            'user_id' => request()->user()->id,
            'old_status' => $status,
            'new_status' => $status,
            'reason' => "Priority changed from {$old} to {$data['priority']}",
        ]);

        return response()->json(['message' => 'Priority updated', 'priority' => $c->priority]);
    }

    public function deleteNote($id, $noteId)
    {
        OfficerComplaint::forOfficer(request()->user())->findOrFail($id);
        $note = InternalNote::where('user_id', request()->user()->id)->where('complaint_id', $id)->findOrFail($noteId);
        $note->delete();

        return response()->json(['message' => 'Note deleted successfully']);
    }
}
