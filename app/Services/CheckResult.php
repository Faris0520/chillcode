<?php

namespace App\Services;

final class CheckResult
{
    /**
     * @param  array<string, mixed>  $correctAnswer
     */
    public function __construct(
        public readonly bool $isCorrect,
        public readonly string $explanation,
        public readonly array $correctAnswer,
    ) {}
}
