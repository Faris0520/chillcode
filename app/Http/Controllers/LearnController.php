<?php

namespace App\Http\Controllers;

use App\Enums\LessonStatus;
use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use App\Services\ProgressService;
use App\Services\StreakService;
use App\Services\XpService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LearnController extends Controller
{
    public function __construct(
        public ProgressService $progressService,
        private StreakService $streakService,
    ) {}

    /**
     * Display the learning roadmap with units and lessons.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $units = Unit::query()
            ->with(['lessons' => static fn ($query) => $query->orderBy('position')])
            ->orderBy('position')
            ->get();

        $statuses = $this->progressService->lessonStatus($user);
        $accuracies = LessonAttempt::query()
            ->where('user_id', $user->id)
            ->whereNotNull('completed_at')
            ->groupBy('lesson_id')
            ->selectRaw('lesson_id, MAX(accuracy) as best_accuracy')
            ->pluck('best_accuracy', 'lesson_id');

        $unitsData = $units->map(function (Unit $unit) use ($statuses, $accuracies): array {
            $lessons = $unit->lessons->map(function (Lesson $lesson) use ($statuses, $accuracies): array {
                $status = $statuses->get($lesson->id, LessonStatus::Locked);
                $bestAccuracy = $accuracies->get($lesson->id);

                return [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'position' => $lesson->position,
                    'status' => $status->value,
                    'best_accuracy' => $bestAccuracy === null ? null : round((float) $bestAccuracy, 2),
                ];
            })->values();

            $passedCount = $lessons->where('status', LessonStatus::Passed->value)->count();

            return [
                'id' => $unit->id,
                'title' => $unit->title,
                'description' => $unit->description,
                'position' => $unit->position,
                'translation_level' => $unit->translation_level instanceof TranslationLevel
                    ? $unit->translation_level->value
                    : (string) $unit->translation_level,
                'passed_count' => $passedCount,
                'lesson_count' => $lessons->count(),
                'lessons' => $lessons->all(),
            ];
        })->values()->all();

        $activeLesson = null;

        foreach ($unitsData as $unit) {
            foreach ($unit['lessons'] as $lesson) {
                if ($lesson['status'] === LessonStatus::Unlocked->value) {
                    $activeLesson = [
                        'id' => $lesson['id'],
                        'title' => $lesson['title'],
                    ];
                    break 2;
                }
            }
        }

        $todayActivity = $this->streakService->todayActivity($user);

        if ($todayActivity !== null) {
            $dailyCompleted = (int) $todayActivity->lessons_passed;
        } else {
            $appTimezone = (string) config('app.timezone', 'UTC');
            $today = CarbonImmutable::now(StreakService::TIMEZONE);
            $dailyCompleted = LessonAttempt::query()
                ->where('user_id', $user->id)
                ->where('passed', true)
                ->whereBetween('completed_at', [
                    $today->startOfDay()->setTimezone($appTimezone),
                    $today->endOfDay()->setTimezone($appTimezone),
                ])
                ->distinct()
                ->pluck('lesson_id')
                ->count();
        }

        $xp = (int) $user->xp;

        return Inertia::render('Learn/Map', [
            'units' => $unitsData,
            'summary' => [
                'active_lesson' => $activeLesson,
                'daily' => [
                    'completed' => $dailyCompleted,
                    'goal' => max(1, (int) $user->daily_goal),
                ],
                'level' => [
                    'level' => XpService::level($xp),
                    'current_xp' => $xp % XpService::XP_PER_LEVEL,
                    'target_xp' => XpService::XP_PER_LEVEL,
                ],
            ],
        ]);
    }
}
