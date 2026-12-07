<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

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

    /**
     * Summarize completed lesson attempt outcomes and curriculum inventory counts.
     *
     * @return array{
     *     total_attempts: int,
     *     passed_count: int,
     *     failed_count: int,
     *     pass_rate: float,
     *     average_accuracy: float,
     *     units_count: int,
     *     lessons_count: int,
     *     questions_count: int,
     *     terms_count: int,
     * }
     */
    public function attemptOutcomeBreakdown(): array
    {
        $row = LessonAttempt::query()
            ->whereNotNull('completed_at')
            ->selectRaw('COUNT(*) as total_attempts')
            ->selectRaw('SUM(CASE WHEN COALESCE(passed, 0) = 1 THEN 1 ELSE 0 END) as passed_count')
            ->selectRaw('SUM(CASE WHEN COALESCE(passed, 0) = 0 THEN 1 ELSE 0 END) as failed_count')
            ->selectRaw('AVG(COALESCE(accuracy, 0)) as average_accuracy')
            ->toBase()
            ->first();

        $totalAttempts = (int) ($row->total_attempts ?? 0);
        $passedCount = (int) ($row->passed_count ?? 0);
        $failedCount = (int) ($row->failed_count ?? 0);

        return [
            'total_attempts' => $totalAttempts,
            'passed_count' => $passedCount,
            'failed_count' => $failedCount,
            'pass_rate' => $totalAttempts > 0 ? round(($passedCount / $totalAttempts) * 100, 1) : 0.0,
            'average_accuracy' => $totalAttempts > 0 ? round((float) ($row->average_accuracy ?? 0), 1) : 0.0,
            'units_count' => Unit::query()->count(),
            'lessons_count' => Lesson::query()->count(),
            'questions_count' => Question::query()->count(),
            'terms_count' => Term::query()->count(),
        ];
    }

    /**
     * Build a daily learner activity series over the last N days in WIB.
     *
     * @return array{
     *     labels: list<string>,
     *     dates: list<string>,
     *     lessons_passed: list<int>,
     *     reviews_completed: list<int>,
     *     xp_earned: list<int>,
     *     total_lessons_passed: int,
     *     total_reviews_completed: int,
     *     total_xp_earned: int,
     * }
     */
    public function dailyLearningTrend(int $days = 14): array
    {
        $days = max(1, $days);
        $today = CarbonImmutable::now(self::TIMEZONE)->startOfDay();
        $windowStart = $today->subDays($days - 1);

        $rows = DailyActivity::query()
            ->join('users', 'users.id', '=', 'daily_activities.user_id')
            ->where('users.role', UserRole::Learner->value)
            ->whereDate('daily_activities.date', '>=', $windowStart->toDateString())
            ->whereDate('daily_activities.date', '<=', $today->toDateString())
            ->groupBy('daily_activities.date')
            ->selectRaw('daily_activities.date as activity_date')
            ->selectRaw('SUM(daily_activities.lessons_passed) as lessons_passed')
            ->selectRaw('SUM(daily_activities.reviews_completed) as reviews_completed')
            ->selectRaw('SUM(daily_activities.xp_earned) as xp_earned')
            ->toBase()
            ->get()
            ->keyBy(static fn (object $row): string => substr((string) $row->activity_date, 0, 10));

        $labels = [];
        $dates = [];
        $lessonsPassed = [];
        $reviewsCompleted = [];
        $xpEarned = [];

        for ($offset = 0; $offset < $days; $offset++) {
            $day = $windowStart->addDays($offset);
            $dateKey = $day->toDateString();
            $record = $rows->get($dateKey);

            $labels[] = $day->format('d M');
            $dates[] = $dateKey;
            $lessonsPassed[] = (int) ($record->lessons_passed ?? 0);
            $reviewsCompleted[] = (int) ($record->reviews_completed ?? 0);
            $xpEarned[] = (int) ($record->xp_earned ?? 0);
        }

        return [
            'labels' => $labels,
            'dates' => $dates,
            'lessons_passed' => $lessonsPassed,
            'reviews_completed' => $reviewsCompleted,
            'xp_earned' => $xpEarned,
            'total_lessons_passed' => array_sum($lessonsPassed),
            'total_reviews_completed' => array_sum($reviewsCompleted),
            'total_xp_earned' => array_sum($xpEarned),
        ];
    }

    /**
     * List the most recent completed lesson attempts by learners.
     *
     * @return Collection<int, array{
     *     attempt_id: int,
     *     lesson_id: int,
     *     user_id: int,
     *     learner_name: string,
     *     learner_email: string,
     *     learner_initials: string,
     *     lesson_title: string,
     *     unit_title: string,
     *     accuracy: float,
     *     passed: bool,
     *     xp_earned: int,
     *     completed_at: CarbonImmutable,
     * }>
     */
    public function recentLessonAttempts(int $limit = 5): Collection
    {
        if ($limit <= 0) {
            return collect();
        }

        return LessonAttempt::query()
            ->join('users', 'users.id', '=', 'lesson_attempts.user_id')
            ->join('lessons', 'lessons.id', '=', 'lesson_attempts.lesson_id')
            ->join('units', 'units.id', '=', 'lessons.unit_id')
            ->where('users.role', UserRole::Learner->value)
            ->whereNotNull('lesson_attempts.completed_at')
            ->orderByDesc('lesson_attempts.completed_at')
            ->orderByDesc('lesson_attempts.id')
            ->limit($limit)
            ->select([
                'lesson_attempts.id as attempt_id',
                'lesson_attempts.lesson_id',
                'lesson_attempts.accuracy',
                'lesson_attempts.passed',
                'lesson_attempts.xp_earned',
                'lesson_attempts.completed_at',
                'users.id as user_id',
                'users.name as learner_name',
                'users.email as learner_email',
                'lessons.title as lesson_title',
                'units.title as unit_title',
            ])
            ->toBase()
            ->get()
            ->map(function (object $row): array {
                $name = trim((string) $row->learner_name);

                return [
                    'attempt_id' => (int) $row->attempt_id,
                    'lesson_id' => (int) $row->lesson_id,
                    'user_id' => (int) $row->user_id,
                    'learner_name' => $name,
                    'learner_email' => (string) $row->learner_email,
                    'learner_initials' => self::extractInitials($name),
                    'lesson_title' => (string) $row->lesson_title,
                    'unit_title' => (string) $row->unit_title,
                    'accuracy' => round((float) ($row->accuracy ?? 0), 1),
                    'passed' => (bool) $row->passed,
                    'xp_earned' => (int) ($row->xp_earned ?? 0),
                    'completed_at' => CarbonImmutable::parse((string) $row->completed_at)->setTimezone(self::TIMEZONE),
                ];
            })
            ->values();
    }

    /**
     * Summarize curriculum coverage and learner completion metrics per unit.
     *
     * @return Collection<int, array{
     *     unit_id: int,
     *     position: int,
     *     unit_title: string,
     *     lessons_count: int,
     *     attempts_count: int,
     *     passed_count: int,
     *     pass_rate: float,
     *     average_accuracy: float,
     * }>
     */
    public function unitPerformanceBreakdown(): Collection
    {
        $attemptStats = LessonAttempt::query()
            ->join('lessons', 'lessons.id', '=', 'lesson_attempts.lesson_id')
            ->whereNotNull('lesson_attempts.completed_at')
            ->groupBy('lessons.unit_id')
            ->select('lessons.unit_id')
            ->selectRaw('COUNT(lesson_attempts.id) as attempts_count')
            ->selectRaw('SUM(CASE WHEN COALESCE(lesson_attempts.passed, 0) = 1 THEN 1 ELSE 0 END) as passed_count')
            ->selectRaw('AVG(COALESCE(lesson_attempts.accuracy, 0)) as average_accuracy')
            ->toBase()
            ->get()
            ->keyBy('unit_id');

        return Unit::query()
            ->withCount('lessons')
            ->orderBy('position')
            ->get(['id', 'position', 'title'])
            ->map(function (Unit $unit) use ($attemptStats): array {
                $stats = $attemptStats->get($unit->id);
                $attemptsCount = (int) ($stats->attempts_count ?? 0);
                $passedCount = (int) ($stats->passed_count ?? 0);

                return [
                    'unit_id' => $unit->id,
                    'position' => (int) $unit->position,
                    'unit_title' => (string) $unit->title,
                    'lessons_count' => (int) $unit->lessons_count,
                    'attempts_count' => $attemptsCount,
                    'passed_count' => $passedCount,
                    'pass_rate' => $attemptsCount > 0 ? round(($passedCount / $attemptsCount) * 100, 1) : 0.0,
                    'average_accuracy' => $attemptsCount > 0 ? round((float) ($stats->average_accuracy ?? 0), 1) : 0.0,
                ];
            })
            ->values();
    }

    private static function extractInitials(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name)) ?: [];
        $initials = collect($parts)
            ->filter()
            ->take(2)
            ->map(static fn (string $part): string => Str::upper(Str::substr($part, 0, 1)))
            ->implode('');

        return $initials !== '' ? $initials : 'LR';
    }
}
