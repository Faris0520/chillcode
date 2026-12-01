<?php

namespace App\Services;

use App\Models\DailyActivity;
use App\Models\User;
use Carbon\CarbonImmutable;

class StreakService
{
    public const TIMEZONE = 'Asia/Jakarta';

    /**
     * Stub for issue #23. Daily activity and streak calculation will be implemented in #23.
     */
    public function recordActivity(User $user, string $type): ?DailyActivity
    {
        return null;
    }

    /**
     * The stored streak only counts while the last active day is today or yesterday (WIB).
     */
    public function effective(User $user): int
    {
        if ($user->last_streak_date === null) {
            return 0;
        }

        $yesterday = $this->today()->subDay()->toDateString();

        return $user->last_streak_date->toDateString() >= $yesterday ? (int) $user->current_streak : 0;
    }

    public function goalReachedToday(User $user): bool
    {
        return DailyActivity::query()
            ->where('user_id', $user->id)
            ->whereDate('date', $this->today()->toDateString())
            ->where('goal_reached', true)
            ->exists();
    }

    /**
     * One entry per day, oldest first, ending today (WIB). Days without activity are kept as zeros.
     *
     * @return list<array{date: string, activity: int, lessons_passed: int, reviews_completed: int, xp: int, goal_reached: bool}>
     */
    public function history(User $user, int $days = 7): array
    {
        $today = $this->today();
        $start = $today->subDays($days - 1);

        $activities = DailyActivity::query()
            ->where('user_id', $user->id)
            ->whereDate('date', '>=', $start->toDateString())
            ->whereDate('date', '<=', $today->toDateString())
            ->get()
            ->keyBy(fn (DailyActivity $activity): string => $activity->date->toDateString());

        $history = [];

        for ($offset = 0; $offset < $days; $offset++) {
            $date = $start->addDays($offset)->toDateString();
            $activity = $activities->get($date);

            $lessonsPassed = (int) ($activity?->lessons_passed ?? 0);
            $reviewsCompleted = (int) ($activity?->reviews_completed ?? 0);

            $history[] = [
                'date' => $date,
                'activity' => $lessonsPassed + $reviewsCompleted,
                'lessons_passed' => $lessonsPassed,
                'reviews_completed' => $reviewsCompleted,
                'xp' => (int) ($activity?->xp_earned ?? 0),
                'goal_reached' => (bool) ($activity?->goal_reached ?? false),
            ];
        }

        return $history;
    }

    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now(self::TIMEZONE)->startOfDay();
    }
}
