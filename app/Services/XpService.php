<?php

namespace App\Services;

use App\Models\LessonAttempt;

class XpService
{
    /**
     * Stub for issue #22. Full XP calculation and awarding will be implemented in #22.
     */
    public function forLessonCompletion(LessonAttempt $attempt): int
    {
        return (int) $attempt->xp_earned;
    }
}
