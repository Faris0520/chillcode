<?php

use App\Http\Controllers\LearnController;
use App\Http\Controllers\LessonController;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'learner'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('learn', [LearnController::class, 'index'])->name('learn');

    Route::get('lessons/{lesson}', [LessonController::class, 'show'])->name('lessons.show');
    Route::post('lessons/{lesson}/complete', [LessonController::class, 'complete'])->name('lessons.complete');

    Route::get('dictionary', function () {
        return Inertia::render('dictionary');
    })->name('dictionary');

    Route::get('review', function () {
        return Inertia::render('review');
    })->name('review');

    Route::get('profile', function () {
        return Inertia::render('profile');
    })->name('profile');
});

// Placeholder until the Filament panel is registered at /admin.
Route::middleware(['auth'])->get('admin', function () {
    $user = auth()->user();

    if (! $user instanceof User || ! $user->canAccessPanel()) {
        abort(403);
    }

    return 'Admin Panel';
})->name('admin');

Route::get('/hello', function () {
    return Inertia::render('hello');
});

if (app()->environment('local')) {
    Route::get('/ui-preview', function () {
        return Inertia::render('UiPreview');
    })->name('ui-preview');
}

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
