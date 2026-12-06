<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\ReviewSession;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use Database\Seeders\BadgeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get(route('review'))->assertRedirect(route('login', absolute: false));
    }

    public function test_admins_are_redirected_to_admin_panel(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('review'))
            ->assertRedirect('/admin');
    }

    public function test_index_renders_empty_state_props_with_next_review_date(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 2,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-04',
        ]);

        $this->actingAs($user)
            ->get(route('review'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Review/Index')
                ->where('due_count', 0)
                ->where('next_review', '2026-12-04')
                ->where('summary.total', 1));
    }

    public function test_full_review_session_flow_updates_boxes_awards_xp_and_evaluates_badges(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');
        $this->seed(BadgeSeeder::class);

        $user = User::factory()->learner()->create([
            'xp' => 498,
            'level' => 5,
        ]);

        $terms = Term::factory()->count(2)->create();

        $firstTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[0]->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-01',
        ]);

        $secondTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[1]->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $startResponse = $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertOk()
            ->assertJsonStructure([
                'session_id',
                'cards' => [
                    '*' => ['user_term_id', 'term', 'meaning', 'definition', 'example', 'box'],
                ],
            ])
            ->assertJsonCount(2, 'cards');

        $sessionId = $startResponse->json('session_id');

        $this->actingAs($user)
            ->postJson(route('review.answer', $sessionId), [
                'user_term_id' => $firstTerm->id,
                'remembered' => true,
            ])
            ->assertOk()
            ->assertJson([
                'user_term_id' => $firstTerm->id,
                'remembered' => true,
                'previous_box' => 1,
                'box' => 2,
                'mastered' => false,
                'next_review_at' => '2026-12-03',
            ]);

        $this->actingAs($user)
            ->postJson(route('review.answer', $sessionId), [
                'user_term_id' => $secondTerm->id,
                'remembered' => false,
            ])
            ->assertOk()
            ->assertJson([
                'user_term_id' => $secondTerm->id,
                'remembered' => false,
                'previous_box' => 3,
                'box' => 1,
                'mastered' => false,
                'next_review_at' => '2026-12-02',
            ]);

        $this->actingAs($user)
            ->postJson(route('review.complete', $sessionId))
            ->assertOk()
            ->assertJson([
                'total_terms' => 2,
                'correct_count' => 1,
                'accuracy' => 50,
                'xp' => 10,
                'level_up' => 6,
                'remaining_due' => 0,
            ])
            ->assertJsonPath('new_badges.0.code', 'xp_500');

        $this->assertSame(508, $user->refresh()->xp);
        $this->assertSame(6, $user->level);

        // Calling complete twice must not double-award XP.
        $this->actingAs($user)
            ->postJson(route('review.complete', $sessionId))
            ->assertOk()
            ->assertJson(['xp' => 10, 'new_badges' => []]);

        $this->assertSame(508, $user->refresh()->xp);
    }

    public function test_start_returns_422_when_no_terms_are_due(): void
    {
        $user = User::factory()->learner()->create();

        $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertStatus(422);
    }

    public function test_policy_blocks_other_users_and_completed_session_answers(): void
    {
        $owner = User::factory()->learner()->create();
        $intruder = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $ownerTerm = UserTerm::query()->create([
            'user_id' => $owner->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => now('Asia/Jakarta')->toDateString(),
        ]);

        $session = ReviewSession::query()->create([
            'user_id' => $owner->id,
            'total_terms' => 1,
            'correct_count' => 0,
            'xp_earned' => 0,
            'started_at' => now(),
        ]);

        $this->actingAs($intruder)
            ->postJson(route('review.answer', $session), [
                'user_term_id' => $ownerTerm->id,
                'remembered' => true,
            ])
            ->assertForbidden();

        $this->actingAs($intruder)
            ->postJson(route('review.complete', $session))
            ->assertForbidden();

        $session->update(['completed_at' => now()]);

        $this->actingAs($owner)
            ->postJson(route('review.answer', $session), [
                'user_term_id' => $ownerTerm->id,
                'remembered' => true,
            ])
            ->assertForbidden();
    }

    public function test_duplicate_answer_for_same_card_in_session_returns_422(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $userTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $sessionId = $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertOk()
            ->json('session_id');

        $this->actingAs($user)
            ->postJson(route('review.answer', $sessionId), [
                'user_term_id' => $userTerm->id,
                'remembered' => true,
            ])
            ->assertOk()
            ->assertJsonPath('box', 2);

        $this->actingAs($user)
            ->postJson(route('review.answer', $sessionId), [
                'user_term_id' => $userTerm->id,
                'remembered' => true,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('user_term_id');

        $this->assertSame(2, $userTerm->refresh()->box);
        $this->assertSame(1, ReviewSession::query()->findOrFail($sessionId)->correct_count);
    }

    public function test_answer_for_card_outside_session_returns_422(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $dueTerm = Term::factory()->create();
        $futureTerm = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $dueTerm->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $futureUserTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $futureTerm->id,
            'box' => 2,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-10',
        ]);

        $sessionId = $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertOk()
            ->json('session_id');

        $this->actingAs($user)
            ->postJson(route('review.answer', $sessionId), [
                'user_term_id' => $futureUserTerm->id,
                'remembered' => true,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('user_term_id');

        $this->assertSame(2, $futureUserTerm->refresh()->box);
        $this->assertSame('2026-12-10', $futureUserTerm->next_review_at->toDateString());
    }

    public function test_completing_session_before_answering_all_cards_returns_422(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create(['xp' => 0, 'level' => 1]);
        $term = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $sessionId = $this->actingAs($user)
            ->postJson(route('review.start'))
            ->assertOk()
            ->json('session_id');

        $this->actingAs($user)
            ->postJson(route('review.complete', $sessionId))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('session');

        $session = ReviewSession::query()->findOrFail($sessionId);
        $this->assertNull($session->completed_at);
        $this->assertSame(0, $session->xp_earned);
        $this->assertSame(0, $user->refresh()->xp);
    }
}
