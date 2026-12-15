<?php

namespace App\Http\Controllers;

use App\Http\Middleware\RequireDeanProctorRole;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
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

        return response()->json([
            'token' => $user->createToken('staff-portal', ['staff'], now()->addHours(8))->plainTextToken,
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
