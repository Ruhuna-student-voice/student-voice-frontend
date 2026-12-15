<?php

use App\Http\Controllers\OfficerComplaintController;
use Illuminate\Support\Facades\Route;

Route::prefix('officer')->group(function () {
    Route::patch('/complaints/{id}/assignment', [OfficerComplaintController::class, 'assign']);
    Route::get('/complaints', [OfficerComplaintController::class, 'index']);
    Route::get('/complaints/{id}', [OfficerComplaintController::class, 'show']);
    Route::patch('/complaints/{id}/status', [OfficerComplaintController::class, 'updateStatus']);
    Route::patch('/complaints/{id}/priority', [OfficerComplaintController::class, 'updatePriority']);
    Route::post('/complaints/{id}/notes', [OfficerComplaintController::class, 'addNote']);
    Route::get('/complaints/{id}/files/{fileId}', [OfficerComplaintController::class, 'file']);
    Route::delete('/complaints/{id}/notes/{noteId}', [OfficerComplaintController::class, 'deleteNote']);
});
