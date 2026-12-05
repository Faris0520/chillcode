<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HandleInertiaRequestsTest extends TestCase
{
    use RefreshDatabase;

    public function test_shared_auth_user_counts_only_unmastered_terms_due_for_review(): void
    {
        $this->travelTo('2026-11-09 12:00:00');

        $user = User::factory()->create();
        $dueTerm = Term::factory()->create();
        $futureTerm = Term::factory()->create();
        $masteredTerm = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $dueTerm->id,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-09',
        ]);
        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $futureTerm->id,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-10',
        ]);
        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $masteredTerm->id,
            'mastered' => true,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-08',
        ]);

        $this->withoutVite();

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.review_due', 1));
    }

    public function test_shared_streak_is_zero_after_a_missed_day_without_rewriting_the_stored_streak(): void
    {
        $this->travelTo(Carbon::parse('2026-03-04 08:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 4,
            'longest_streak' => 4,
            'last_streak_date' => '2026-03-01',
        ]);

        $this->withoutVite();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.current_streak', 0)
                ->where('streak.effective', 0));

        $this->assertSame(4, $user->fresh()->current_streak);
    }

    public function test_shared_review_due_uses_wib_calendar_day_across_midnight(): void
    {
        // 2026-11-08 17:30:00 UTC is already 2026-11-09 00:30:00 WIB.
        $this->travelTo(Carbon::parse('2026-11-08 17:30:00', 'UTC'));

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-09',
        ]);

        $this->withoutVite();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.review_due', 1)
                ->where('terms.due', 1));
    }
}
