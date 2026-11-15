<?php

namespace App\Policies;

use App\Models\Lesson;
use App\Models\User;
use App\Services\ProgressService;

class LessonPolicy
{
    public function __construct(private ProgressService $progress) {}

    /**
     * Determine whether the learner can open the lesson runner.
     */
    public function access(User $user, Lesson $lesson): bool
    {
        return $this->progress->canAccess($user, $lesson);
    }

    /**
     * Determine whether the learner can record a completion for the lesson.
     */
    public function complete(User $user, Lesson $lesson): bool
    {
        return $this->access($user, $lesson);
    }
}
