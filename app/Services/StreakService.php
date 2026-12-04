<?php

namespace App\Services;

use App\Models\DailyActivity;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class StreakService
{
    public const TIMEZONE = 'Asia/Jakarta';

    public function recordActivity(User $user, string $type): DailyActivity
    {
        return DB::transaction(function () use ($user, $type): DailyActivity {
            $date = $this->today()->toDateString();

            // The date cast writes Y-m-d H:i:s, so where date = Y-m-d misses the existing row.
            $activity = DailyActivity::query()
                ->where('user_id', $user->id)
                ->whereDate('date', $date)
                ->lockForUpdate()
                ->first();

            if ($activity === null) {
                try {
                    $activity = DailyActivity::query()->create([
                        'user_id' => $user->id,
                        'date' => $date,
                        'lessons_passed' => 0,
                        'reviews_completed' => 0,
                        'xp_earned' => 0,
                        'goal_reached' => false,
                    ]);
                } catch (UniqueConstraintViolationException) {
                    $activity = DailyActivity::query()
                        ->where('user_id', $user->id)
                        ->whereDate('date', $date)
                        ->lockForUpdate()
                        ->firstOrFail();
                }
            }

            $column = match ($type) {
                'lesson' => 'lessons_passed',
                'review' => 'reviews_completed',
                default => throw new InvalidArgumentException('Activity type must be lesson or review.'),
            };

            $goalAlreadyReached = (bool) $activity->goal_reached;
            $activity->increment($column);

            $goal = max(1, (int) $user->daily_goal);

            if ($type === 'lesson' && ! $goalAlreadyReached && (int) $activity->lessons_passed >= $goal) {
                $this->advanceStreak($user, $date);
                $activity->forceFill(['goal_reached' => true])->save();
            }

            return $activity;
        });
    }

    /**
     * Stored streak counts only while the last active day is today or yesterday (WIB).
     */
    public function effectiveStreak(User $user): int
    {
        if ($user->last_streak_date === null) {
            return 0;
        }

        $yesterday = $this->today()->subDay()->toDateString();

        return $user->last_streak_date->toDateString() >= $yesterday ? (int) $user->current_streak : 0;
    }

    public function todayActivity(User $user): ?DailyActivity
    {
        return DailyActivity::query()
            ->where('user_id', $user->id)
            ->whereDate('date', $this->today()->toDateString())
            ->first();
    }

    public function goalReachedToday(User $user): bool
    {
        return (bool) $this->todayActivity($user)?->goal_reached;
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

    /**
     * Streak moves once, the first time today's passed lessons meet the goal.
     */
    private function advanceStreak(User $user, string $date): void
    {
        User::query()->whereKey($user->id)->lockForUpdate()->first();
        $user->refresh();

        $last = $user->last_streak_date?->toDateString();
        $yesterday = CarbonImmutable::parse($date, self::TIMEZONE)->subDay()->toDateString();

        $current = match (true) {
            $last === $yesterday => (int) $user->current_streak + 1,
            $last === $date => (int) $user->current_streak,
            default => 1,
        };

        $user->forceFill([
            'current_streak' => $current,
            'longest_streak' => max((int) $user->longest_streak, $current),
            'last_streak_date' => $date,
        ])->save();
    }

    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now(self::TIMEZONE)->startOfDay();
    }
}
