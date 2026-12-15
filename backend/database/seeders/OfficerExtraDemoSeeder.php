<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OfficerExtraDemoSeeder extends Seeder
{
    public function run()
    {
        // Palamu wathawa awama data tikak delete karanawa (Aye run kaloth duplicate nowenna)
        DB::table('complaints')->where('reference', 'like', 'FOS-%-2026-10%')->delete();

        $student = DB::table('students')->first();
        $studentId = $student ? $student->id : 1;

        $grievanceCommittee = DB::table('committees')->where('type', 'grievance')->first();
        $complaintCommittee = DB::table('committees')->where('type', 'complaint')->first();

        $grievanceId = $grievanceCommittee ? $grievanceCommittee->id : 1;
        $complaintId = $complaintCommittee ? $complaintCommittee->id : 2;

        // Wenama wachana (Search karanna lesi wenna)
        $grievanceSubjects = [
            'Lab equipment missing in Physics lab', 'Hostel water supply issue', 'Exam schedule clash',
            'Library opening hours too short', 'Bus facility delay', 'Wi-Fi connectivity issues',
            'Canteen food quality dropped', 'Classroom AC not working', 'Shortage of lab coats',
            'Unfair marking in practical test', 'Delay in releasing results', 'Water leak in washroom',
            'Not enough seats in lecture hall', 'Projector broken in Lab 2', 'Internet access blocked'
        ];

        $complaintSubjects = [
            'Bullying incident in hostel', 'Harassment by senior student', 'Misbehavior of staff',
            'Lost property in canteen', 'Lab safety guidelines not followed', 'Unfair grading',
            'Messy corridors', 'Library book damaged', 'Late bus arrival', 'Canteen overcharging',
            'Noise pollution near hostel', 'Dangerous lab apparatus', 'Data loss from uni PC',
            'Unclear instructions for project', 'Hostel room allocation issue'
        ];

        $statuses = ['pending', 'Under review', 'Under investigation', 'Awaiting information', 'Resolved'];
        $priorities = ['High', 'Medium', 'Low'];

        // 1. Grievances 15k hadanawa
        for ($i = 0; $i < 15; $i++) {
            $createdAt = Carbon::now()->subDays(rand(1, 20));
            $dueDate = ($i % 3 == 0) ? null : $createdAt->copy()->addDays(rand(3, 14))->format('Y-m-d');

            DB::table('complaints')->insert([
                'reference' => 'FOS-G-2026-10' . str_pad($i + 1, 2, '0', STR_PAD_LEFT),
                'student_id' => $studentId,
                'committee_id' => $grievanceId,
                'type' => 'grievance',
                'subject' => $grievanceSubjects[$i],
                'description' => 'This is a detailed description for the grievance regarding: ' . $grievanceSubjects[$i],
                'status' => $statuses[array_rand($statuses)],
                'priority' => $priorities[array_rand($priorities)],
                'due_date' => $dueDate,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        // 2. Complaints 15k hadanawa
        for ($i = 0; $i < 15; $i++) {
            $createdAt = Carbon::now()->subDays(rand(1, 20));
            $dueDate = ($i % 4 == 0) ? null : $createdAt->copy()->addDays(rand(3, 14))->format('Y-m-d');

            DB::table('complaints')->insert([
                'reference' => 'FOS-C-2026-10' . str_pad($i + 1, 2, '0', STR_PAD_LEFT),
                'student_id' => $studentId,
                'committee_id' => $complaintId,
                'type' => 'complaint',
                'subject' => $complaintSubjects[$i],
                'description' => 'This is a detailed description for the complaint regarding: ' . $complaintSubjects[$i],
                'status' => $statuses[array_rand($statuses)],
                'priority' => $priorities[array_rand($priorities)],
                'due_date' => $dueDate,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }
    }
}