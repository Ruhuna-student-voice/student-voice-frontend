<?php

// the tools we need
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\TrackingController;
use App\Http\Controllers\VerifyController;
use App\Http\Middleware\RequireDeanProctorRole;
use Illuminate\Support\Facades\Route;

// ---------- Group 1: OTP routes (open to everyone) ----------
// all urls here start with /api/verify
Route::prefix('verify')->group(function () {
    // send the OTP code to the student's email (max 5 times per minute)
    Route::post('/send', [VerifyController::class, 'send'])->middleware('throttle:5,1,verify-send');

    // check the OTP code (max 10 times per minute)
    Route::post('/check', [VerifyController::class, 'check'])->middleware('throttle:10,1,verify-check');
});

// ---------- Group 2: protected routes (token is required) ----------
// "auth:sanctum" blocks anyone who has no valid token
Route::middleware('auth:sanctum')->group(function () {
    // submit a complaint or grievance
    Route::post('/complaints', [ComplaintController::class, 'store']);
});

require __DIR__.'/dean-proctor.php';

Route::middleware(['auth:sanctum', RequireDeanProctorRole::class.':chairperson|dcsc'])->group(function () {
    require __DIR__.'/officer.php';
});

Route::prefix('tracking')->controller(TrackingController::class)->group(function () {
    Route::post('send', 'send')->middleware('throttle:5,1,track-send');
    Route::post('check', 'check')->middleware('throttle:10,1,track-check');
    Route::post('recover', 'recover')->middleware('throttle:3,1,track-recover');
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('{reference}', 'show');
        Route::post('{reference}/actions', 'respond')->middleware('throttle:10,1,track-action');
        Route::delete('{reference}', 'logout');
    });
});

// ---------- Fallback ----------
// if someone opens an api url in the browser (a GET request),
// show a simple "Not found" instead of a long error page
require __DIR__.'/voice.php';
Route::fallback(function () {
    return response()->json(['message' => 'Not found.'], 404);
});
