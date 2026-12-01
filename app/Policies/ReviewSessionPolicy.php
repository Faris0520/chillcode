<?php

namespace App\Policies;

use App\Models\ReviewSession;
use App\Models\User;

class ReviewSessionPolicy
{
    /**
     * The session belongs to the learner and is still open.
     */
    public function answer(User $user, ReviewSession $session): bool
    {
        return (int) $session->user_id === (int) $user->id && $session->completed_at === null;
    }

    /**
     * The session belongs to the learner.
     */
    public function complete(User $user, ReviewSession $session): bool
    {
        return (int) $session->user_id === (int) $user->id;
    }
}
