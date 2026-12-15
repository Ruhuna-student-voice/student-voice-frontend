<?php

use Illuminate\Support\Facades\Route;

Route::get('/{path?}', function () {
    $index = public_path('build/index.html');
    if (is_file($index)) {
        return response()->file($index, ['Cache-Control' => 'no-cache']);
    }

    return response()->json(['service' => 'Student Voice API']);
})->where('path', '(?!api(?:/|$)|build(?:/|$)|up$).*');
