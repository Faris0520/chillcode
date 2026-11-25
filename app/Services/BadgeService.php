<?php

namespace App\Services;

use App\Models\Badge;
use App\Models\LessonAttempt;
use App\Models\User;
use Illuminate\Support\Collection;

class BadgeService
{
    /**
     * Stub for issue #24. Badge evaluation will be implemented in #24.
     *
     * @return Collection<int, Badge>
     */
    public function evaluate(User $user, ?LessonAttempt $context = null): Collection
    {
        return collect();
    }
}
