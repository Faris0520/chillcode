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
    ) {}

    /**
     * @return array{
     *     accuracy: float,
     *     passed: bool,
     *     xp: int,
     *     level_up: int|null,
     *     new_badges: list<array{code: string, name: string}>,
     *     next_lesson: array{id: int, title: string}|null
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
        ];
    }
}
