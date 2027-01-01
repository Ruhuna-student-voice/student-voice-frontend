<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireDeanProctorRole
{
    public const ROLES = ['dean', 'deputy_proctor', 'chairperson', 'dcsc', 'super_admin'];

    public function handle(Request $request, Closure $next, ?string $role = null): Response
    {
        $user = $request->user();

        abort_unless(
            $user instanceof User
            && in_array($user->role, self::ROLES, true)
            && $user->tokenCan('staff')
            && ($role === null || in_array($user->role, explode('|', $role), true)),
            403
        );

        return $next($request);
    }
}
