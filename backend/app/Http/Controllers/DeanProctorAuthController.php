<?php

namespace App\Http\Controllers;

use App\Http\Middleware\RequireDeanProctorRole;
use App\Models\User;
use App\Services\Voice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class DeanProctorAuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)
            || ! in_array($user->role, RequireDeanProctorRole::ROLES, true)) {
            throw ValidationException::withMessages(['email' => ['The staff email or password is incorrect.']]);
        }

        $s = Voice::settings();
        if ($s['mfa'] || $user->role === 'super_admin') {
            $key = 'staff-code-'.$user->id;
            if (! $request->filled('code')) {
                $code = random_int(100000, 999999);
                Cache::put($key, Hash::make((string) $code), now()->addMinutes((int) $s['otp']));
                Mail::raw("Your Student Voice staff code is $code", fn ($m) => $m->to($user->email)->subject('Staff sign in'));

                return response()->json(['challenge' => true]);
            }
            $request->validate(['code' => 'required|digits:6']);
            $ok = Cache::lock($key.'-lock', 5)->get(function () use ($key, $request) {
                if (! Hash::check($request->input('code'), Cache::get($key))) {
                    return false;
                }

                return Cache::forget($key);
            });
            abort_unless($ok, 422, 'Invalid or expired code');
        }
        Voice::log(null, 'Staff sign in #'.$user->id);

        return response()->json([
            'token' => $user->createToken('staff-portal', ['staff'], now()->addMinutes((int) $s['session']))->plainTextToken,
            'user' => $user->only(['name', 'email', 'role']),
        ])->header('Cache-Control', 'no-store');
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json(['message' => 'Signed out.']);
    }
}
