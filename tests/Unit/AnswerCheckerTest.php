<?php

namespace Tests\Unit;

use App\Enums\QuestionType;
use App\Models\Question;
use App\Services\AnswerChecker;
use App\Services\CheckResult;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AnswerCheckerTest extends TestCase
{
    private const EXPLANATION = 'EXPLANATION_SENTINEL';

    private AnswerChecker $checker;

    protected function setUp(): void
    {
        parent::setUp();

        $this->checker = new AnswerChecker;
    }

    public function test_multiple_choice_with_the_key_index_is_correct(): void
    {
        $question = $this->question(QuestionType::MultipleChoice, ['index' => 1]);

        $result = $this->checker->check($question, ['index' => 1]);

        $this->assertGrade($result, true, ['index' => 1]);
    }

    public function test_multiple_choice_with_index_zero_is_correct(): void
    {
        $question = $this->question(QuestionType::MultipleChoice, ['index' => 0]);

        $result = $this->checker->check($question, ['index' => 0]);

        $this->assertGrade($result, true, ['index' => 0]);
    }

    public function test_multiple_choice_with_a_numeric_string_index_is_correct(): void
    {
        $question = $this->question(QuestionType::MultipleChoice, ['index' => 1]);

        $result = $this->checker->check($question, ['index' => '1']);

        $this->assertGrade($result, true, ['index' => 1]);
    }

    public function test_multiple_choice_with_a_different_index_is_incorrect(): void
    {
        $question = $this->question(QuestionType::MultipleChoice, ['index' => 1]);

        $result = $this->checker->check($question, ['index' => 0]);

        $this->assertGrade($result, false, ['index' => 1]);
    }

    public function test_arrange_code_in_the_key_order_is_correct(): void
    {
        $lines = $this->arrangedLines();
        $question = $this->question(QuestionType::ArrangeCode, ['position' => $lines]);

        $result = $this->checker->check($question, ['position' => $lines]);

        $this->assertGrade($result, true, ['position' => $lines]);
    }

    public function test_arrange_code_with_trailing_spaces_is_correct(): void
    {
        $lines = $this->arrangedLines();
        $question = $this->question(QuestionType::ArrangeCode, ['position' => $lines]);

        $result = $this->checker->check($question, [
            'position' => ['age = 20', 'if age >= 18:', '    print("Adult")  '],
        ]);

        $this->assertGrade($result, true, ['position' => $lines]);
    }

    public function test_arrange_code_with_a_different_indent_is_incorrect(): void
    {
        $lines = $this->arrangedLines();
        $question = $this->question(QuestionType::ArrangeCode, ['position' => $lines]);

        $result = $this->checker->check($question, [
            'position' => ['age = 20', 'if age >= 18:', 'print("Adult")'],
        ]);

        $this->assertGrade($result, false, ['position' => $lines]);
    }

    public function test_arrange_code_in_a_different_order_is_incorrect(): void
    {
        $lines = $this->arrangedLines();
        $question = $this->question(QuestionType::ArrangeCode, ['position' => $lines]);

        $result = $this->checker->check($question, [
            'position' => ['if age >= 18:', 'age = 20', '    print("Adult")'],
        ]);

        $this->assertGrade($result, false, ['position' => $lines]);
    }

    public function test_fill_blank_with_a_listed_variant_is_correct(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['range', 'xrange']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['xrange']]);

        $this->assertGrade($result, true, ['answer' => ['range']]);
    }

    public function test_fill_blank_with_surrounding_spaces_is_correct(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['print']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['  print  ']]);

        $this->assertGrade($result, true, ['answer' => ['print']]);
    }

    public function test_fill_blank_with_repeated_spaces_is_correct(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['range (']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['range  (']]);

        $this->assertGrade($result, true, ['answer' => ['range (']]);
    }

    public function test_fill_blank_with_different_capitalization_is_incorrect(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['print']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['Print']]);

        $this->assertGrade($result, false, ['answer' => ['print']]);
    }

    public function test_fill_blank_with_two_matching_blanks_is_correct(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['range'], ['print']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['range', 'print']]);

        $this->assertGrade($result, true, ['answer' => ['range', 'print']]);
    }

    public function test_fill_blank_with_one_wrong_blank_is_incorrect(): void
    {
        $question = $this->question(QuestionType::FillBlank, [
            'answer' => [['range'], ['print']],
        ]);

        $result = $this->checker->check($question, ['answer' => ['range', 'echo']]);

        $this->assertGrade($result, false, ['answer' => ['range', 'print']]);
    }

    public function test_find_bug_with_the_key_line_is_correct(): void
    {
        $question = $this->question(QuestionType::FindBug, ['line' => 3]);

        $result = $this->checker->check($question, ['line' => 3]);

        $this->assertGrade($result, true, ['line' => 3]);
    }

    public function test_find_bug_with_a_different_line_is_incorrect(): void
    {
        $question = $this->question(QuestionType::FindBug, ['line' => 3]);

        $result = $this->checker->check($question, ['line' => 2]);

        $this->assertGrade($result, false, ['line' => 3]);
    }

    /**
     * @param  array<string, mixed>  $answerKey
     * @param  array<string, mixed>  $answer
     * @param  array<string, mixed>  $correctAnswer
     */
    #[DataProvider('invalidPayloads')]
    public function test_invalid_payload_is_incorrect(
        QuestionType $type,
        array $answerKey,
        array $answer,
        array $correctAnswer,
    ): void {
        $question = $this->question($type, $answerKey);

        $result = $this->checker->check($question, $answer);

        $this->assertGrade($result, false, $correctAnswer);
    }

    public function test_missing_answer_key_is_incorrect(): void
    {
        $question = $this->question(QuestionType::MultipleChoice, ['index' => 1]);
        $question->answer_key = null;

        $result = $this->checker->check($question, ['index' => 1]);

        $this->assertGrade($result, false, ['index' => null]);
    }

    public function test_unknown_question_type_throws_invalid_argument_exception(): void
    {
        $question = new Question;
        $question->setRawAttributes([
            'type' => 'essay',
            'explanation' => self::EXPLANATION,
            'answer_key' => json_encode(['index' => 1]),
        ]);

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Tipe soal tidak dikenal.');

        $this->checker->check($question, ['index' => 1]);
    }

    /**
     * @return array<string, array{QuestionType, array<string, mixed>, array<string, mixed>, array<string, mixed>}>
     */
    public static function invalidPayloads(): array
    {
        $lines = ['age = 20', 'if age >= 18:', '    print("Adult")'];

        return [
            'missing multiple choice index' => [
                QuestionType::MultipleChoice,
                ['index' => 0],
                [],
                ['index' => 0],
            ],
            'multiple choice index has the wrong type' => [
                QuestionType::MultipleChoice,
                ['index' => 1],
                ['index' => 1.5],
                ['index' => 1],
            ],
            'arrange code is missing its lines' => [
                QuestionType::ArrangeCode,
                ['position' => $lines],
                [],
                ['position' => $lines],
            ],
            'arrange code lines are not a list' => [
                QuestionType::ArrangeCode,
                ['position' => $lines],
                ['position' => 'age = 20'],
                ['position' => $lines],
            ],
            'arrange code has a different number of lines' => [
                QuestionType::ArrangeCode,
                ['position' => $lines],
                ['position' => ['age = 20', 'if age >= 18:']],
                ['position' => $lines],
            ],
            'arrange code line is not text' => [
                QuestionType::ArrangeCode,
                ['position' => $lines],
                ['position' => ['age = 20', 'if age >= 18:', 3]],
                ['position' => $lines],
            ],
            'fill blank is missing its answers' => [
                QuestionType::FillBlank,
                ['answer' => [['range'], ['print']]],
                [],
                ['answer' => ['range', 'print']],
            ],
            'fill blank answers are not a list' => [
                QuestionType::FillBlank,
                ['answer' => [['print']]],
                ['answer' => 'print'],
                ['answer' => ['print']],
            ],
            'fill blank has a different number of blanks' => [
                QuestionType::FillBlank,
                ['answer' => [['range'], ['print']]],
                ['answer' => ['range']],
                ['answer' => ['range', 'print']],
            ],
            'fill blank value is not text' => [
                QuestionType::FillBlank,
                ['answer' => [['range'], ['print']]],
                ['answer' => ['range', 1]],
                ['answer' => ['range', 'print']],
            ],
            'find bug is missing its line' => [
                QuestionType::FindBug,
                ['line' => 3],
                [],
                ['line' => 3],
            ],
            'find bug line has the wrong type' => [
                QuestionType::FindBug,
                ['line' => 3],
                ['line' => 'tiga'],
                ['line' => 3],
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $answerKey
     */
    private function question(QuestionType $type, array $answerKey): Question
    {
        $factory = match ($type) {
            QuestionType::MultipleChoice => Question::factory()->multipleChoice(),
            QuestionType::ArrangeCode => Question::factory()->arrangeCode(),
            QuestionType::FillBlank => Question::factory()->fillBlank(),
            QuestionType::FindBug => Question::factory()->findBug(),
        };

        return $factory->make([
            'lesson_id' => null,
            'answer_key' => $answerKey,
            'explanation' => self::EXPLANATION,
        ]);
    }

    /**
     * @return list<string>
     */
    private function arrangedLines(): array
    {
        return ['age = 20', 'if age >= 18:', '    print("Adult")'];
    }

    /**
     * @param  array<string, mixed>  $correctAnswer
     */
    private function assertGrade(CheckResult $result, bool $isCorrect, array $correctAnswer): void
    {
        $this->assertSame($isCorrect, $result->isCorrect);
        $this->assertSame(self::EXPLANATION, $result->explanation);
        $this->assertSame($correctAnswer, $result->correctAnswer);
    }
}
