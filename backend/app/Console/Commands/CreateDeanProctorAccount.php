<?php

namespace App\Console\Commands;

use App\Http\Middleware\RequireDeanProctorRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CreateDeanProctorAccount extends Command
{
    protected $signature = 'staff:create {role} {email} {name}';

    protected $description = 'Create a staff account';

    public function handle(): int
    {
        $details = [
            'role' => $this->argument('role'),
            'email' => $this->argument('email'),
            'name' => $this->argument('name'),
        ];
        $validator = Validator::make($details, [
            'role' => ['required', Rule::in(RequireDeanProctorRole::ROLES)],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'name' => ['required', 'string', 'max:255'],
        ]);
        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $password = $this->secret('Password (at least 12 characters)');
        if (! is_string($password) || strlen($password) < 12 || strlen($password) > 72 || trim($password) === '') {
            $this->error('Enter a password between 12 and 72 bytes.');

            return self::FAILURE;
        }
        if ($password !== $this->secret('Repeat password')) {
            $this->error('The passwords did not match.');

            return self::FAILURE;
        }

        $user = new User(['name' => $details['name'], 'email' => $details['email'], 'password' => $password]);
        $user->role = $details['role'];
        $user->save();
        $this->info('Created staff account. User ID: '.$user->id);

        return self::SUCCESS;
    }
}
