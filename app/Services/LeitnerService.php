<?php

namespace App\Services;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;

class LeitnerService
{
    public const MAX_PER_SESSION = 10;

    /**
     * Add a term to the user's personal dictionary if not already present.
     */
    public function add(User $user, Term $term, string $source = TermSource::Manual->value): UserTerm
    {
        return UserTerm::query()->firstOrCreate(
            [
                'user_id' => $user->id,
                'term_id' => $term->id,
            ],
            [
                'box' => 1,
                'mastered' => false,
                'source' => $source,
                'next_review_at' => now('Asia/Jakarta')->addDay()->toDateString(),
            ],
        );
    }
}
