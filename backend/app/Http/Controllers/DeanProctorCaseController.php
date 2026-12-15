<?php

namespace App\Http\Controllers;

use App\Models\DeanDecision;
use App\Models\InternalNote;
use App\Models\OfficerComplaint;
use App\Models\StatusHistory;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class DeanProctorCaseController extends Controller
{
    private const CLOSED_STATUSES = ['Resolved', 'Closed', 'Rejected'];

    private const OUTCOMES = ['Upheld', 'Partially upheld', 'Dismissed'];

    private function visibleCases(Request $request): Builder
    {
        if ($request->user()->role === 'deputy_proctor') {
            return OfficerComplaint::where('assigned_deputy_proctor_id', $request->user()->id);
        }

        if (in_array($request->user()->role, ['chairperson', 'dcsc'], true)) {
            return OfficerComplaint::forOfficer($request->user());
        }

        return OfficerComplaint::where(function (Builder $query) {
            $query->whereIn('status', OfficerComplaint::DEAN_REVIEW_STATUSES)
                ->orWhereIn('id', DeanDecision::select('complaint_id'))
                ->orWhereIn('id', StatusHistory::whereNotNull('returned_to_role')->select('complaint_id'));
        });
    }

    private function status(?string $status): string
    {
        return $status === null || $status === 'pending' ? 'Submitted' : $status;
    }

    private function summary(OfficerComplaint $case): array
    {
        return [
            'id' => $case->id,
            'reference' => $case->reference ?? (string) $case->id,
            'subject' => $case->subject,
            'type' => ucfirst($case->type),
            'status' => $this->status($case->status),
            'updated_label' => $case->updated_at?->format('d M Y') ?? '—',
        ];
    }

    private function statistics(Builder $cases): array
    {
        return [
            ['key' => 'total', 'label' => 'Total cases', 'value' => (clone $cases)->count()],
            ['key' => 'open', 'label' => 'Open cases', 'value' => (clone $cases)->whereNotIn('status', self::CLOSED_STATUSES)->count()],
            ['key' => 'review', 'label' => 'Escalated or reopened', 'value' => (clone $cases)->whereIn('status', OfficerComplaint::DEAN_REVIEW_STATUSES)->count()],
            ['key' => 'closed', 'label' => 'Closed cases', 'value' => (clone $cases)->whereIn('status', self::CLOSED_STATUSES)->count()],
        ];
    }

    public function overview(Request $request): array
    {
        return ['stats' => $this->statistics($this->visibleCases($request))];
    }

    public function index(Request $request): array
    {
        $filters = $request->validate([
            'limit' => ['sometimes', 'integer', 'between:1,50'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        $cases = $this->visibleCases($request);
        if ($request->user()->role === 'dean') {
            $cases->orderByRaw('CASE WHEN status IN (?, ?) THEN 0 ELSE 1 END', OfficerComplaint::DEAN_REVIEW_STATUSES);
        }

        $cases->latest('updated_at')->orderByDesc('id');
        $limit = $filters['limit'] ?? 3;
        if (isset($filters['page'])) {
            $page = $cases->paginate($limit, ['*'], 'page', $filters['page']);

            return [
                'data' => $page->getCollection()->map(fn (OfficerComplaint $case) => $this->summary($case)),
                'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage()],
            ];
        }

        return ['data' => $cases->limit($limit)->get()->map(fn (OfficerComplaint $case) => $this->summary($case))];
    }

    private function recipientLabel(string $role): string
    {
        return $role === 'chairperson' ? 'Chairperson' : 'Deputy Counsellor';
    }

    private function history(OfficerComplaint $case): array
    {
        return $case->histories->map(fn (StatusHistory $entry) => [
            'id' => $entry->id,
            'date_label' => $entry->created_at?->format('d M Y') ?? '—',
            'event' => $this->status($entry->old_status).' → '.$this->status($entry->new_status),
            'comment' => $entry->student_action ? $entry->student_action.': '.$entry->student_message : $entry->reason,
        ])->all();
    }

    public function show(Request $request, int $id): array
    {
        $case = $this->visibleCases($request)->with('histories')->findOrFail($id);

        $dean = $request->user()->role === 'dean';
        $lastReturn = $case->histories->first(fn (StatusHistory $entry) => $entry->returned_to_role !== null);

        return ['data' => $this->summary($case) + [
            'description' => $case->description,
            'history' => $this->history($case),
            'can_resolve_and_return' => $dean && $case->isAwaitingDeanReview(),
            'return_destination' => $dean ? $this->recipientLabel($case->officerRole()) : null,
            'last_return_destination' => $lastReturn ? $this->recipientLabel($lastReturn->returned_to_role) : null,
        ]];
    }

    public function resolveAndReturn(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['comment' => ['required', 'string', 'max:2000']]);

        $destination = DB::transaction(function () use ($request, $id, $data) {
            $case = $this->visibleCases($request)->lockForUpdate()->findOrFail($id);
            abort_unless($case->isAwaitingDeanReview(), 409, 'This case is no longer awaiting a Dean decision.');

            $recipient = $this->recipientLabel($case->officerRole());
            $note = "Dean resolution returned to {$recipient}: ".$data['comment'];
            InternalNote::create([
                'complaint_id' => $case->id,
                'user_id' => $request->user()->id,
                'note' => $note,
            ]);
            StatusHistory::create([
                'complaint_id' => $case->id,
                'user_id' => $request->user()->id,
                'old_status' => $case->status,
                'new_status' => 'Resolved',
                'reason' => $note,
                'returned_to_role' => $case->officerRole(),
            ]);
            $case->update(['status' => 'Resolved']);
            $case->notifyStudent($data['outcome'] ?? 'The Dean has returned your case as resolved.');

            return $recipient;
        });

        return response()->json(['message' => "Case resolved and returned to the {$destination}."]);
    }

    public function file(Request $request, int $id, int $fileId)
    {
        $case = $this->visibleCases($request)->findOrFail($id);
        $file = $case->files()->findOrFail($fileId);
        $disk = Storage::disk('local');
        abort_unless($disk->exists($file->path), 404);

        return $disk->download($file->path, $file->original_name, ['X-Content-Type-Options' => 'nosniff']);
    }

    public function decision(Request $request, int $id): array
    {
        $case = $this->visibleCases($request)->with(['files', 'histories'])->findOrFail($id);
        $prior = DeanDecision::where('complaint_id', $case->id)->latest('id')->first();
        $review = $case->histories->first(fn ($entry) => in_array($entry->new_status, OfficerComplaint::DEAN_REVIEW_STATUSES, true));

        return ['data' => $this->summary($case) + [
            'can_decide' => $case->isAwaitingDeanReview(),
            'reason' => $review?->reason ?: ($review?->student_message ?: $case->description),
            'history' => $this->history($case),
            'outcomes' => self::OUTCOMES,
            'prior_decision' => $prior ? [
                'outcome' => $prior->decision,
                'rationale' => $prior->rationale,
                'student_visible_outcome' => $prior->outcome,
                'decided_label' => $prior->created_at->format('d M Y'),
            ] : null,
            'evidence' => $case->files->map(fn ($file) => [
                'id' => $file->id,
                'title' => $file->original_name,
                'submitted_by' => 'Case attachment',
                'submitted_on' => $file->created_at?->format('d M Y') ?? '—',
                'description' => null,
            ]),
        ]];
    }

    public function recordDecision(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'decision' => ['required', Rule::in(self::OUTCOMES)],
            'rationale' => ['required', 'string', 'max:5000'],
            'outcome' => ['required', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($request, $id, $data) {
            $case = $this->visibleCases($request)->lockForUpdate()->findOrFail($id);
            abort_unless($case->isAwaitingDeanReview(), 409, 'This case is no longer awaiting a Dean decision.');

            DeanDecision::create($data + ['complaint_id' => $case->id, 'decided_by' => $request->user()->id]);
            StatusHistory::create([
                'complaint_id' => $case->id,
                'user_id' => $request->user()->id,
                'old_status' => $case->status,
                'new_status' => 'Resolved',
                'student_message' => $data['outcome'],
                'reason' => $data['rationale'],
            ]);
            $case->update(['status' => 'Resolved']);
            $case->notifyStudent($data['outcome'] ?? 'The Dean has returned your case as resolved.');
        });

        return response()->json(['message' => 'Decision recorded.'], 201);
    }

    public function report(Request $request): array
    {
        return ['data' => $this->buildReport($request)];
    }

    public function pdf(Request $request): Response
    {
        return Pdf::loadView('dean-proctor-report', ['report' => $this->buildReport($request)])
            ->download('case-report.pdf');
    }

    private function buildReport(Request $request): array
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', Rule::when($request->filled('from'), 'after_or_equal:from')],
        ]);
        $cases = $this->visibleCases($request);
        $period = 'All submission dates';
        if (! empty($filters['from'])) {
            $cases->whereDate('created_at', '>=', $filters['from']);
            $period = 'From '.$filters['from'];
        }
        if (! empty($filters['to'])) {
            $cases->whereDate('created_at', '<=', $filters['to']);
            $period = ! empty($filters['from']) ? $period.' to '.$filters['to'] : 'Up to '.$filters['to'];
        }

        $stats = $this->statistics($cases);
        $rows = $cases->latest('updated_at')->orderByDesc('id')->limit(100)->get()->map(fn ($case) => [
            $case->reference ?? (string) $case->id, $case->subject, $this->status($case->status),
            $case->updated_at?->format('d M Y') ?? '—',
        ]);

        return [
            'title' => 'Case report',
            'role' => DeanProctorPortalController::title($request->user()->role),
            'period' => ['label' => $period],
            'generated_at' => now()->toIso8601String(),
            'stats' => $stats,
            'sections' => [[
                'title' => 'Cases',
                'total' => $stats[0]['value'],
                'columns' => ['Reference', 'Subject', 'Status', 'Updated'],
                'rows' => $rows,
                'empty' => 'No cases match this period.',
                'note' => $stats[0]['value'] > 100 ? 'Showing the 100 most recently updated cases.' : null,
            ]],
        ];
    }
}
