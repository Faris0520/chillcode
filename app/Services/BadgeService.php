<?php

namespace App\Services;

use App\Models\Badge;
use App\Models\LessonAttempt;
use App\Models\User;
use Illuminate\Support\Carbon;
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

    /**
     * Every badge in seeding order, flagged with whether and when the user earned it.
     *
     * @return list<array{code: string, name: string, description: string|null, earned: bool, earned_at: string|null}>
     */
    public function catalog(User $user): array
    {
        $earned = $user->badges()->pluck('user_badges.earned_at', 'badges.id');

        return Badge::query()
            ->orderBy('id')
            ->get()
            ->map(function (Badge $badge) use ($earned): array {
                $earnedAt = $earned->get($badge->id);

                return [
                    'code' => $badge->code,
                    'name' => $badge->name,
                    'description' => $badge->description,
                    'earned' => $earnedAt !== null,
                    'earned_at' => $earnedAt === null ? null : Carbon::parse($earnedAt)->toIso8601String(),
                ];
            })
            ->values()
            ->all();
    }
}
