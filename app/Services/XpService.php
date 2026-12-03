<?php

namespace App\Services;

use App\Models\DailyActivity;
use App\Models\LessonAttempt;
use App\Models\ReviewSession;
use App\Models\User;
use Carbon\CarbonImmutable;

class XpService
{
    public const XP_PER_LEVEL = 100;

    public const FIRST_PASS = 20;

    public const PER_CORRECT = 2;

    public const PERFECT_BONUS = 10;

    public const REPEAT_PASS = 5;

    public const REVIEW_SESSION = 10;

    /**
     * XP for one graded attempt. Retries are already excluded from correct_count.
     */
    public function calculateForLesson(LessonAttempt $attempt, bool $hasPassedBefore): int
    {
        if (! $attempt->passed) {
            return 0;
        }

        if ($hasPassedBefore) {
            return self::REPEAT_PASS;
        }

        $correct = max(0, (int) $attempt->correct_count);
        $total = (int) $attempt->total_questions;
        $xp = self::FIRST_PASS + (self::PER_CORRECT * $correct);

        if ($total > 0 && $correct === $total) {
            $xp += self::PERFECT_BONUS;
        }

        return $xp;
    }

    /**
     * Persist xp_earned and add it to the learner. A later call returns the stored amount.
     */
    public function forLessonCompletion(LessonAttempt $attempt): int
    {
        if ((int) $attempt->xp_earned > 0) {
            return (int) $attempt->xp_earned;
        }

        $earned = $this->calculateForLesson($attempt, $this->hasPassedLessonBefore($attempt));

        if ($earned <= 0) {
            return 0;
        }

        $attempt->fill(['xp_earned' => $earned])->save();

        $user = $attempt->user;

        if ($user !== null) {
            $this->award($user, $earned);
        }

        return $earned;
    }

    /**
     * Completing a review session pays a flat amount, once.
     */
    public function forReview(ReviewSession $session): int
    {
        if ((int) $session->xp_earned > 0) {
            return (int) $session->xp_earned;
        }

        $session->fill(['xp_earned' => self::REVIEW_SESSION])->save();

        $user = $session->user;

        if ($user !== null) {
            $this->award($user, self::REVIEW_SESSION);
        }

        return self::REVIEW_SESSION;
    }

    /**
     * Add XP inside the caller's transaction and recompute level from the new total.
     */
    public function award(User $user, int $xp): void
    {
        if ($xp <= 0) {
            return;
        }

        $locked = User::query()->whereKey($user->getKey())->lockForUpdate()->firstOrFail();
        $total = (int) $locked->xp + $xp;
        $level = self::level($total);

        $locked->fill([
            'xp' => $total,
            'level' => $level,
        ])->save();

        $user->fill([
            'xp' => $total,
            'level' => $level,
        ]);
        $user->syncOriginal();

        $this->recordDailyXp($user, $xp);
    }

    public static function level(int $xp): int
    {
        return intdiv(max(0, $xp), self::XP_PER_LEVEL) + 1;
    }

    public function levelProgress(int $xp): int
    {
        return max(0, $xp) % self::XP_PER_LEVEL;
    }

    private function hasPassedLessonBefore(LessonAttempt $attempt): bool
    {
        return LessonAttempt::query()
            ->where('user_id', $attempt->user_id)
            ->where('lesson_id', $attempt->lesson_id)
            ->where('passed', true)
            ->whereKeyNot($attempt->getKey())
            ->exists();
    }

    /**
     * Same calendar day as streaks, so today's XP lands on one daily_activities row.
     */
    private function recordDailyXp(User $user, int $xp): void
    {
        $date = CarbonImmutable::now(StreakService::TIMEZONE)->toDateString();

        $activity = DailyActivity::query()
            ->where('user_id', $user->id)
            ->whereDate('date', $date)
            ->lockForUpdate()
            ->first();

        if ($activity === null) {
            $activity = DailyActivity::query()->create([
                'user_id' => $user->id,
                'date' => $date,
                'lessons_passed' => 0,
                'reviews_completed' => 0,
                'xp_earned' => 0,
                'goal_reached' => false,
            ]);
        }

        $activity->increment('xp_earned', $xp);
    }
}
