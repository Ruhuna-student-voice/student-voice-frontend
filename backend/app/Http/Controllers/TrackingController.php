<?php

namespace App\Http\Controllers;

use App\Models\OfficerComplaint;
use App\Models\StatusHistory;
use App\Models\Student;
use App\Services\VerificationCodes;
use App\Services\Voice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class TrackingController extends Controller
{
    private function lookup(Request $request): ?OfficerComplaint
    {
        $data = $request->validate(['reference' => 'required|string|max:100', 'email' => 'required|email']);

        return OfficerComplaint::where('reference', strtoupper($data['reference']))
            ->whereHas('student', fn ($q) => $q->where('email', $data['email']))->first();
    }

    public function send(Request $request, VerificationCodes $codes)
    {
        $case = $this->lookup($request);
        if ($case) {
            $codes->send($case->student, 'track:'.$case->id);
        }

        return ['message' => 'If the details match, a code will arrive by email.'];
    }

    public function check(Request $request, VerificationCodes $codes)
    {
        $request->validate(['code' => 'required|digits:6']);
        $case = $this->lookup($request);
        $token = $codes->consume($case?->student, 'track:'.$case?->id, $request->input('code'));

        return response()->json(compact('token'))->header('Cache-Control', 'no-store');
    }

    public function recover(Request $request)
    {
        $email = $request->validate(['email' => 'required|email'])['email'];
        $refs = OfficerComplaint::whereHas('student', fn ($q) => $q->where('email', $email))
            ->whereNotNull('reference')->latest('id')->pluck('reference');
        if ($refs->isNotEmpty()) {
            Mail::raw("Your Student Voice references:\n".$refs->implode("\n"),
                fn ($m) => $m->to($email)->subject('Student Voice reference recovery'));
        }

        return ['message' => 'If this email matches a case, we will send your references.'];
    }

    private function authorizedCase(Request $request, string $reference, bool $lock = false): OfficerComplaint
    {
        $student = $request->user();
        abort_unless($student instanceof Student, 403);
        $case = OfficerComplaint::where('student_id', $student->id)->where('reference', $reference)
            ->when($lock, fn ($q) => $q->lockForUpdate())->firstOrFail();
        abort_unless($student->tokenCan('track:'.$case->id), 403);

        return $case;
    }

    public function show(Request $request, string $reference)
    {
        $case = $this->authorizedCase($request, $reference);
        $history = $case->histories()->reorder('id')->get();
        $events = $history->filter(fn ($h) => $h->old_status !== $h->new_status || $h->student_message || $h->student_action)
            ->map(fn ($h) => [
                'id' => $h->id, 'at' => $h->created_at, 'status' => $h->old_status !== $h->new_status ? $h->new_status : null,
                'action' => $h->student_action, 'text' => $h->student_message, 'files' => $h->attachment_names,
            ])->values();

        return response()->json([
            'subject' => $case->subject, 'submitted' => $case->created_at,
            'status' => $case->status === 'pending' ? 'Submitted' : $case->status,
            'reviewer' => $case->isAwaitingDeanReview() ? 'Dean' : ($case->type === 'grievance' ? 'Chairperson' : 'Deputy Counselling'),
            'events' => $events,
        ])->header('Cache-Control', 'no-store');
    }

    public function respond(Request $request, string $reference)
    {
        $data = $request->validate([
            'ratings' => 'sometimes|array|size:3', 'ratings.*' => 'integer|min:1|max:5',
            'action' => 'required|in:reply,feedback,reopening',
            'text' => 'required_without:files|nullable|string|max:2000',
            'files' => 'prohibited_unless:action,reply|array|max:5',
            'files.*' => [...ComplaintController::FILE_RULES, 'max:'.(1024 * Voice::settings()['upload'])],
        ]);
        DB::transaction(function () use ($request, $reference, $data) {
            $case = $this->authorizedCase($request, $reference, true);
            $action = $data['action'];
            $old = $case->status;
            if ($action !== 'reply') {
                abort_unless(in_array($old, ['Resolved', 'Closed', 'Rejected']), 409, 'This case has no final decision yet.');
            }
            if ($action === 'feedback' && isset($data['ratings'])) {
                $case->update(['ratings' => json_encode(array_values($data['ratings']))]);
            }
            if ($action === 'reopening') {
                $case->update(['status' => 'Reopened']);
            }
            $names = ComplaintController::storeEvidence($case, $request);
            StatusHistory::create([
                'complaint_id' => $case->id, 'old_status' => $old, 'new_status' => $case->status,
                'student_action' => $action, 'student_message' => $data['text'] ?? 'Evidence attached',
                'attachment_names' => $names,
            ]);
            $case->touch();
        });

        return $this->show($request, $reference);
    }

    public function logout(Request $request, string $reference)
    {
        $this->authorizedCase($request, $reference);
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
