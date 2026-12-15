<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Services\VerificationCodes;
use Illuminate\Http\Request;

class VerifyController extends Controller
{
    public function send(Request $request, VerificationCodes $codes)
    {
        $data = $request->validate([
            'reg_no' => ['required', 'regex:/^SC\/([A-Z]{2}\/)?20\d{2}\/\d{5}$/'],
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email'],
            'phone' => ['required', 'regex:/^07\d{8}$/'],
        ]);
        $student = Student::where('reg_no', $data['reg_no'])->where('email', $data['email'])->first();
        abort_unless($student, 422, 'These details do not match our records.');
        $codes->send($student, 'submit');

        return ['message' => 'Verification code sent.'];
    }

    public function check(Request $request, VerificationCodes $codes)
    {
        $data = $request->validate(['reg_no' => 'required|string', 'code' => 'required|digits:6']);
        $student = Student::where('reg_no', $data['reg_no'])->first();

        return response()->json(['token' => $codes->consume($student, 'submit', $data['code'])])
            ->header('Cache-Control', 'no-store');
    }
}
