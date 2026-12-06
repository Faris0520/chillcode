<?php

namespace Tests\Feature;

use App\Enums\QuestionType;
use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Services\AnswerChecker;
use App\Services\TranslationService;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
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
            'units' => 4,
            'lessons' => 12,
            'questions' => 96,
            'terms' => 40,
            'lesson_term' => 44,
        ], $firstCounts);

        $this->assertSame($firstCounts, $secondCounts);
    }

    public function test_units_have_expected_translation_tiers_and_three_lessons_each(): void
    {
        $this->seed(ContentSeeder::class);

        $units = Unit::query()->with('lessons')->orderBy('position')->get();

        $this->assertCount(4, $units);

        $expectedTiers = [
            1 => TranslationLevel::Full,
            2 => TranslationLevel::Partial,
            3 => TranslationLevel::Partial,
            4 => TranslationLevel::Minimal,
        ];

        foreach ($units as $unit) {
            $this->assertSame(
                $expectedTiers[$unit->position],
                $unit->translation_level,
                "Unit #{$unit->position} has unexpected translation_level.",
            );
            $this->assertCount(
                3,
                $unit->lessons,
                "Unit #{$unit->position} must have 3 lessons.",
            );
        }
    }

    public function test_all_questions_have_valid_payloads_and_pass_answer_checker(): void
    {
        $this->seed(ContentSeeder::class);

        $checker = new AnswerChecker;
        $questions = Question::query()->with('lesson.unit')->get();

        $this->assertCount(96, $questions);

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

    public function test_every_lesson_has_eight_questions_covering_all_four_types(): void
    {
        $this->seed(ContentSeeder::class);

        $lessons = Lesson::query()->with('questions')->get();

        $this->assertCount(12, $lessons);

        $expectedTypes = [
            QuestionType::MultipleChoice->value,
            QuestionType::FillBlank->value,
            QuestionType::ArrangeCode->value,
            QuestionType::FindBug->value,
        ];

        foreach ($lessons as $lesson) {
            $questionCount = $lesson->questions->count();
            $this->assertGreaterThanOrEqual(7, $questionCount, "Lesson '{$lesson->title}' must have at least 7 questions.");
            $this->assertLessThanOrEqual(10, $questionCount, "Lesson '{$lesson->title}' must have at most 10 questions.");
            $this->assertSame(8, $questionCount, "Lesson '{$lesson->title}' must have 8 questions.");

            $countsByType = $lesson->questions
                ->countBy(fn (Question $question): string => $question->type->value)
                ->all();

            foreach ($expectedTypes as $type) {
                $this->assertArrayHasKey($type, $countsByType, "Lesson '{$lesson->title}' is missing question type '{$type}'.");
                $this->assertSame(2, $countsByType[$type], "Lesson '{$lesson->title}' must have 2 '{$type}' questions.");
            }
        }
    }

    public function test_translation_tiers_and_minimal_term_highlighting_are_valid(): void
    {
        $this->seed(ContentSeeder::class);

        $translationService = new TranslationService;
        $lessons = Lesson::query()->with(['unit', 'terms', 'questions'])->get();

        foreach ($lessons as $lesson) {
            $level = $lesson->unit?->translation_level;

            $this->assertNotEmpty(trim((string) $lesson->content), "Lesson '{$lesson->title}' missing content.");

            if (in_array($level, [TranslationLevel::Full, TranslationLevel::Partial], true)) {
                $this->assertNotEmpty(
                    trim((string) $lesson->content_translation),
                    "Lesson '{$lesson->title}' missing content_translation.",
                );
            }

            if ($level === TranslationLevel::Minimal) {
                $this->assertNull($lesson->content_translation, "Minimal lesson '{$lesson->title}' must not have full content_translation.");
                $this->assertStringNotContainsString('[[', $lesson->content, "Lesson '{$lesson->title}' must not contain raw [[term]] markers.");

                $highlighted = $translationService->highlightTerms(
                    Str::markdown($lesson->content, ['html_input' => 'strip', 'allow_unsafe_links' => false]),
                    $lesson->terms,
                );
                $this->assertStringContainsString(
                    '<mark data-term="',
                    $highlighted,
                    "Minimal lesson '{$lesson->title}' must highlight linked terms for popover.",
                );
            }

            foreach ($lesson->questions as $question) {
                $this->assertNotEmpty(trim((string) $question->explanation), "Question #{$question->id} missing explanation.");
                $this->assertStringNotContainsString('[[', $question->question, "Question #{$question->id} must not contain raw [[term]] markers.");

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

                if ($level === TranslationLevel::Minimal) {
                    $this->assertNull(
                        $question->question_translation,
                        "Minimal question #{$question->id} must not have full question_translation.",
                    );
                }
            }
        }
    }

    public function test_glossary_has_at_least_35_unique_terms_and_all_are_linked_to_lessons(): void
    {
        $this->seed(ContentSeeder::class);

        $lessons = Lesson::query()->with('terms')->get();
        $terms = Term::query()->with('lessons')->get();

        $this->assertCount(12, $lessons);
        $this->assertGreaterThanOrEqual(35, $terms->count());
        $this->assertCount(40, $terms);

        foreach ($lessons as $lesson) {
            $this->assertGreaterThanOrEqual(
                3,
                $lesson->terms->count(),
                "Lesson '{$lesson->title}' must have at least 3 linked terms.",
            );
        }

        foreach ($terms as $term) {
            $this->assertGreaterThanOrEqual(
                1,
                $term->lessons->count(),
                "Term '{$term->term}' must be linked to at least one lesson.",
            );
            $this->assertNotEmpty(trim((string) $term->meaning), "Term '{$term->term}' missing meaning.");
            $this->assertNotEmpty(trim((string) $term->definition), "Term '{$term->term}' missing definition.");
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
        $this->assertNotSame(
            $expectedOrder,
            $options,
            "ArrangeCode question #{$question->id} options must be scrambled.",
        );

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
