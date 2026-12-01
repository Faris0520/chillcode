<?php

namespace App\Services;

use App\Models\LessonAttempt;

class XpService
{
    public const XP_PER_LEVEL = 100;

    /**
     * Stub for issue #22. Full XP calculation and awarding will be implemented in #22.
     */
    public function forLessonCompletion(LessonAttempt $attempt): int
    {
        return (int) $attempt->xp_earned;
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
