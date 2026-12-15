<?php

use App\Http\Controllers\DeanProctorAuthController;
use App\Http\Controllers\DeanProctorCaseController;
use App\Http\Controllers\DeanProctorPortalController;
use App\Http\Middleware\RequireDeanProctorRole;
use Illuminate\Support\Facades\Route;

Route::post('staff/login', [DeanProctorAuthController::class, 'login'])->middleware('throttle:5,1,staff-login');
Route::post('staff/logout', [DeanProctorAuthController::class, 'logout'])
    ->middleware(['auth:sanctum', RequireDeanProctorRole::class]);

foreach (['dean' => 'dean', 'deputy-proctor' => 'deputy_proctor', 'officer' => 'chairperson|dcsc'] as $prefix => $role) {
    Route::prefix($prefix)
        ->middleware(['auth:sanctum', RequireDeanProctorRole::class.':'.$role])
        ->group(function () use ($role) {
            Route::get('profile', [DeanProctorPortalController::class, 'profile']);
            Route::put('profile', [DeanProctorPortalController::class, 'updateProfile']);
            Route::get('messages/unread-count', [DeanProctorPortalController::class, 'unreadCount']);
            Route::get('messages', [DeanProctorPortalController::class, 'messages']);
            Route::post('messages', [DeanProctorPortalController::class, 'sendMessage'])->middleware('throttle:30,1,staff-chat');
            Route::get('reports', [DeanProctorCaseController::class, 'report']);
            Route::get('reports/pdf', [DeanProctorCaseController::class, 'pdf']);
            if ($role === 'chairperson|dcsc') {
                return;
            }
            Route::get('overview', [DeanProctorCaseController::class, 'overview']);
            Route::get('cases', [DeanProctorCaseController::class, 'index']);
            Route::get('cases/{id}', [DeanProctorCaseController::class, 'show'])->whereNumber('id');
            if ($role === 'dean') {
                Route::get('cases/{id}/files/{fileId}', [DeanProctorCaseController::class, 'file']);
                Route::post('cases/{id}/resolve-and-return', [DeanProctorCaseController::class, 'resolveAndReturn'])->whereNumber('id');
                Route::get('decisions/{id}', [DeanProctorCaseController::class, 'decision'])->whereNumber('id');
                Route::post('decisions/{id}', [DeanProctorCaseController::class, 'recordDecision'])->whereNumber('id');
            }
        });
}
