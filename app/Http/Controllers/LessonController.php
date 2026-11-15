<?php

namespace App\Http\Controllers;

use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\UserTerm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    /**
     * Show the interactive lesson runner (material -> quiz -> result).
     */
    public function show(Lesson $lesson): Response
    {
        Gate::authorize('access', $lesson);

        $lesson->load([
            'unit',
            'terms',
            'questions' => fn ($query) => $query->orderBy('position'),
        ]);

        // Make answer_key visible so client can instantly validate answers (< 1 second)
        $questions = $lesson->questions->map(function ($q) {
            $q->makeVisible('answer_key');

            return $q;
        });

        return Inertia::render('lesson/show', [
            'lesson' => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'content' => $lesson->content,
                'content_translation' => $lesson->content_translation,
                'code_example' => $lesson->code_example,
                'position' => $lesson->position,
                'unit' => [
                    'id' => $lesson->unit->id,
                    'title' => $lesson->unit->title,
                    'position' => $lesson->unit->position,
                    'translation_level' => $lesson->unit->translation_level?->value ?? (is_string($lesson->unit->translation_level) ? $lesson->unit->translation_level : 'full'),
                ],
                'terms' => $lesson->terms->map(fn ($term) => [
                    'id' => $term->id,
                    'term' => $term->term,
                    'meaning' => $term->meaning,
                    'definition' => $term->definition,
                    'example' => $term->example,
                ]),
                'questions' => $questions,
            ],
        ]);
    }

    /**
     * Record lesson completion, calculate XP, update streak, and sync terms.
     */
    public function complete(Request $request, Lesson $lesson): RedirectResponse
    {
        Gate::authorize('complete', $lesson);

        $validated = $request->validate([
            'total_questions' => ['required', 'integer', 'min:1'],
            'correct_count' => ['required', 'integer', 'min:0'],
            'started_at' => ['nullable', 'date'],
        ]);

        $user = $request->user();
        $totalQuestions = $validated['total_questions'];
        $correctCount = $validated['correct_count'];
        $accuracy = round(($correctCount / max(1, $totalQuestions)) * 100, 2);
        $passed = $accuracy >= 70;
        $xpEarned = $correctCount * 10;

        // Record attempt
        $attemptCount = LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('lesson_id', $lesson->id)
            ->count();

        LessonAttempt::create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptCount + 1,
            'total_questions' => $totalQuestions,
            'correct_count' => $correctCount,
            'accuracy' => $accuracy,
            'passed' => $passed,
            'xp_earned' => $xpEarned,
            'started_at' => $validated['started_at'] ?? now(),
            'completed_at' => now(),
        ]);

        // Update User XP & Level
        $user->xp = ($user->xp ?? 0) + $xpEarned;
        $user->level = max(1, (int) floor($user->xp / 100) + 1);

        // Update Streak
        $today = now()->toDateString();
        $lastStreak = $user->last_streak_date?->toDateString();

        if ($lastStreak !== $today) {
            $yesterday = now()->subDay()->toDateString();
            if ($lastStreak === $yesterday) {
                $user->current_streak = ($user->current_streak ?? 0) + 1;
            } else {
                $user->current_streak = 1;
            }
            $user->longest_streak = max($user->longest_streak ?? 1, $user->current_streak);
            $user->last_streak_date = $today;
        }

        $user->save();

        // Log Daily Activity
        $activity = DailyActivity::firstOrCreate(
            [
                'user_id' => $user->id,
                'activity_date' => $today,
            ],
            [
                'xp_earned' => 0,
                'lessons_completed' => 0,
                'terms_reviewed' => 0,
            ]
        );

        $activity->increment('xp_earned', $xpEarned);
        if ($passed) {
            $activity->increment('lessons_completed');
        }

        // Add newly learned terms to personal dictionary
        $lesson->load('terms');
        foreach ($lesson->terms as $term) {
            UserTerm::firstOrCreate(
                [
                    'user_id' => $user->id,
                    'term_id' => $term->id,
                ],
                [
                    'box' => 1,
                    'mastered' => false,
                    'source' => 'lesson',
                    'next_review_at' => now()->addDay()->toDateString(),
                ]
            );
        }

        return redirect()->route('learn')->with('success', "Pelajaran selesai! Kamu mendapatkan +{$xpEarned} XP!");
    }
}
