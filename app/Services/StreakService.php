<?php

namespace App\Services;

use App\Models\DailyActivity;
use App\Models\User;

class StreakService
{
    /**
     * Stub for issue #23. Daily activity and streak calculation will be implemented in #23.
     */
    public function recordActivity(User $user, string $type): ?DailyActivity
    {
        return null;
    }
}
