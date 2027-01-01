<?php

namespace App\Services;

use App\Models\Student;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class VerificationCodes
{
    public function send(Student $student, string $purpose): void
    {
        $code = (string) random_int(100000, 999999);
        DB::transaction(function () use ($student, $purpose, $code) {
            Student::lockForUpdate()->findOrFail($student->id);
            $student->otps()->where('purpose', $purpose)->delete();
            $student->otps()->create([
                'purpose' => $purpose, 'code_hash' => Hash::make($code),
                'expires_at' => now()->addMinutes((int)Voice::settings()['otp']),
            ]);
        });
        $action = $purpose === 'submit' ? 'submit a case' : 'track a case';
        Mail::raw("Your Student Voice verification code is {$code}. Use it to {$action} before expiry. Do not share this code.",
            fn ($m) => $m->to($student->email)->subject('Student Voice verification code'));
    }

    public function consume(?Student $student, string $purpose, string $code): string
    {
        $valid = DB::transaction(function () use ($student, $purpose, $code) {
            $otp = $student?->otps()->where('purpose', $purpose)->latest('id')->lockForUpdate()->first();
            if (! $otp || $otp->expires_at->isPast() || $otp->attempts >= 5) {
                return false;
            }
            if (! Hash::check($code, $otp->code_hash)) {
                $otp->increment('attempts');

                return false;
            }
            $otp->delete();
            $student->update(['email_verified_at' => now()]);

            return true;
        });
        abort_unless($valid, 422, 'Incorrect or expired code. Request another code if needed.');

        return $student->createToken($purpose, [$purpose], now()->addMinutes(30))->plainTextToken;
    }
}
