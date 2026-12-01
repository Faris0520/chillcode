<?php

namespace App\Services;

use App\Models\Badge;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserBadge;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class BadgeService
{
    public const STREAK_ON_FIRE = 3;

    public const STREAK_WEEK = 7;

    public const TERM_COLLECTOR = 20;

    public const XP_TARGET = 500;

    public const PYTHONISTA_UNITS = 4;

    public const PYTHONISTA_LESSONS = 12;

    /**
     * Evaluate all eight badge conditions and award every newly earned badge.
     *
     * @return Collection<int, Badge>
     */
    public function evaluate(User $user, ?LessonAttempt $context = null): Collection
    {
        $ownedCodes = $user->badges()->pluck('code')->flip();
        $awarded = collect();

        $evaluators = [
            'hello_world' => fn (): bool => $this->meetsHelloWorld($user, $context),
            'perfect_run' => fn (): bool => $this->meetsPerfectRun($user, $context),
            'on_fire' => fn (): bool => $this->meetsOnFire($user),
            'week_warrior' => fn (): bool => $this->meetsWeekWarrior($user),
            'unit_clear' => fn (): bool => $this->meetsUnitClear($user),
            'pythonista' => fn (): bool => $this->meetsPythonista($user),
            'word_collector' => fn (): bool => $this->meetsWordCollector($user),
            'xp_500' => fn (): bool => $this->meetsXp500($user),
        ];

        foreach ($evaluators as $code => $meetsCondition) {
            if ($ownedCodes->has($code) || ! $meetsCondition()) {
                continue;
            }

            $badge = $this->award($user, $code);

            if ($badge !== null) {
                $awarded->push($badge);
            }
        }

        return $awarded;
    }

    /**
     * Award a badge once per user. Returns null if the badge does not exist or is already owned.
     */
    public function award(User $user, string $code): ?Badge
    {
        $badge = Badge::query()->where('code', $code)->first();

        if ($badge === null) {
            return null;
        }

        try {
            $userBadge = UserBadge::query()->firstOrCreate(
                [
                    'user_id' => $user->id,
                    'badge_id' => $badge->id,
                ],
                [
                    'earned_at' => now(),
                ],
            );
        } catch (UniqueConstraintViolationException) {
            return null;
        }

        return $userBadge->wasRecentlyCreated ? $badge : null;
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

    private function meetsHelloWorld(User $user, ?LessonAttempt $context = null): bool
    {
        if ($context !== null && (bool) $context->passed) {
            return true;
        }

        return LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->exists();
    }

    private function meetsPerfectRun(User $user, ?LessonAttempt $context = null): bool
    {
        if ($context !== null) {
            if (! (bool) $context->passed || $context->total_questions <= 0 || (float) $context->accuracy < 100.0) {
                return false;
            }

            return ! $context->answerAttempts()->where('is_retry', true)->exists();
        }

        return LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->where('total_questions', '>', 0)
            ->where('accuracy', '>=', 100)
            ->whereDoesntHave('answerAttempts', fn ($query) => $query->where('is_retry', true))
            ->exists();
    }

    private function meetsOnFire(User $user): bool
    {
        return max((int) $user->current_streak, (int) $user->longest_streak) >= self::STREAK_ON_FIRE;
    }

    private function meetsWeekWarrior(User $user): bool
    {
        return max((int) $user->current_streak, (int) $user->longest_streak) >= self::STREAK_WEEK;
    }

    private function meetsUnitClear(User $user): bool
    {
        $passedLessonIds = $this->passedLessonIds($user);

        if ($passedLessonIds->isEmpty()) {
            return false;
        }

        $units = Unit::query()
            ->has('lessons')
            ->with(['lessons:id,unit_id'])
            ->get();

        foreach ($units as $unit) {
            $allPassed = $unit->lessons->every(
                fn ($lesson): bool => $passedLessonIds->has($lesson->id),
            );

            if ($allPassed) {
                return true;
            }
        }

        return false;
    }

    private function meetsPythonista(User $user): bool
    {
        $units = Unit::query()
            ->has('lessons')
            ->with(['lessons:id,unit_id'])
            ->get();

        if ($units->count() < self::PYTHONISTA_UNITS) {
            return false;
        }

        $lessonIds = $units->flatMap(fn (Unit $unit) => $unit->lessons->pluck('id'))->unique()->values();

        if ($lessonIds->count() < self::PYTHONISTA_LESSONS) {
            return false;
        }

        $passedLessonIds = $this->passedLessonIds($user);

        return $lessonIds->every(fn (int $lessonId): bool => $passedLessonIds->has($lessonId));
    }

    private function meetsWordCollector(User $user): bool
    {
        return $user->userTerms()->count() >= self::TERM_COLLECTOR;
    }

    private function meetsXp500(User $user): bool
    {
        return (int) $user->xp >= self::XP_TARGET;
    }

    /**
     * @return Collection<int, int>
     */
    private function passedLessonIds(User $user): Collection
    {
        return LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->distinct()
            ->pluck('lesson_id')
            ->flip();
    }
}
