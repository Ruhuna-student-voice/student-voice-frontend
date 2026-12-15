<?php

namespace Database\Seeders;

use App\Models\Committee;
use Illuminate\Database\Seeder;

class CommitteeSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['complaint' => 'Complaint Handling Committee', 'grievance' => 'Grievance Committee'] as $type => $name) {
            $recipient = config('services.student_voice.'.$type);
            if (! $recipient && app()->environment(['local', 'testing'])) {
                $recipient = $type.'@example.test';
            }
            if (! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
                throw new \RuntimeException('Set the committee email for '.$type.' before seeding.');
            }
            Committee::updateOrCreate(['type' => $type], [
                'name' => $name, 'chair_name' => $name, 'email' => $recipient,
            ]);
        }
    }
}
