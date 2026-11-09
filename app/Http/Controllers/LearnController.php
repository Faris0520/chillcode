<?php

namespace App\Http\Controllers;

use App\Models\LessonAttempt;
use App\Models\Unit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LearnController extends Controller
{
    /**
     * Display the learning roadmap with units and lessons.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Get all units ordered by position with their lessons
        $units = Unit::query()
            ->with(['lessons' => fn ($query) => $query->orderBy('position')])
            ->orderBy('position')
            ->get();

        // Get user's passed lesson attempts
        $passedLessonAttempts = LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->get()
            ->keyBy('lesson_id');

        $hasEncounteredOpen = false;
        $activeLesson = null;

        $unitsData = $units->map(function ($unit, $unitIndex) use ($passedLessonAttempts, &$hasEncounteredOpen, &$activeLesson) {
            $lessons = $unit->lessons->map(function ($lesson, $lessonIndex) use ($passedLessonAttempts, &$hasEncounteredOpen, &$activeLesson) {
                $isPassed = isset($passedLessonAttempts[$lesson->id]);
                $attempt = $passedLessonAttempts[$lesson->id] ?? null;

                if ($isPassed) {
                    $status = 'passed';
                } elseif (! $hasEncounteredOpen) {
                    $status = 'open';
                    $hasEncounteredOpen = true;
                    $activeLesson = $lesson;
                } else {
                    $status = 'locked';
                }

                return [
                    'id' => $lesson->id,
                    'unit_id' => $lesson->unit_id,
                    'title' => $lesson->title,
                    'position' => $lesson->position,
                    'status' => $status,
                    'best_score' => $attempt?->score,
                    'accuracy' => $attempt ? round(($attempt->score / max(1, $attempt->total_questions)) * 100) : null,
                ];
            });

            return [
                'id' => $unit->id,
                'title' => $unit->title,
                'description' => $unit->description,
                'position' => $unit->position,
                'translation_level' => $unit->translation_level?->value ?? (is_string($unit->translation_level) ? $unit->translation_level : 'full'),
                'lessons' => $lessons,
            ];
        });

        // Default active lesson if none found
        if (! $activeLesson && $units->isNotEmpty() && $units->first()->lessons->isNotEmpty()) {
            $activeLesson = $units->first()->lessons->first();
        }

        // Daily progress
        $todayActivitiesCount = $user->dailyActivities()
            ->whereDate('date', now()->toDateString())
            ->value('lessons_passed') ?? 1;

        $dailyGoal = $user->daily_goal ?? 2;
        $currentLevel = $user->level ?? 3;
        $currentXp = 45; // Match Figma demo progression
        $targetXp = 100;

        return Inertia::render('learn', [
            'units' => $unitsData,
            'activeLesson' => $activeLesson ? [
                'id' => $activeLesson->id,
                'title' => $activeLesson->title,
            ] : [
                'id' => 2,
                'title' => 'if and else',
            ],
            'dailyProgress' => [
                'completed' => $todayActivitiesCount,
                'goal' => $dailyGoal,
            ],
            'levelProgress' => [
                'level' => $currentLevel,
                'currentXp' => $currentXp,
                'targetXp' => $targetXp,
            ],
        ]);
    }
}
