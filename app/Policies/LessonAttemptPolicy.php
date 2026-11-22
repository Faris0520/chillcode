<?php

namespace App\Policies;

use App\Models\LessonAttempt;
use App\Models\User;

class LessonAttemptPolicy
{
    /**
     * The attempt belongs to the learner and is still open.
     */
    public function answer(User $user, LessonAttempt $attempt): bool
    {
        return (int) $attempt->user_id === (int) $user->id && $attempt->completed_at === null;
    }

    /**
     * The attempt belongs to the learner and is still open.
     */
    public function complete(User $user, LessonAttempt $attempt): bool
    {
        return $this->answer($user, $attempt);
    }

    /**
     * The attempt belongs to the learner and is still open.
     */
    public function openTranslation(User $user, LessonAttempt $attempt): bool
    {
        return $this->answer($user, $attempt);
    }
}
