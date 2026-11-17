<?php

namespace App\Services;

use App\Enums\QuestionType;
use App\Models\Question;
use InvalidArgumentException;

class AnswerChecker
{
    /**
     * Grade one learner answer. A broken payload is incorrect and does not throw.
     *
     * @param  array<string, mixed>  $answer
     */
    public function check(Question $question, array $answer): CheckResult
    {
        $isCorrect = match ($this->questionType($question)) {
            QuestionType::MultipleChoice->value => $this->multipleChoiceIsCorrect($question, $answer),
            QuestionType::ArrangeCode->value => $this->arrangeCodeIsCorrect($question, $answer),
            QuestionType::FillBlank->value => $this->fillBlankIsCorrect($question, $answer),
            QuestionType::FindBug->value => $this->findBugIsCorrect($question, $answer),
            default => throw new InvalidArgumentException('Tipe soal tidak dikenal.'),
        };

        return new CheckResult(
            isCorrect: $isCorrect,
            explanation: $question->explanation,
            correctAnswer: $this->correctAnswer($question),
        );
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function multipleChoiceIsCorrect(Question $question, array $answer): bool
    {
        $given = $this->strictInteger($answer['index'] ?? null);
        $expected = $this->strictInteger($this->answerKey($question)['index'] ?? null);

        return $given !== null && $expected !== null && $given === $expected;
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function arrangeCodeIsCorrect(Question $question, array $answer): bool
    {
        $given = $answer['position'] ?? null;
        $expected = $this->answerKey($question)['position'] ?? null;

        if (! is_array($given) || ! is_array($expected) || count($given) !== count($expected)) {
            return false;
        }

        foreach ($expected as $index => $line) {
            $candidate = $given[$index] ?? null;

            if (! is_string($candidate) || ! is_string($line) || rtrim($candidate) !== rtrim($line)) {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function fillBlankIsCorrect(Question $question, array $answer): bool
    {
        $given = $answer['answer'] ?? null;
        $expected = $this->answerKey($question)['answer'] ?? null;

        if (! is_array($given) || ! is_array($expected) || ! array_is_list($given) || count($given) !== count($expected)) {
            return false;
        }

        foreach ($expected as $index => $variants) {
            $candidate = $given[$index] ?? null;

            if (! is_string($candidate) || ! is_array($variants) || ! $this->blankMatches($candidate, $variants)) {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  list<mixed>  $variants
     */
    private function blankMatches(string $candidate, array $variants): bool
    {
        $normalized = $this->normalizeBlank($candidate);

        foreach ($variants as $variant) {
            if (is_string($variant) && $normalized === $this->normalizeBlank($variant)) {
                return true;
            }
        }

        return false;
    }

    private function normalizeBlank(string $value): string
    {
        $collapsed = preg_replace('/\s+/u', ' ', trim($value));

        return $collapsed ?? trim($value);
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function findBugIsCorrect(Question $question, array $answer): bool
    {
        $given = $this->strictInteger($answer['line'] ?? null);
        $expected = $this->strictInteger($this->answerKey($question)['line'] ?? null);

        return $given !== null && $expected !== null && $given === $expected;
    }

    /**
     * @return array<string, mixed>
     */
    private function correctAnswer(Question $question): array
    {
        $key = $this->answerKey($question);

        return match ($question->type) {
            QuestionType::MultipleChoice => [
                'index' => $this->strictInteger($key['index'] ?? null),
            ],
            QuestionType::ArrangeCode => [
                'position' => array_values(array_filter(
                    is_array($key['position'] ?? null) ? $key['position'] : [],
                    is_string(...),
                )),
            ],
            QuestionType::FillBlank => [
                'answer' => array_map(
                    function (mixed $variants): string {
                        if (! is_array($variants)) {
                            return '';
                        }

                        $first = $variants[0] ?? '';

                        return is_string($first) ? $first : '';
                    },
                    is_array($key['answer'] ?? null) ? $key['answer'] : [],
                ),
            ],
            QuestionType::FindBug => [
                'line' => $this->strictInteger($key['line'] ?? null),
            ],
        };
    }

    /**
     * Stored type, read without the enum cast. An unknown value makes that cast
     * throw ValueError before this service can reject the question type.
     */
    private function questionType(Question $question): string
    {
        $type = $question->getAttributes()['type'] ?? null;

        if ($type instanceof QuestionType) {
            return $type->value;
        }

        return is_string($type) ? $type : '';
    }

    /**
     * @return array<string, mixed>
     */
    private function answerKey(Question $question): array
    {
        return is_array($question->answer_key) ? $question->answer_key : [];
    }

    private function strictInteger(mixed $value): ?int
    {
        if (is_int($value)) {
            return $value;
        }

        if (is_string($value) && preg_match('/^-?\d+$/', $value) === 1) {
            return (int) $value;
        }

        return null;
    }
}
