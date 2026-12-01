<?php

namespace App\Services;

use App\Models\LessonAttempt;
use App\Models\ReviewSession;

class XpService
{
    public const XP_PER_LEVEL = 100;

    public const XP_PER_REVIEW_CORRECT = 2;

    /**
     * Stub for issue #22. Full XP calculation and awarding will be implemented in #22.
     */
    public function forLessonCompletion(LessonAttempt $attempt): int
    {
        return (int) $attempt->xp_earned;
    }

    /**
     * Award XP for remembered terms in a completed review session and update the learner's level.
     */
    public function forReviewCompletion(ReviewSession $session): int
    {
        $earned = max(0, (int) $session->correct_count) * self::XP_PER_REVIEW_CORRECT;

        if ($earned <= 0) {
            return 0;
        }

        $user = $session->user;

        if ($user !== null) {
            $newTotal = (int) $user->xp + $earned;
            $user->forceFill([
                'xp' => $newTotal,
                'level' => $this->level($newTotal),
            ])->save();
        }

        return $earned;
    }

    /**
     * Every 100 XP is one level, starting from level 1.
     */
    public function level(int $xp): int
    {
        return intdiv(max(0, $xp), self::XP_PER_LEVEL) + 1;
    }

    public function levelProgress(int $xp): int
    {
        return max(0, $xp) % self::XP_PER_LEVEL;
    }
}
