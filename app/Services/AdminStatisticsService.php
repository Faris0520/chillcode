<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\LessonAttempt;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdminStatisticsService
{
    public const TIMEZONE = 'Asia/Jakarta';

    public const ACTIVE_WINDOW_DAYS = 7;

    public const MIN_COMPLETED_ATTEMPTS = 3;

    public const DEFAULT_HARDEST_LIMIT = 5;

    /**
     * Summarize learner counts and completed lesson counts for the admin dashboard.
     *
     * @return array{
     *     total_learners: int,
     *     active_learners_7d: int,
     *     completed_lessons_total: int,
     *     completed_lessons_unique: int,
     * }
     */
    public function summary(): array
    {
        $today = CarbonImmutable::now(self::TIMEZONE)->startOfDay();
        $windowStart = $today->subDays(self::ACTIVE_WINDOW_DAYS - 1)->toDateString();
        $windowEnd = $today->toDateString();

        $totalLearners = User::query()
            ->where('role', UserRole::Learner)
            ->count();

        $activeLearners7d = User::query()
            ->where('role', UserRole::Learner)
            ->whereHas('dailyActivities', function (Builder $query) use ($windowStart, $windowEnd): void {
                $query
                    ->whereDate('date', '>=', $windowStart)
                    ->whereDate('date', '<=', $windowEnd);
            })
            ->count();

        $completedLessonsTotal = LessonAttempt::query()
            ->where('passed', true)
            ->count();

        $completedLessonsUnique = DB::query()
            ->fromSub(
                LessonAttempt::query()
                    ->select('user_id', 'lesson_id')
                    ->where('passed', true)
                    ->distinct(),
                'unique_passed_lessons',
            )
            ->count();

        return [
            'total_learners' => $totalLearners,
            'active_learners_7d' => $activeLearners7d,
            'completed_lessons_total' => $completedLessonsTotal,
            'completed_lessons_unique' => $completedLessonsUnique,
        ];
    }

    /**
     * List lessons with the highest failure rates among completed attempts.
     *
     * Only lessons with at least MIN_COMPLETED_ATTEMPTS completed attempts are included.
     *
     * @return Collection<int, array{
     *     lesson_id: int,
     *     unit_title: string,
     *     lesson_title: string,
     *     attempts_count: int,
     *     failed_count: int,
     *     failure_rate: float,
     *     average_accuracy: float,
     * }>
     */
    public function hardestLessons(int $limit = self::DEFAULT_HARDEST_LIMIT): Collection
    {
        if ($limit <= 0) {
            return collect();
        }

        $failedCase = 'SUM(CASE WHEN COALESCE(lesson_attempts.passed, 0) = 0 THEN 1 ELSE 0 END)';

        return LessonAttempt::query()
            ->join('lessons', 'lessons.id', '=', 'lesson_attempts.lesson_id')
            ->join('units', 'units.id', '=', 'lessons.unit_id')
            ->whereNotNull('lesson_attempts.completed_at')
            ->groupBy('lessons.id', 'lessons.title', 'units.title')
            ->havingRaw('COUNT(lesson_attempts.id) >= ?', [self::MIN_COMPLETED_ATTEMPTS])
            ->select([
                'lessons.id as lesson_id',
                'lessons.title as lesson_title',
                'units.title as unit_title',
            ])
            ->selectRaw('COUNT(lesson_attempts.id) as attempts_count')
            ->selectRaw("{$failedCase} as failed_count")
            ->selectRaw('AVG(COALESCE(lesson_attempts.accuracy, 0)) as average_accuracy')
            ->orderByRaw("({$failedCase} * 1.0 / COUNT(lesson_attempts.id)) DESC")
            ->orderByRaw('AVG(COALESCE(lesson_attempts.accuracy, 0)) ASC')
            ->orderByRaw('COUNT(lesson_attempts.id) DESC')
            ->orderBy('lessons.id')
            ->limit($limit)
            ->toBase()
            ->get()
            ->map(function (object $row): array {
                $attemptsCount = (int) $row->attempts_count;
                $failedCount = (int) $row->failed_count;

                return [
                    'lesson_id' => (int) $row->lesson_id,
                    'unit_title' => (string) $row->unit_title,
                    'lesson_title' => (string) $row->lesson_title,
                    'attempts_count' => $attemptsCount,
                    'failed_count' => $failedCount,
                    'failure_rate' => round(($failedCount / $attemptsCount) * 100, 2),
                    'average_accuracy' => round((float) $row->average_accuracy, 2),
                ];
            })
            ->values();
    }
}
