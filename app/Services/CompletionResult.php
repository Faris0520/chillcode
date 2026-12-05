<?php

namespace App\Services;

use App\Models\Lesson;

final class CompletionResult
{
    /**
     * @param  list<array{code: string, name: string}>  $newBadges
     */
    public function __construct(
        public readonly float $accuracy,
        public readonly bool $passed,
        public readonly int $xp,
        public readonly ?int $levelUp,
        public readonly array $newBadges,
        public readonly ?Lesson $nextLesson,
        public readonly int $currentStreak = 0,
        public readonly bool $dailyGoalReached = false,
        public readonly int $dailyLessonsPassed = 0,
        public readonly int $dailyGoal = 1,
    ) {}

    /**
     * @return array{
     *     accuracy: float,
     *     passed: bool,
     *     xp: int,
     *     level_up: int|null,
     *     new_badges: list<array{code: string, name: string}>,
     *     next_lesson: array{id: int, title: string}|null,
     *     current_streak: int,
     *     daily_goal_reached: bool,
     *     daily_lessons_passed: int,
     *     daily_goal: int
     * }
     */
    public function toArray(): array
    {
        return [
            'accuracy' => $this->accuracy,
            'passed' => $this->passed,
            'xp' => $this->xp,
            'level_up' => $this->levelUp,
            'new_badges' => $this->newBadges,
            'next_lesson' => $this->nextLesson === null ? null : [
                'id' => $this->nextLesson->id,
                'title' => $this->nextLesson->title,
            ],
            'current_streak' => $this->currentStreak,
            'daily_goal_reached' => $this->dailyGoalReached,
            'daily_lessons_passed' => $this->dailyLessonsPassed,
            'daily_goal' => $this->dailyGoal,
        ];
    }
}
