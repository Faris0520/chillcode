<?php

namespace Tests\Feature;

use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TieredTranslationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_unit_one_full_level_includes_translations_in_lesson_and_questions(): void
    {
        $this->withoutVite();

        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Full, 1);

        $this->actingAs($user)
            ->get(route('lessons.show', $lesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.translation_level', 'full')
                ->where('lesson.content_translation', 'Terjemahan materi penuh.'));

        $started = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson))
            ->assertOk();

        $this->assertSame('Apa fungsi print()?', $started->json('questions.0.question_translation'));

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $started->json('attempt_id')), [
                'question_id' => $started->json('questions.0.id'),
                'answer' => ['index' => 1],
            ])
            ->assertOk()
            ->assertJsonPath('explanation_translation', 'print() menampilkan output ke layar.');
    }

    public function test_unit_two_partial_level_includes_translations_for_on_demand_toggle(): void
    {
        $this->withoutVite();

        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 2);

        $this->actingAs($user)
            ->get(route('lessons.show', $lesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.translation_level', 'partial')
                ->where('lesson.content_translation', 'Terjemahan materi penuh.'));

        $started = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson), [
                'translation_open_count' => 2,
            ])
            ->assertOk();

        $this->assertSame('Apa fungsi print()?', $started->json('questions.0.question_translation'));
        $this->assertDatabaseHas('lesson_attempts', [
            'id' => $started->json('attempt_id'),
            'translation_open_count' => 2,
        ]);
    }

    public function test_unit_four_minimal_level_omits_full_translations_and_highlights_terms(): void
    {
        $this->withoutVite();

        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Minimal, 4);

        $this->actingAs($user)
            ->get(route('lessons.show', $lesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.translation_level', 'minimal')
                ->where('lesson.content_translation', null)
                ->where('lesson.content_html', function (string $html): bool {
                    return str_contains($html, '<mark data-term="print" data-meaning="menampilkan ke layar">print</mark>')
                        && str_contains($html, '<code>print(&quot;hi&quot;)</code>');
                }))
            ->assertDontSee('Terjemahan materi penuh.');

        $started = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson))
            ->assertOk();

        $questionPayload = $started->json('questions.0');
        $this->assertIsArray($questionPayload);
        $this->assertArrayNotHasKey('question_translation', $questionPayload);

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $started->json('attempt_id')), [
                'question_id' => $questionPayload['id'],
                'answer' => ['index' => 1],
            ])
            ->assertOk()
            ->assertJsonMissingPath('explanation_translation');
    }

    public function test_opening_translation_increments_attempt_translation_open_count_and_returns_204(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 1);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'translation_open_count' => 1,
            'started_at' => now(),
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.translation', $attempt))
            ->assertNoContent();

        $this->assertSame(2, $attempt->refresh()->translation_open_count);

        $this->actingAs($user)
            ->postJson(route('attempts.translation', $attempt))
            ->assertNoContent();

        $this->assertSame(3, $attempt->refresh()->translation_open_count);
    }

    public function test_guest_cannot_record_translation_view_and_gets_401(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 1);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'translation_open_count' => 0,
            'started_at' => now(),
        ]);

        $this->postJson(route('attempts.translation', $attempt))
            ->assertUnauthorized();

        $this->assertSame(0, $attempt->refresh()->translation_open_count);
    }

    public function test_another_user_cannot_record_translation_view_and_gets_403(): void
    {
        $owner = User::factory()->learner()->create();
        $intruder = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 1);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $owner->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'translation_open_count' => 0,
            'started_at' => now(),
        ]);

        $this->actingAs($intruder)
            ->postJson(route('attempts.translation', $attempt))
            ->assertForbidden();

        $this->assertSame(0, $attempt->refresh()->translation_open_count);
    }

    public function test_completed_attempt_rejects_translation_view_with_403(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 1);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'translation_open_count' => 0,
            'started_at' => now(),
            'completed_at' => now(),
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.translation', $attempt))
            ->assertForbidden();

        $this->assertSame(0, $attempt->refresh()->translation_open_count);
    }

    public function test_starting_attempt_with_negative_translation_open_count_returns_422(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = $this->createUnlockedLesson(TranslationLevel::Partial, 1);

        $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson), [
                'translation_open_count' => -1,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['translation_open_count']);

        $this->assertDatabaseCount('lesson_attempts', 0);
    }

    private function createUnlockedLesson(TranslationLevel $level, int $unitPosition): Lesson
    {
        $unit = Unit::factory()->create([
            'position' => $unitPosition,
            'translation_level' => $level,
        ]);

        $lesson = Lesson::factory()->for($unit)->create([
            'position' => 1,
            'title' => 'Printing a Message',
            'content' => 'Use `print("hi")` to print a message.',
            'content_translation' => 'Terjemahan materi penuh.',
        ]);

        $term = Term::factory()->create([
            'term' => 'print',
            'meaning' => 'menampilkan ke layar',
        ]);
        $lesson->terms()->attach($term);

        Question::factory()->for($lesson)->create([
            'position' => 1,
            'question' => 'What does print() do?',
            'question_translation' => 'Apa fungsi print()?',
            'options' => ['Reads input', 'Displays output'],
            'answer_key' => ['index' => 1],
            'explanation' => 'print() displays output on the screen.',
            'explanation_translation' => 'print() menampilkan output ke layar.',
        ]);

        return $lesson;
    }
}
