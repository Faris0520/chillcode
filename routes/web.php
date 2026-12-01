<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DictionaryController;
use App\Http\Controllers\LearnController;
use App\Http\Controllers\LessonAttemptController;
use App\Http\Controllers\LessonController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\Settings\PasswordController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'learner'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('learn', [LearnController::class, 'index'])->name('learn');

    Route::get('lessons/{lesson}', [LessonController::class, 'show'])->name('lessons.show');
    Route::post('lessons/{lesson}/attempts', [LessonAttemptController::class, 'store'])->name('lessons.start');
    Route::post('attempts/{attempt}/answers', [LessonAttemptController::class, 'answer'])->name('attempts.answer');
    Route::post('attempts/{attempt}/translation-views', [LessonAttemptController::class, 'openTranslation'])->name('attempts.translation');
    Route::post('attempts/{attempt}/complete', [LessonAttemptController::class, 'complete'])->name('attempts.complete');

    Route::get('dictionary', [DictionaryController::class, 'index'])->name('dictionary');
    Route::post('dictionary/{term}', [DictionaryController::class, 'store'])->name('dictionary.store');
    Route::delete('dictionary/{term}', [DictionaryController::class, 'destroy'])->name('dictionary.destroy');

    Route::get('review', [ReviewController::class, 'index'])->name('review');
    Route::post('review/sessions', [ReviewController::class, 'start'])->name('review.start');
    Route::post('review/sessions/{session}/answers', [ReviewController::class, 'answer'])->name('review.answer');
    Route::post('review/sessions/{session}/complete', [ReviewController::class, 'complete'])->name('review.complete');

    Route::get('profile', [ProfileController::class, 'edit'])->name('profile');
    Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('password', [PasswordController::class, 'update'])->name('password.update');
});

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
