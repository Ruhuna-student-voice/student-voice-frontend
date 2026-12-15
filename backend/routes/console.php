<?php

use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Str;

if (app()->environment('local')) {
    Artisan::command('student-voice:local', function () {
        if (config('mail.default') !== 'log' || config('database.connections.sqlite.database') !== database_path('student-voice-local.sqlite') || config('database.default') !== 'sqlite') {
            $this->error('Use the dedicated local database and log mailer.');

            return 1;
        }
        Student::firstOrCreate(['reg_no' => 'SC/2023/12345'], [
            'full_name' => 'Test Student', 'email' => 'student@example.test', 'phone' => '0712345678',
        ]);
        $path = storage_path('app/local-staff.txt');
        foreach (['dean', 'deputy_proctor', 'chairperson', 'dcsc'] as $role) {
            $email = $role.'@example.test';
            if (User::where('email', $email)->exists()) {
                continue;
            }
            $password = Str::random(24);
            $user = new User(['name' => ucwords(str_replace('_', ' ', $role)), 'email' => $email, 'password' => $password]);
            $user->role = $role;
            $user->save();
            file_put_contents($path, $email.' '.$password.PHP_EOL, FILE_APPEND | LOCK_EX);
            chmod($path, 0600);
        }
        $this->info('Local staff credentials are in storage/app/local-staff.txt');
    })->purpose('Create fictional accounts for the local deployment');
}
