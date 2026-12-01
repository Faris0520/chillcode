<?php

namespace App\Services;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;

class LeitnerService
{
    public const MAX_PER_SESSION = 10;

    public const BOXES = 5;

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

    /**
     * Unmastered terms whose review date is today or earlier (WIB).
     */
    public function dueCount(User $user): int
    {
        return UserTerm::query()
            ->where('user_id', $user->id)
            ->where('mastered', false)
            ->whereDate('next_review_at', '<=', now('Asia/Jakarta')->toDateString())
            ->count();
    }

    /**
     * @return array{per_box: array<int, int>, mastered: int, total: int}
     */
    public function summary(User $user): array
    {
        $rows = UserTerm::query()
            ->where('user_id', $user->id)
            ->selectRaw('box, mastered, COUNT(*) as aggregate')
            ->groupBy('box', 'mastered')
            ->get();

        $perBox = array_fill_keys(range(1, self::BOXES), 0);
        $mastered = 0;

        foreach ($rows as $row) {
            $count = (int) $row->getAttribute('aggregate');
            $box = min(self::BOXES, max(1, (int) $row->getAttribute('box')));
            $perBox[$box] += $count;

            if ((bool) $row->getAttribute('mastered')) {
                $mastered += $count;
            }
        }

        return [
            'per_box' => $perBox,
            'mastered' => $mastered,
            'total' => array_sum($perBox),
        ];
    }
}
