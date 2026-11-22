<?php

namespace Tests\Feature;

use App\Enums\QuestionType;
use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Services\AnswerChecker;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ContentValidityTest extends TestCase
{
    use RefreshDatabase;

    public function test_content_seeder_is_idempotent_across_repeated_runs(): void
    {
        $this->seed(ContentSeeder::class);

        $firstCounts = [
            'units' => Unit::query()->count(),
            'lessons' => Lesson::query()->count(),
            'questions' => Question::query()->count(),
            'terms' => Term::query()->count(),
            'lesson_term' => DB::table('lesson_term')->count(),
        ];

        $this->seed(ContentSeeder::class);

        $secondCounts = [
            'units' => Unit::query()->count(),
            'lessons' => Lesson::query()->count(),
            'questions' => Question::query()->count(),
            'terms' => Term::query()->count(),
            'lesson_term' => DB::table('lesson_term')->count(),
        ];

        $this->assertSame([
            'units' => 2,
            'lessons' => 6,
            'questions' => 48,
            'terms' => 23,
            'lesson_term' => 23,
        ], $firstCounts);

        $this->assertSame($firstCounts, $secondCounts);
    }

    public function test_all_questions_have_valid_payloads_and_pass_answer_checker(): void
    {
        $this->seed(ContentSeeder::class);

        $checker = new AnswerChecker;
        $questions = Question::query()->with('lesson.unit')->get();

        $this->assertCount(48, $questions);

        foreach ($questions as $question) {
            $key = $question->answer_key;
            $this->assertIsArray($key, "Question #{$question->id} missing answer_key array.");

            match ($question->type) {
                QuestionType::MultipleChoice => $this->assertMultipleChoiceValid($checker, $question),
                QuestionType::FillBlank => $this->assertFillBlankValid($checker, $question),
                QuestionType::ArrangeCode => $this->assertArrangeCodeValid($checker, $question),
                QuestionType::FindBug => $this->assertFindBugValid($checker, $question),
            };
        }
    }

    public function test_every_lesson_contains_all_four_question_types(): void
    {
        $this->seed(ContentSeeder::class);

        $lessons = Lesson::query()->with('questions')->get();

        $this->assertCount(6, $lessons);

        $expectedTypes = [
            QuestionType::MultipleChoice->value,
            QuestionType::FillBlank->value,
            QuestionType::ArrangeCode->value,
            QuestionType::FindBug->value,
        ];

        foreach ($lessons as $lesson) {
            $this->assertCount(8, $lesson->questions, "Lesson '{$lesson->title}' must have 8 questions.");

            $presentTypes = $lesson->questions
                ->map(fn (Question $question): string => $question->type->value)
                ->unique()
                ->values()
                ->all();

            foreach ($expectedTypes as $type) {
                $this->assertContains($type, $presentTypes, "Lesson '{$lesson->title}' is missing question type '{$type}'.");
            }
        }
    }

    public function test_full_and_partial_units_have_non_empty_explanations_and_translations(): void
    {
        $this->seed(ContentSeeder::class);

        $questions = Question::query()->with('lesson.unit')->get();

        foreach ($questions as $question) {
            $level = $question->lesson?->unit?->translation_level;

            $this->assertNotEmpty(trim((string) $question->explanation), "Question #{$question->id} missing explanation.");

            if (in_array($level, [TranslationLevel::Full, TranslationLevel::Partial], true)) {
                $this->assertNotEmpty(
                    trim((string) $question->explanation_translation),
                    "Question #{$question->id} missing explanation_translation.",
                );
                $this->assertNotEmpty(
                    trim((string) $question->question_translation),
                    "Question #{$question->id} missing question_translation.",
                );
            }
        }
    }

    public function test_every_lesson_has_linked_technical_terms(): void
    {
        $this->seed(ContentSeeder::class);

        $lessons = Lesson::query()->with('terms')->get();

        $this->assertCount(6, $lessons);

        foreach ($lessons as $lesson) {
            $this->assertGreaterThanOrEqual(
                1,
                $lesson->terms->count(),
                "Lesson '{$lesson->title}' must have at least one linked term.",
            );
        }
    }

    private function assertMultipleChoiceValid(AnswerChecker $checker, Question $question): void
    {
        $options = $question->options;
        $index = $question->answer_key['index'] ?? null;

        $this->assertIsArray($options);
        $this->assertGreaterThanOrEqual(2, count($options));
        $this->assertIsInt($index);
        $this->assertArrayHasKey($index, $options);

        $this->assertTrue($checker->check($question, ['index' => $index])->isCorrect);
        $wrongIndex = ($index + 1) % count($options);
        $this->assertFalse($checker->check($question, ['index' => $wrongIndex])->isCorrect);
    }

    private function assertFillBlankValid(AnswerChecker $checker, Question $question): void
    {
        $expectedBlanks = substr_count($question->question, '___');
        $variantsPerBlank = $question->answer_key['answer'] ?? null;

        $this->assertGreaterThanOrEqual(1, $expectedBlanks);
        $this->assertIsArray($variantsPerBlank);
        $this->assertCount($expectedBlanks, $variantsPerBlank);

        $firstVariantPayload = array_map(
            fn (array $variants): string => (string) $variants[0],
            $variantsPerBlank,
        );
        $this->assertTrue($checker->check($question, ['answer' => $firstVariantPayload])->isCorrect);

        foreach ($variantsPerBlank as $blankIndex => $variants) {
            foreach ($variants as $variant) {
                $payload = $firstVariantPayload;
                $payload[$blankIndex] = $variant;
                $this->assertTrue(
                    $checker->check($question, ['answer' => $payload])->isCorrect,
                    "Variant '{$variant}' failed for fill_blank question #{$question->id}.",
                );
            }
        }

        $wrongPayload = array_fill(0, $expectedBlanks, '__definitely_wrong__');
        $this->assertFalse($checker->check($question, ['answer' => $wrongPayload])->isCorrect);
    }

    private function assertArrangeCodeValid(AnswerChecker $checker, Question $question): void
    {
        $options = $question->options;
        $expectedOrder = $question->answer_key['position'] ?? null;

        $this->assertIsArray($options);
        $this->assertIsArray($expectedOrder);
        $this->assertCount(count($expectedOrder), $options);

        $sortedOptions = $options;
        $sortedExpected = $expectedOrder;
        sort($sortedOptions);
        sort($sortedExpected);
        $this->assertSame($sortedExpected, $sortedOptions);

        $this->assertTrue($checker->check($question, ['position' => $expectedOrder])->isCorrect);
        $this->assertFalse($checker->check($question, ['position' => array_reverse($expectedOrder)])->isCorrect);
    }

    private function assertFindBugValid(AnswerChecker $checker, Question $question): void
    {
        $options = $question->options;
        $line = $question->answer_key['line'] ?? null;

        $this->assertIsArray($options);
        $this->assertGreaterThanOrEqual(2, count($options));
        $this->assertIsInt($line);
        $this->assertGreaterThanOrEqual(1, $line);
        $this->assertLessThanOrEqual(count($options), $line);

        $this->assertTrue($checker->check($question, ['line' => $line])->isCorrect);
        $wrongLine = $line === 1 ? 2 : 1;
        $this->assertFalse($checker->check($question, ['line' => $wrongLine])->isCorrect);
    }
}
