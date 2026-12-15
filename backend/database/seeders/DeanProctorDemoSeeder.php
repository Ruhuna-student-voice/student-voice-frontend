<?php

namespace Database\Seeders;

use App\Models\Committee;
use App\Models\OfficerComplaint;
use App\Models\StatusHistory;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DeanProctorDemoSeeder extends Seeder
{
    public function run(): void
    {
        $email = getenv('DEMO_PROCTOR_EMAIL') ?: 'proctor@example.test';
        $proctor = User::where('email', $email)->where('role', 'deputy_proctor')->first();

        if ($proctor === null) {
            throw new RuntimeException("No Deputy Proctor account found for {$email}. Set DEMO_PROCTOR_EMAIL to the email you use to sign in.");
        }

        $cases = [
            ['DP-01', 'complaint', 'Projector unavailable during tutorials', 'The projector in the tutorial room is out of service. The class requested a replacement room.', 'Submitted', 'The student submitted a facilities complaint.'],
            ['DP-02', 'complaint', 'Study room access after lectures', 'Students report that a booked study room is locked during the advertised evening hours.', 'Under review', 'The Deputy Proctor is checking the room booking schedule.'],
            ['DP-03', 'grievance', 'Laboratory group allocation', 'A timetable change left a student without a laboratory group. The student asked for an available slot.', 'Under investigation', 'The laboratory coordinator has been asked for the group roster.'],
            ['DEAN-01', 'grievance', 'Review of make-up assessment request', 'A student requested a review after a documented timetable clash prevented attendance at a make-up assessment.', 'Escalated', 'The committee requested a Dean review after checking both timetables.'],
            ['DEAN-02', 'grievance', 'Scholarship appeal with new evidence', 'The student submitted a dated receipt showing their scholarship documents were lodged before the deadline.', 'Reopened', 'New evidence was received after the initial review.'],
            ['DEAN-03', 'complaint', 'Access to a relocated lecture venue', 'A relocated lecture venue has no step-free access. The student requested an accessible location.', 'Escalated', 'The original department could not arrange an accessible venue and requested a Dean decision.'],
        ];

        $created = DB::transaction(function () use ($cases, $proctor) {
            $student = Student::firstOrCreate(
                ['reg_no' => 'DEMO/STAFF/001'],
                ['full_name' => 'Demo Student', 'email' => 'demo-student@example.test', 'phone' => '0000000000']
            );
            $committees = Committee::whereIn('type', ['complaint', 'grievance'])->orderBy('id')->get()->groupBy('type');
            $created = 0;

            foreach ($cases as [$reference, $type, $subject, $description, $status, $reason]) {
                $assignedToProctor = str_starts_with($reference, 'DP-');
                $complaint = OfficerComplaint::firstOrCreate(
                    ['reference' => 'DEMO-STAFF-'.$reference],
                    [
                        'student_id' => $student->id,
                        'type' => $type,
                        'committee_id' => $committees->get($type)?->first()?->id,
                        'subject' => '[Demo] '.$subject,
                        'description' => $description,
                        'status' => $status,
                        'priority' => $assignedToProctor ? 'Medium' : 'High',
                        'assigned_deputy_proctor_id' => $assignedToProctor ? $proctor->id : null,
                    ]
                );

                if ($complaint->wasRecentlyCreated) {
                    StatusHistory::create([
                        'complaint_id' => $complaint->id,
                        'old_status' => $status === 'Submitted' ? null : 'Submitted',
                        'new_status' => $status,
                        'reason' => $reason,
                    ]);
                    $created++;
                }
            }

            return $created;
        });

        $this->command?->info("Created {$created} demo case(s). Existing demo cases were kept.");
    }
}
