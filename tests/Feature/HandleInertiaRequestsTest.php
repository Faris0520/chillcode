<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
