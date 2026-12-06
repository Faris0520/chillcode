<?php

namespace Tests\Feature;

use App\Enums\QuestionType;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use Database\Seeders\BadgeSeeder;
use Database\Seeders\ContentSeeder;
use Database\Seeders\UnitSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EndToEndLearningFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_full_learner_journey_from_registration_through_lesson_dictionary_review_and_dashboard(): void
    {
        $this->withoutVite();
        $this->travelTo(Carbon::parse('2026-12-01 10:00:00', 'Asia/Jakarta'));
        $this->seed([UnitSeeder::class, BadgeSeeder::class, ContentSeeder::class]);

        // 1. Register as a new learner.
        $this->post('/register', [
            'name' => 'Rani Pemula',
            'email' => 'rani@chillcode.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertRedirect(route('learn', absolute: false));

        $user = User::query()->where('email', 'rani@chillcode.test')->firstOrFail();
        $this->assertTrue($user->isLearner());

        // Role boundary: learner cannot enter /admin.
        $this->actingAs($user)
            ->get('/admin')
            ->assertForbidden();

        // 2. View learning map: lesson 1 unlocked, lesson 2 locked.
        $firstLesson = Lesson::query()
            ->whereHas('unit', fn ($query) => $query->where('position', 1))
            ->where('position', 1)
            ->with(['questions' => fn ($query) => $query->orderBy('position')->orderBy('id'), 'terms'])
            ->firstOrFail();

        $secondLesson = Lesson::query()
            ->whereHas('unit', fn ($query) => $query->where('position', 1))
            ->where('position', 2)
            ->with('terms')
            ->firstOrFail();

        $this->actingAs($user)
            ->get(route('learn'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Learn/Map')
                ->where('units.0.lessons.0.id', $firstLesson->id)
                ->where('units.0.lessons.0.status', 'unlocked')
                ->where('units.0.lessons.1.id', $secondLesson->id)
                ->where('units.0.lessons.1.status', 'locked')
                ->where('summary.daily.completed', 0));

        // Locked lesson cannot be opened directly via URL.
        $this->actingAs($user)
            ->get(route('lessons.show', $secondLesson))
            ->assertRedirect(route('learn'))
            ->assertSessionHas('error');

        // 3. Open lesson 1 and start attempt without leaking answer keys.
        $this->actingAs($user)
            ->get(route('lessons.show', $firstLesson))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.id', $firstLesson->id)
                ->where('question_count', 8)
                ->missing('lesson.answer_key')
                ->missing('questions'));

        $startResponse = $this->actingAs($user)
            ->postJson(route('lessons.start', $firstLesson), ['translation_open_count' => 1])
            ->assertOk();

        $attemptId = (int) $startResponse->json('attempt_id');
        $returnedQuestions = $startResponse->json('questions');
        $this->assertCount(8, $returnedQuestions);
        $this->assertArrayNotHasKey('answer_key', $returnedQuestions[0]);

        // Record a manual translation view.
        $this->actingAs($user)
            ->post(route('attempts.translation', $attemptId))
            ->assertNoContent();

        // 4. Answer all 8 questions (7 correct on first round, 1 wrong then retried).
        $questions = $firstLesson->questions;
        $wrongQuestion = $questions->first();
        $this->assertNotNull($wrongQuestion);

        foreach ($questions as $index => $question) {
            if ($index === 0) {
                $this->actingAs($user)
                    ->postJson(route('attempts.answer', $attemptId), [
                        'question_id' => $question->id,
                        'answer' => $this->wrongPayloadFor($question),
                    ])
                    ->assertOk()
                    ->assertJsonPath('is_correct', false)
                    ->assertJsonPath('retry', true);

                continue;
            }

            $this->actingAs($user)
                ->postJson(route('attempts.answer', $attemptId), [
                    'question_id' => $question->id,
                    'answer' => $this->correctPayloadFor($question),
                ])
                ->assertOk()
                ->assertJsonPath('is_correct', true)
                ->assertJsonPath('retry', false);
        }

        // Retry the missed question once; a third submission must be rejected.
        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attemptId), [
                'question_id' => $wrongQuestion->id,
                'answer' => $this->correctPayloadFor($wrongQuestion),
            ])
            ->assertOk()
            ->assertJsonPath('is_correct', true)
            ->assertJsonPath('retry', false);

        $this->actingAs($user)
            ->postJson(route('attempts.answer', $attemptId), [
                'question_id' => $wrongQuestion->id,
                'answer' => $this->correctPayloadFor($wrongQuestion),
            ])
            ->assertUnprocessable();

        // 5. Complete lesson 1: 7/8 = 87.5%, passed, +34 XP, streak 1, Hello World badge, lesson 2 unlocked.
        $this->actingAs($user)
            ->postJson(route('attempts.complete', $attemptId))
            ->assertOk()
            ->assertJsonPath('accuracy', 87.5)
            ->assertJsonPath('passed', true)
            ->assertJsonPath('xp', 34)
            ->assertJsonPath('level_up', null)
            ->assertJsonPath('current_streak', 1)
            ->assertJsonPath('daily_goal_reached', true)
            ->assertJsonPath('daily_lessons_passed', 1)
            ->assertJsonPath('daily_goal', 1)
            ->assertJsonPath('next_lesson.id', $secondLesson->id)
            ->assertJsonPath('new_badges.0.code', 'hello_world');

        $user->refresh();
        $this->assertSame(34, $user->xp);
        $this->assertSame(1, $user->level);
        $this->assertSame(1, $user->current_streak);

        // Lesson 2 is now unlocked.
        $this->actingAs($user)
            ->get(route('lessons.show', $secondLesson))
            ->assertOk();

        // 6. Dictionary: lesson 1 terms added automatically (due tomorrow); manual save works; lesson term cannot be deleted.
        $lessonTermCount = $firstLesson->terms->count();
        $this->assertGreaterThanOrEqual(1, $lessonTermCount);
        $this->assertSame($lessonTermCount, UserTerm::query()->where('user_id', $user->id)->count());

        $lessonTerm = $firstLesson->terms->firstOrFail();
        $this->actingAs($user)
            ->delete(route('dictionary.destroy', $lessonTerm))
            ->assertForbidden();

        $extraTerm = Term::query()
            ->whereNotIn('id', $firstLesson->terms->pluck('id'))
            ->firstOrFail();

        $this->actingAs($user)
            ->from(route('dictionary'))
            ->post(route('dictionary.store', $extraTerm))
            ->assertRedirect(route('dictionary'));

        $expectedTotalTerms = $lessonTermCount + 1;

        $this->actingAs($user)
            ->get(route('dictionary', ['tab' => 'mine']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dictionary/Index')
                ->has('terms.data', $expectedTotalTerms));

        // 7. Next day (WIB): all saved terms are due for Leitner review.
        $this->travelTo(Carbon::parse('2026-12-02 00:30:00', 'Asia/Jakarta'));

        $this->actingAs($user)
            ->get(route('review'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Review/Index')
                ->where('due_count', $expectedTotalTerms)
                ->where('auth.user.review_due', $expectedTotalTerms));

        $reviewStart = $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertOk()
            ->assertJsonCount($expectedTotalTerms, 'cards');

        $sessionId = (int) $reviewStart->json('session_id');
        $cards = $reviewStart->json('cards');

        foreach ($cards as $cardIndex => $card) {
            $remembered = $cardIndex > 0;

            $this->actingAs($user)
                ->postJson(route('review.answer', $sessionId), [
                    'user_term_id' => $card['user_term_id'],
                    'remembered' => $remembered,
                ])
                ->assertOk()
                ->assertJsonPath('box', $remembered ? 2 : 1);
        }

        $this->actingAs($user)
            ->postJson(route('review.complete', $sessionId))
            ->assertOk()
            ->assertJsonPath('total_terms', $expectedTotalTerms)
            ->assertJsonPath('correct_count', $expectedTotalTerms - 1)
            ->assertJsonPath('xp', 10)
            ->assertJsonPath('remaining_due', 0);

        $user->refresh();
        $this->assertSame(44, $user->xp);
        $this->assertSame(1, $user->level);

        // 8. Dashboard & Profile reflect complete progress accurately.
        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('progress.passed', 1)
                ->where('xp.total', 44)
                ->where('xp.level', 1)
                ->where('streak.effective', 1)
                ->where('terms.total', $expectedTotalTerms)
                ->where('terms.due', 0)
                ->where('badges.count', 1)
                ->has('history', 7));

        $this->actingAs($user)
            ->get(route('profile'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Profile/Edit')
                ->where('profile.name', 'Rani Pemula')
                ->where('stats.xp', 44)
                ->where('stats.lessons_passed', 1)
                ->where('stats.terms_in_dictionary', $expectedTotalTerms)
                ->has('badges', 8));
    }

    /**
     * @return array<string, mixed>
     */
    private function correctPayloadFor(Question $question): array
    {
        $key = $question->answer_key;

        return match ($question->type) {
            QuestionType::MultipleChoice => ['index' => (int) $key['index']],
            QuestionType::ArrangeCode => ['position' => $key['position']],
            QuestionType::FillBlank => [
                'answer' => array_map(
                    static fn (array $variants): string => (string) $variants[0],
                    $key['answer'],
                ),
            ],
            QuestionType::FindBug => ['line' => (int) $key['line']],
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function wrongPayloadFor(Question $question): array
    {
        $key = $question->answer_key;

        return match ($question->type) {
            QuestionType::MultipleChoice => [
                'index' => (((int) $key['index']) + 1) % max(1, count($question->options ?? [])),
            ],
            QuestionType::ArrangeCode => ['position' => array_reverse($key['position'])],
            QuestionType::FillBlank => [
                'answer' => array_fill(0, count($key['answer']), '__wrong_answer__'),
            ],
            QuestionType::FindBug => [
                'line' => ((int) $key['line']) === 1 ? 2 : 1,
            ],
        };
    }
}
