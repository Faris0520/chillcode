<?php

namespace App\Services;

use App\Enums\TermSource;
use App\Models\Badge;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use Illuminate\Support\Facades\DB;

class LessonCompletionService
{
    public const PASSING_THRESHOLD = 70;

    public function __construct(
        private XpService $xp = new XpService,
        private StreakService $streak = new StreakService,
        private BadgeService $badge = new BadgeService,
        private LeitnerService $leitner = new LeitnerService,
        private ProgressService $progress = new ProgressService,
    ) {}

    /**
     * Close an attempt, trigger completion side effects in order, and return the summary.
     * A second call returns the stored result without writing or awarding again.
     */
    public function complete(LessonAttempt $attempt): CompletionResult
    {
        return DB::transaction(function () use ($attempt): CompletionResult {
            $locked = LessonAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($locked->completed_at !== null) {
                $attempt->setRawAttributes($locked->getAttributes(), true);

                if ($locked->completion_result !== null) {
                    $stored = $locked->completion_result;
                    $nextLesson = $stored['next_lesson'] === null ? null : (new Lesson)->forceFill($stored['next_lesson']);

                    return new CompletionResult(
                        accuracy: (float) $stored['accuracy'],
                        passed: $stored['passed'],
                        xp: $stored['xp'],
                        levelUp: $stored['level_up'],
                        newBadges: $stored['new_badges'],
                        nextLesson: $nextLesson,
                        currentStreak: (int) ($stored['current_streak'] ?? 0),
                        dailyGoalReached: (bool) ($stored['daily_goal_reached'] ?? false),
                        dailyLessonsPassed: (int) ($stored['daily_lessons_passed'] ?? 0),
                        dailyGoal: max(1, (int) ($stored['daily_goal'] ?? 1)),
                    );
                }

                return $this->resultFrom($locked);
            }

            $correctCount = $this->firstRoundCorrectCount($locked);
            $accuracy = $this->calculateAccuracy($locked, $correctCount);
            $passed = $accuracy >= self::PASSING_THRESHOLD;

            $locked->fill([
                'correct_count' => $correctCount,
                'accuracy' => $accuracy,
                'passed' => $passed,
                'xp_earned' => 0,
                'completed_at' => now(),
            ])->save();

            $locked->loadMissing(['user', 'lesson.terms']);
            $user = $locked->user;
            $previousLevel = $user?->level;

            $xpEarned = $this->xp->forLessonCompletion($locked);

            if ((int) $locked->xp_earned !== $xpEarned) {
                $locked->fill(['xp_earned' => $xpEarned])->save();
            }

            if ($passed && $user !== null) {
                $this->streak->recordActivity($user, 'lesson');

                foreach ($locked->lesson?->terms ?? [] as $term) {
                    $this->leitner->add($user, $term, TermSource::Lesson->value);
                }
            }

            $newBadges = [];

            if ($user !== null) {
                $user->refresh();
                $newBadges = $this->badge->evaluate($user, $locked)
                    ->map(fn (Badge $badge): array => [
                        'code' => $badge->code,
                        'name' => $badge->name,
                    ])
                    ->values()
                    ->all();
            }

            $levelUp = $user !== null && $previousLevel !== null && $user->level > $previousLevel
                ? $user->level
                : null;

            $result = $this->resultFrom($locked, $accuracy, $levelUp, $newBadges);
            $locked->fill(['completion_result' => $result->toArray()])->save();
            $attempt->setRawAttributes($locked->getAttributes(), true);

            return $result;
        });
    }

    /**
     * Calculate first-round accuracy rounded to two decimal places.
     */
    public function calculateAccuracy(LessonAttempt $attempt, ?int $correctCount = null): float
    {
        $total = $attempt->total_questions;

        if ($total <= 0) {
            return 0.0;
        }

        $correct = $correctCount ?? $this->firstRoundCorrectCount($attempt);

        return round(($correct / $total) * 100, 2);
    }

    private function firstRoundCorrectCount(LessonAttempt $attempt): int
    {
        return $attempt->answerAttempts()
            ->where('is_retry', false)
            ->where('is_correct', true)
            ->count();
    }

    /**
     * @param  list<array{code: string, name: string}>  $newBadges
     */
    private function resultFrom(
        LessonAttempt $attempt,
        ?float $accuracy = null,
        ?int $levelUp = null,
        array $newBadges = [],
    ): CompletionResult {
        $attempt->loadMissing(['lesson', 'user']);
        $user = $attempt->user;
        $todayActivity = $user === null ? null : $this->streak->todayActivity($user);

        return new CompletionResult(
            accuracy: $accuracy ?? round((float) $attempt->accuracy, 2),
            passed: (bool) $attempt->passed,
            xp: (int) $attempt->xp_earned,
            levelUp: $levelUp,
            newBadges: $newBadges,
            nextLesson: $attempt->lesson === null ? null : $this->progress->nextLesson($attempt->lesson),
            currentStreak: $user === null ? 0 : $this->streak->effectiveStreak($user),
            dailyGoalReached: (bool) ($todayActivity?->goal_reached ?? false),
            dailyLessonsPassed: (int) ($todayActivity?->lessons_passed ?? 0),
            dailyGoal: max(1, (int) ($user?->daily_goal ?? 1)),
        );
    }
}
