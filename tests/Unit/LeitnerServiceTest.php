<?php

namespace Tests\Unit;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use App\Services\LeitnerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeitnerServiceTest extends TestCase
{
    use RefreshDatabase;

    private LeitnerService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new LeitnerService;
    }

    public function test_due_returns_only_unmastered_due_terms_capped_at_max_per_session(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $terms = Term::factory()->count(14)->create();

        foreach ($terms->take(12) as $term) {
            UserTerm::query()->create([
                'user_id' => $user->id,
                'term_id' => $term->id,
                'box' => 1,
                'mastered' => false,
                'source' => TermSource::Manual,
                'next_review_at' => '2026-12-01',
            ]);
        }

        // Future term should not be due.
        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[12]->id,
            'box' => 2,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-05',
        ]);

        // Mastered term should not be due even with past date.
        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[13]->id,
            'box' => 5,
            'mastered' => true,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-20',
        ]);

        $this->assertSame(12, $this->service->dueCount($user));
        $this->assertCount(LeitnerService::MAX_PER_SESSION, $this->service->due($user));
    }

    public function test_review_promotes_remembered_term_and_marks_box_five_mastered(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $userTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-01',
        ]);

        $afterOne = $this->service->review($userTerm, true);
        $this->assertSame(2, $afterOne->box);
        $this->assertFalse($afterOne->mastered);
        $this->assertSame('2026-12-03', $afterOne->next_review_at->toDateString());

        $userTerm->update(['box' => 4]);
        $atBoxFive = $this->service->review($userTerm->refresh(), true);
        $this->assertSame(5, $atBoxFive->box);
        $this->assertFalse($atBoxFive->mastered);
        $this->assertSame('2026-12-15', $atBoxFive->next_review_at->toDateString());

        $mastered = $this->service->review($atBoxFive->refresh(), true);
        $this->assertSame(5, $mastered->box);
        $this->assertTrue($mastered->mastered);
        $this->assertSame('2026-12-15', $mastered->next_review_at->toDateString());
    }

    public function test_review_resets_forgotten_term_to_box_one(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $userTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 4,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-01',
        ]);

        $reset = $this->service->review($userTerm, false);

        $this->assertSame(1, $reset->box);
        $this->assertFalse($reset->mastered);
        $this->assertSame('2026-12-02', $reset->next_review_at->toDateString());
    }
}
