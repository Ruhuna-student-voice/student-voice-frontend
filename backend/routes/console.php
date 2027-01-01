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
        foreach (['dean', 'deputy_proctor', 'chairperson', 'dcsc', 'super_admin'] as $role) {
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

use App\Services\Voice;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Storage;

Artisan::command('voice:admin {email}', function () {
    $email = $this->argument('email');
    $password = $this->secret('New administrator password (minimum 14 characters)');
    validator(compact('email', 'password'), ['email' => 'required|email|unique:users', 'password' => 'required|string|min:14'])->validate();
    User::forceCreate(['name' => 'Super Admin', 'role' => 'super_admin', 'email' => $email, 'password' => $password]);
});
Artisan::command('voice:recover {snapshot}', function () {
    $name = basename($this->argument('snapshot'));
    $disk = Storage::disk('local');
    $bytes = Crypt::decryptString($disk->get('snapshots/'.$name));
    $path = storage_path('app/recovery-'.bin2hex(random_bytes(8)).'.sqlite');
    $f = fopen($path, 'xb');
    chmod($path, 0600);
    try {
        if (fwrite($f, $bytes) !== strlen($bytes)) {
            throw new RuntimeException('Incomplete write');
        }
    } finally {
        fclose($f);
    }
    if ((new PDO('sqlite:'.$path))->query('PRAGMA integrity_check')->fetchColumn() !== 'ok') {
        throw new RuntimeException('Invalid snapshot');
    }
    Voice::log(null, 'Snapshot recovered for review');
    $this->info($path);
});
Artisan::command('voice:sweep', fn () => Voice::sweep());
Schedule::command('voice:sweep')->everyMinute()->withoutOverlapping();
Schedule::call(function () {
    if (Voice::settings()['backup']) {
        Voice::backup();
    }
})->dailyAt('02:00');
