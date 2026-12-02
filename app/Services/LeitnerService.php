<?php

namespace App\Services;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;

class LeitnerService
{
    public const MAX_PER_SESSION = 10;

    public const BOXES = 5;

    /**
     * Days until the next review for each Leitner box.
     *
     * @var array<int, int>
     */
    public const INTERVAL = [
        1 => 1,
        2 => 2,
        3 => 4,
        4 => 7,
        5 => 14,
    ];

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
                'next_review_at' => $this->today()->addDay()->toDateString(),
            ],
        );
    }

    /**
     * Fetch due unmastered terms for a review session, oldest due first.
     *
     * @return Collection<int, UserTerm>
     */
    public function due(User $user, int $limit = self::MAX_PER_SESSION): Collection
    {
        return UserTerm::query()
            ->with('term')
            ->where('user_id', $user->id)
            ->where('mastered', false)
            ->whereDate('next_review_at', '<=', $this->today()->toDateString())
            ->orderBy('next_review_at')
            ->orderBy('box')
            ->orderBy('id')
            ->limit($limit)
            ->get();
    }

    /**
     * Unmastered terms whose review date is today or earlier (WIB).
     */
    public function dueCount(User $user): int
    {
        return UserTerm::query()
            ->where('user_id', $user->id)
            ->where('mastered', false)
            ->whereDate('next_review_at', '<=', $this->today()->toDateString())
            ->count();
    }

    /**
     * Earliest scheduled review date (YYYY-MM-DD) among unmastered terms.
     */
    public function nextReviewDate(User $user): ?string
    {
        $next = UserTerm::query()
            ->where('user_id', $user->id)
            ->where('mastered', false)
            ->orderBy('next_review_at')
            ->value('next_review_at');

        if ($next === null) {
            return null;
        }

        return CarbonImmutable::parse($next)->toDateString();
    }

    /**
     * Advance a remembered card by one box; answering box 5 correctly marks it mastered.
     * Forgotten cards reset to box 1.
     */
    public function recordAnswer(UserTerm $userTerm, bool $remembered): UserTerm
    {
        $currentBox = max(1, (int) $userTerm->box);

        if ($remembered) {
            if ($currentBox >= self::BOXES) {
                $nextBox = self::BOXES;
                $mastered = true;
            } else {
                $nextBox = $currentBox + 1;
                $mastered = false;
            }
        } else {
            $nextBox = 1;
            $mastered = false;
        }

        $intervalDays = self::INTERVAL[$nextBox] ?? self::INTERVAL[1];

        $userTerm->fill([
            'box' => $nextBox,
            'mastered' => $mastered,
            'next_review_at' => $this->today()->addDays($intervalDays)->toDateString(),
            'last_reviewed_at' => now(),
        ])->save();

        return $userTerm->refresh();
    }

    /**
     * @return array{per_box: array<int, int>, active_per_box: array<int, int>, mastered: int, total: int}
     */
    public function summary(User $user): array
    {
        $rows = UserTerm::query()
            ->where('user_id', $user->id)
            ->selectRaw('box, mastered, COUNT(*) as aggregate')
            ->groupBy('box', 'mastered')
            ->get();

        $perBox = array_fill_keys(range(1, self::BOXES), 0);
        $activePerBox = array_fill_keys(range(1, self::BOXES), 0);
        $mastered = 0;

        foreach ($rows as $row) {
            $count = (int) $row->getAttribute('aggregate');
            $box = min(self::BOXES, max(1, (int) $row->getAttribute('box')));
            $perBox[$box] += $count;

            if ((bool) $row->getAttribute('mastered')) {
                $mastered += $count;
            } else {
                $activePerBox[$box] += $count;
            }
        }

        return [
            'per_box' => $perBox,
            'active_per_box' => $activePerBox,
            'mastered' => $mastered,
            'total' => array_sum($perBox),
        ];
    }

    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now('Asia/Jakarta')->startOfDay();
    }
}
