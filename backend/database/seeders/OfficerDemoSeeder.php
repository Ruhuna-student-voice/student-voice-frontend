<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class OfficerDemoSeeder extends Seeder
{
    public function run()
    {
        // 1. Officer User
        DB::table('users')->updateOrInsert(
            ['email' => 'officer@example.com'],
            [
                'name' => 'Demo Officer',
                'password' => Hash::make('password'),
                'role' => 'chairperson',
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // 2. Student
        DB::table('students')->updateOrInsert(
            ['reg_no' => 'SC/2023/12345'],
            [
                'full_name' => 'Demo Student',
                'email' => 'student@example.com',
                'phone' => '0771234567',
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        $studentId = DB::table('students')->where('reg_no', 'SC/2023/12345')->value('id');

        // 3. Committees
        DB::table('committees')->updateOrInsert(
            ['type' => 'grievance'],
            [
                'name' => 'Grievance Committee',
                'chair_name' => 'Chairperson',
                'email' => 'chair@example.com',
            ]
        );
        $grievanceId = DB::table('committees')->where('type', 'grievance')->value('id');

        DB::table('committees')->updateOrInsert(
            ['type' => 'complaint'],
            [
                'name' => 'DCSC Committee',
                'chair_name' => 'DCSC Head',
                'email' => 'dcsc@example.com',
            ]
        );
        $complaintId = DB::table('committees')->where('type', 'complaint')->value('id');

        // 4. Complaints
        DB::table('complaints')->updateOrInsert(
            ['reference' => 'FOS-G-2026-9001'],
            [
                'student_id' => $studentId,
                'committee_id' => $grievanceId,
                'type' => 'grievance',
                'subject' => 'Request for review of assessment procedure',
                'description' => 'I am requesting a review of the assessment procedure.',
                'status' => 'Resolved',
                'priority' => 'Low',
                'due_date' => null,
                'created_at' => now()->subDays(20),
                'updated_at' => now()->subDays(2),
            ]
        );

        DB::table('complaints')->updateOrInsert(
            ['reference' => 'FOS-C-2026-9002'],
            [
                'student_id' => $studentId,
                'committee_id' => $complaintId,
                'type' => 'complaint',
                'subject' => 'Laboratory access during practical sessions',
                'description' => 'Lab access is limited during practicals.',
                'status' => 'Awaiting information',
                'priority' => 'Medium',
                'due_date' => now()->addDays(5)->format('Y-m-d'),
                'created_at' => now()->subDays(10),
                'updated_at' => now()->subDays(1),
            ]
        );

        // 5. Evidence File
        $path = 'evidence/demo_file.txt';
        Storage::disk('local')->put($path, 'This is a demo evidence file.');

        $cId = DB::table('complaints')->where('reference', 'FOS-C-2026-9002')->value('id');
        if ($cId) {
            DB::table('complaint_files')->updateOrInsert(
                ['complaint_id' => $cId],
                [
                    'path' => $path,
                    'original_name' => 'demo_evidence.txt',
                    'mime' => 'text/plain',
                    'size' => 30,
                ]
            );
        }
    }
}