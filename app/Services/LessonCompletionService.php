<?php

namespace App\Services;

use App\Models\LessonAttempt;
use Illuminate\Support\Facades\DB;

class LessonCompletionService
{
    public const PASSING_THRESHOLD = 70;

    public function __construct(private ProgressService $progress) {}

    /**
     * Close an attempt. A second call returns the stored result without writing again.
     * Experience points stay at zero until the completion rules award them.
     */
    public function complete(LessonAttempt $attempt): CompletionResult
    {
        return DB::transaction(function () use ($attempt): CompletionResult {
            $locked = LessonAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($locked->completed_at !== null) {
                return $this->resultFrom($locked);
            }

            $accuracy = $this->calculateAccuracy($locked);
            $correctCount = $locked->answerAttempts()
                ->where('is_retry', false)
                ->where('is_correct', true)
                ->count();

            $locked->fill([
                'correct_count' => $correctCount,
                'accuracy' => $accuracy,
                'passed' => $accuracy >= self::PASSING_THRESHOLD,
                'xp_earned' => 0,
                'completed_at' => now(),
            ])->save();

            return $this->resultFrom($locked, $accuracy);
        });
    }

    public function calculateAccuracy(LessonAttempt $attempt): float
    {
        $total = $attempt->total_questions;

        if ($total === 0) {
            return 0.0;
        }

        $correct = $attempt->answerAttempts()
            ->where('is_retry', false)
            ->where('is_correct', true)
            ->count();

        return round(($correct / $total) * 100, 2);
    }

    private function resultFrom(LessonAttempt $attempt, ?float $accuracy = null): CompletionResult
    {
        $attempt->loadMissing('lesson');

        return new CompletionResult(
            accuracy: $accuracy ?? round((float) $attempt->accuracy, 2),
            passed: (bool) $attempt->passed,
            xp: (int) $attempt->xp_earned,
            levelUp: null,
            newBadges: [],
            nextLesson: $attempt->lesson === null ? null : $this->progress->nextLesson($attempt->lesson),
        );
    }
}
