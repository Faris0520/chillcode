<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Enums\TranslationLevel;
use App\Models\AnswerAttempt;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserTerm;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LessonPlayerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guest_start_returns_401(): void
    {
        $lesson = Lesson::factory()->create();

        $this->postJson(route('lessons.start', $lesson))
            ->assertUnauthorized();
    }

    public function test_admin_is_redirected_when_opening_a_lesson(): void
    {
        $lesson = Lesson::factory()->create();
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('lessons.show', $lesson))
            ->assertRedirect('/admin');
    }

    public function test_locked_lesson_redirects_to_the_learning_map(): void
    {
        $user = User::factory()->learner()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        Lesson::factory()->for($unit)->create(['position' => 1]);
        $locked = Lesson::factory()->for($unit)->create(['position' => 2]);

        $this->actingAs($user)
            ->get(route('lessons.show', $locked))
            ->assertRedirect(route('learn'))
            ->assertSessionHas('error', 'Materi ini masih terkunci. Selesaikan materi sebelumnya terlebih dahulu.');
    }

    public function test_open_lesson_renders_material_without_answer_keys(): void
    {
        $this->withoutVite();

        ['user' => $user, 'lesson' => $lesson] = $this->openLesson(TranslationLevel::Full, [
            'content' => "Teks **tebal**\n\n<script>alert('xss')</script>",
            'content_translation' => 'Teks tebal.',
            'code_example' => "print('Hello')\n",
        ]);
        $term = Term::factory()->create([
            'term' => 'print',
            'meaning' => 'cetak',
        ]);
        $lesson->terms()->attach($term);
        $this->multipleChoice($lesson, 1);

        $this->actingAs($user)
            ->get(route('lessons.show', $lesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.id', $lesson->id)
                ->where('lesson.title', 'Hello, print()')
                ->where('lesson.code_example', "print('Hello')\n")
                ->where('lesson.translation_level', 'full')
                ->where('lesson.content_translation', 'Teks tebal.')
                ->where('lesson.content_html', function (string $html): bool {
                    return str_contains($html, '<strong>tebal</strong>')
                        && ! str_contains($html, '<script');
                })
                ->where('question_count', 1)
                ->has('terms', 1)
                ->where('terms.0.id', $term->id)
                ->where('terms.0.term', 'print')
                ->where('terms.0.meaning', 'cetak')
                ->missing('terms.0.definition')
                ->missing('lesson.questions')
                ->missing('lesson.answer_key')
                ->missing('questions'))
            ->assertDontSee('EXPLANATION_SENTINEL_91')
            ->assertDontSee('SENTINEL_OPTION_B');
    }

    public function test_minimal_translation_level_omits_translations(): void
    {
        $this->withoutVite();

        ['user' => $user, 'lesson' => $lesson] = $this->openLesson(TranslationLevel::Minimal, [
            'content_translation' => 'Jangan tampilkan terjemahan ini.',
        ]);
        $question = $this->multipleChoice($lesson, 1);

        $this->actingAs($user)
            ->get(route('lessons.show', $lesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('lesson.translation_level', 'minimal')
                ->where('lesson.content_translation', null))
            ->assertDontSee('Jangan tampilkan terjemahan ini.');

        $started = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson))
            ->assertOk();

        $payload = $started->json('questions.0');
        $this->assertIsArray($payload);
        $this->assertSame($question->id, $payload['id']);
        $this->assertArrayNotHasKey('question_translation', $payload);
        $this->assertArrayNotHasKey('answer_key', $payload);

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $started->json('attempt_id')), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
            ])
            ->assertOk()
            ->assertJsonPath('explanation', 'EXPLANATION_SENTINEL_91')
            ->assertJsonMissingPath('explanation_translation');
    }

    public function test_start_creates_an_attempt_and_hides_answer_keys(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        ['user' => $user, 'lesson' => $lesson] = $this->openLesson();
        $later = $this->multipleChoice($lesson, 2);
        $first = $this->multipleChoice($lesson, 1);

        $response = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson))
            ->assertOk();

        $attemptId = $response->json('attempt_id');
        $this->assertIsInt($attemptId);

        $questions = $response->json('questions');
        $this->assertIsArray($questions);
        $this->assertSame($first->id, $questions[0]['id']);
        $this->assertSame('multiple_choice', $questions[0]['type']);
        $this->assertSame('TERJEMAHAN_SOAL_91', $questions[0]['question_translation']);
        $this->assertSame(['SENTINEL_OPTION_A', 'SENTINEL_OPTION_B'], $questions[0]['options']);
        $this->assertSame(1, $questions[0]['position']);
        $this->assertSame($later->id, $questions[1]['id']);
        $this->assertArrayNotHasKey('answer_key', $questions[0]);
        $this->assertArrayNotHasKey('explanation', $questions[0]);
        $response->assertDontSee('EXPLANATION_SENTINEL_91');

        $attempt = LessonAttempt::query()->findOrFail($attemptId);
        $this->assertSame($user->id, $attempt->user_id);
        $this->assertSame($lesson->id, $attempt->lesson_id);
        $this->assertSame(1, $attempt->attempt_number);
        $this->assertSame(2, $attempt->total_questions);
        $this->assertNull($attempt->completed_at);
        $this->assertSame('2026-11-15 10:00:00', $attempt->started_at->format('Y-m-d H:i:s'));
    }

    public function test_a_second_start_increments_the_attempt_number(): void
    {
        ['user' => $user, 'lesson' => $lesson] = $this->openLesson();

        $this->actingAs($user)->postJson(route('lessons.start', $lesson))->assertOk();
        $this->actingAs($user)->postJson(route('lessons.start', $lesson))->assertOk();

        $numbers = LessonAttempt::query()->orderBy('attempt_number')->pluck('attempt_number')->all();
        $this->assertSame([1, 2], $numbers);
        $this->assertSame(2, LessonAttempt::query()->whereNull('completed_at')->count());
    }

    public function test_arrange_code_answer_keeps_leading_indentation(): void
    {
        ['user' => $user, 'lesson' => $lesson] = $this->openLesson();
        $question = Question::factory()->for($lesson)->arrangeCode()->create(['position' => 1]);

        $started = $this->actingAs($user)
            ->postJson(route('lessons.start', $lesson))
            ->assertOk();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $started->json('attempt_id')), [
                'question_id' => $question->id,
                'answer' => [
                    'position' => ['age = 20', 'if age >= 18:', '    print("Adult")'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('is_correct', true)
            ->assertJsonPath('retry', false);

        $stored = AnswerAttempt::query()->where('question_id', $question->id)->firstOrFail();
        $this->assertSame(['age = 20', 'if age >= 18:', '    print("Adult")'], $stored->answer['position']);
    }

    public function test_correct_answer_returns_the_explanation_without_scheduling_a_retry(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
                'is_correct' => false,
                'is_retry' => true,
            ])
            ->assertOk()
            ->assertJsonPath('is_correct', true)
            ->assertJsonPath('retry', false)
            ->assertJsonPath('explanation', 'EXPLANATION_SENTINEL_91')
            ->assertJsonPath('explanation_translation', 'TERJEMAHAN_SENTINEL_91')
            ->assertJsonPath('correct_answer.index', 1);

        $stored = AnswerAttempt::query()->where('question_id', $question->id)->firstOrFail();
        $this->assertTrue($stored->is_correct);
        $this->assertFalse($stored->is_retry);
        $this->assertSame(['index' => 1], $stored->answer);
    }

    public function test_retries_a_wrong_answer_once_and_rejects_the_third_with_422(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 0],
            ])
            ->assertOk()
            ->assertJsonPath('is_correct', false)
            ->assertJsonPath('retry', true);

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
            ])
            ->assertOk()
            ->assertJsonPath('is_correct', true)
            ->assertJsonPath('retry', false);

        $rows = AnswerAttempt::query()->orderBy('id')->get();
        $this->assertCount(2, $rows);
        $this->assertFalse($rows[0]->is_retry);
        $this->assertFalse($rows[0]->is_correct);
        $this->assertTrue($rows[1]->is_retry);
        $this->assertTrue($rows[1]->is_correct);

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
            ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Soal ini sudah dijawab dua kali.');

        $this->assertDatabaseCount('answer_attempts', 2);
    }

    public function test_retrying_a_correct_answer_returns_422(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();

        $this->actingAs($user)->postJson(route('attempts.answer', $attempt), [
            'question_id' => $question->id,
            'answer' => ['index' => 1],
        ])->assertOk()->assertJsonPath('is_correct', true);

        $this->postJson(route('attempts.answer', $attempt), [
            'question_id' => $question->id,
            'answer' => ['index' => 0],
        ])->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Soal yang sudah dijawab benar tidak dapat diulang.');

        $this->assertDatabaseCount('answer_attempts', 1);
        $this->assertDatabaseHas('answer_attempts', [
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'is_correct' => true,
            'is_retry' => false,
        ]);
    }

    public function test_retry_is_rejected_until_all_first_round_questions_are_answered(): void
    {
        ['user' => $user, 'lesson' => $lesson, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();
        $secondQuestion = $this->multipleChoice($lesson, 2);
        $attempt->update(['total_questions' => 2]);

        $this->actingAs($user)->postJson(route('attempts.answer', $attempt), [
            'question_id' => $question->id,
            'answer' => ['index' => 0],
        ])->assertOk()->assertJsonPath('retry', true);

        $this->postJson(route('attempts.answer', $attempt), [
            'question_id' => $question->id,
            'answer' => ['index' => 1],
        ])->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Selesaikan semua soal putaran pertama sebelum mengulang.');

        $this->assertDatabaseCount('answer_attempts', 1);
        $this->assertDatabaseMissing('answer_attempts', [
            'lesson_attempt_id' => $attempt->id,
            'is_retry' => true,
        ]);

        $this->postJson(route('attempts.answer', $attempt), [
            'question_id' => $secondQuestion->id,
            'answer' => ['index' => 1],
        ])->assertOk();

        $this->postJson(route('attempts.answer', $attempt), [
            'question_id' => $question->id,
            'answer' => ['index' => 1],
        ])->assertOk()->assertJsonPath('is_correct', true)->assertJsonPath('retry', false);

        $this->assertDatabaseCount('answer_attempts', 3);
        $this->assertDatabaseHas('answer_attempts', [
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'is_correct' => true,
            'is_retry' => true,
        ]);
    }

    public function test_answering_another_users_attempt_returns_403(): void
    {
        ['attempt' => $attempt, 'question' => $question] = $this->openAttempt();
        $intruder = User::factory()->learner()->create();

        $this->actingAs($intruder)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('answer_attempts', 0);
    }

    public function test_answering_a_completed_attempt_returns_403(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();
        $attempt->forceFill(['completed_at' => now()])->save();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => ['index' => 1],
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('answer_attempts', 0);
    }

    public function test_answer_without_a_payload_returns_422(): void
    {
        ['user' => $user, 'attempt' => $attempt] = $this->openAttempt();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [])
            ->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Pilih soal yang ingin dijawab.')
            ->assertJsonPath('errors.answer.0', 'Jawaban wajib diisi.');
    }

    public function test_answer_rejects_a_non_array_answer_with_422(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $question->id,
                'answer' => 'print',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.answer.0', 'Jawaban harus berupa data soal.');

        $this->assertDatabaseCount('answer_attempts', 0);
    }

    public function test_missing_question_returns_422(): void
    {
        ['user' => $user, 'attempt' => $attempt] = $this->openAttempt();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => 999999,
                'answer' => ['index' => 1],
            ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Soal tidak ditemukan.');
    }

    public function test_answer_for_a_question_outside_the_lesson_returns_422(): void
    {
        ['user' => $user, 'attempt' => $attempt] = $this->openAttempt();
        $other = Question::factory()->create();

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attempt), [
                'question_id' => $other->id,
                'answer' => ['index' => 1],
            ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.question_id.0', 'Soal ini bukan bagian dari materi yang sedang dikerjakan.');

        $this->assertDatabaseCount('answer_attempts', 0);
    }

    public function test_complete_returns_summary_and_ignores_retry_answers(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        ['user' => $user, 'lesson' => $lesson, 'nextLesson' => $nextLesson] = $this->openLesson();
        $first = $this->multipleChoice($lesson, 1);
        $second = $this->multipleChoice($lesson, 2);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 2,
            'started_at' => now(),
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $first->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $second->id,
            'answer' => ['index' => 0],
            'is_correct' => false,
            'is_retry' => false,
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $second->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => true,
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.complete', $attempt))
            ->assertOk()
            ->assertJsonPath('accuracy', 50)
            ->assertJsonPath('passed', false)
            ->assertJsonPath('xp', 0)
            ->assertJsonPath('level_up', null)
            ->assertJsonPath('new_badges', [])
            ->assertJsonPath('next_lesson', [
                'id' => $nextLesson->id,
                'title' => 'Comments',
            ]);

        $attempt->refresh();
        $this->assertSame(1, $attempt->correct_count);
        $this->assertSame(50.0, (float) $attempt->accuracy);
        $this->assertFalse($attempt->passed);
        $this->assertSame(0, $attempt->xp_earned);
        $this->assertSame('2026-11-15 10:00:00', $attempt->completed_at?->format('Y-m-d H:i:s'));
        $this->assertSame(0, $user->refresh()->xp);
        $this->assertDatabaseCount('daily_activities', 0);
    }

    public function test_complete_marks_passing_attempt_unlocks_next_lesson_and_adds_terms(): void
    {
        $this->withoutVite();
        $this->travelTo('2026-11-15 10:00:00+07:00');

        ['user' => $user, 'lesson' => $lesson, 'nextLesson' => $nextLesson] = $this->openLesson();
        $term = Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        $lesson->terms()->attach($term);

        $first = $this->multipleChoice($lesson, 1);
        $second = $this->multipleChoice($lesson, 2);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 2,
            'started_at' => now(),
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $first->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $second->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.complete', $attempt))
            ->assertOk()
            ->assertJsonPath('accuracy', 100)
            ->assertJsonPath('passed', true)
            ->assertJsonPath('xp', 34)
            ->assertJsonPath('level_up', null)
            ->assertJsonPath('new_badges', [])
            ->assertJsonPath('next_lesson', [
                'id' => $nextLesson->id,
                'title' => 'Comments',
            ]);

        $this->assertSame(34, $user->refresh()->xp);
        $this->assertSame(1, $user->level);

        $userTerm = UserTerm::query()
            ->where('user_id', $user->id)
            ->where('term_id', $term->id)
            ->firstOrFail();
        $this->assertSame(1, $userTerm->box);
        $this->assertFalse($userTerm->mastered);
        $this->assertSame(TermSource::Lesson, $userTerm->source);
        $this->assertSame('2026-11-16', $userTerm->next_review_at->toDateString());

        $this->actingAs($user)
            ->get(route('lessons.show', $nextLesson))
            ->assertOk();
    }

    public function test_completing_another_users_attempt_returns_403(): void
    {
        ['attempt' => $attempt] = $this->openAttempt();
        $intruder = User::factory()->learner()->create();

        $this->actingAs($intruder)
            ->postJson(route('attempts.complete', $attempt))
            ->assertForbidden();

        $this->assertNull($attempt->refresh()->completed_at);
    }

    public function test_completing_an_attempt_again_returns_the_original_result(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $first = $this->actingAs($user)->postJson(route('attempts.complete', $attempt))->assertOk();
        Lesson::query()->whereKey($first->json('next_lesson.id'))->update(['title' => 'Updated title']);

        $second = $this->actingAs($user)
            ->postJson(route('attempts.complete', $attempt))
            ->assertOk();

        $this->assertSame($first->json(), $second->json());
    }

    public function test_complete_rejects_unanswered_questions(): void
    {
        ['user' => $user, 'attempt' => $attempt] = $this->openAttempt();

        $this->actingAs($user)->postJson(route('attempts.complete', $attempt))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('attempt');

        $this->assertNull($attempt->refresh()->completed_at);
    }

    public function test_complete_rejects_unanswered_retries(): void
    {
        ['user' => $user, 'attempt' => $attempt, 'question' => $question] = $this->openAttempt();
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'answer' => ['index' => 0],
            'is_correct' => false,
            'is_retry' => false,
        ]);

        $this->actingAs($user)->postJson(route('attempts.complete', $attempt))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('attempt');

        $this->assertNull($attempt->refresh()->completed_at);
    }

    public function test_complete_returns_accurate_daily_goal_progress_and_updated_streak(): void
    {
        $this->travelTo('2026-11-15 10:00:00+07:00');

        ['user' => $user, 'lesson' => $lesson, 'nextLesson' => $nextLesson] = $this->openLesson();
        $user->update(['daily_goal' => 2]);

        $q1 = $this->multipleChoice($lesson, 1);
        $attempt1 = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'started_at' => now(),
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt1->id,
            'question_id' => $q1->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.complete', $attempt1))
            ->assertOk()
            ->assertJsonPath('passed', true)
            ->assertJsonPath('daily_goal_reached', false)
            ->assertJsonPath('daily_lessons_passed', 1)
            ->assertJsonPath('daily_goal', 2)
            ->assertJsonPath('current_streak', 0);

        $q2 = $this->multipleChoice($nextLesson, 1);
        $attempt2 = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $nextLesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'started_at' => now(),
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt2->id,
            'question_id' => $q2->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $this->actingAs($user)
            ->postJson(route('attempts.complete', $attempt2))
            ->assertOk()
            ->assertJsonPath('passed', true)
            ->assertJsonPath('daily_goal_reached', true)
            ->assertJsonPath('daily_lessons_passed', 2)
            ->assertJsonPath('daily_goal', 2)
            ->assertJsonPath('current_streak', 1);
    }

    /**
     * @param  array<string, mixed>  $lessonAttributes
     * @return array{user: User, lesson: Lesson, nextLesson: Lesson}
     */
    private function openLesson(TranslationLevel $level = TranslationLevel::Full, array $lessonAttributes = []): array
    {
        $user = User::factory()->learner()->create();
        $unit = Unit::factory()->create([
            'position' => 1,
            'translation_level' => $level,
        ]);
        $lesson = Lesson::factory()->for($unit)->create(array_merge([
            'position' => 1,
            'title' => 'Hello, print()',
        ], $lessonAttributes));
        $nextLesson = Lesson::factory()->for($unit)->create([
            'position' => 2,
            'title' => 'Comments',
        ]);

        return [
            'user' => $user,
            'lesson' => $lesson,
            'nextLesson' => $nextLesson,
        ];
    }

    /**
     * @return array{user: User, lesson: Lesson, attempt: LessonAttempt, question: Question}
     */
    private function openAttempt(): array
    {
        ['user' => $user, 'lesson' => $lesson] = $this->openLesson();
        $question = $this->multipleChoice($lesson, 1);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'started_at' => now(),
        ]);

        return [
            'user' => $user,
            'lesson' => $lesson,
            'attempt' => $attempt,
            'question' => $question,
        ];
    }

    private function multipleChoice(Lesson $lesson, int $position): Question
    {
        return Question::factory()->for($lesson)->create([
            'position' => $position,
            'question_translation' => 'TERJEMAHAN_SOAL_91',
            'options' => ['SENTINEL_OPTION_A', 'SENTINEL_OPTION_B'],
            'answer_key' => ['index' => 1],
            'explanation' => 'EXPLANATION_SENTINEL_91',
            'explanation_translation' => 'TERJEMAHAN_SENTINEL_91',
        ]);
    }
}
