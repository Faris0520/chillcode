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

    public function test_new_term_is_due_on_the_next_jakarta_day(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $added = $this->service->add($user, $term);

        $this->assertSame(1, $added->box);
        $this->assertFalse($added->mastered);
        $this->assertSame('2026-12-02', $added->next_review_at->toDateString());
        $this->assertSame(0, $this->service->dueCount($user));

        $this->travelTo('2026-12-02 00:30:00+07:00');

        $this->assertSame(1, $this->service->dueCount($user));
    }

    public function test_adding_a_saved_term_again_keeps_its_schedule(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-20',
        ]);

        $again = $this->service->add($user, $term, TermSource::Manual->value);

        $this->assertSame(3, $again->box);
        $this->assertSame(TermSource::Lesson, $again->source);
        $this->assertSame('2026-12-20', $again->next_review_at->toDateString());
        $this->assertSame(1, UserTerm::query()->count());
    }

    public function test_due_terms_come_oldest_date_first_then_lowest_box(): void
    {
        $this->travelTo('2026-12-01 10:00:00+07:00');

        $user = User::factory()->learner()->create();
        $terms = Term::factory()->count(3)->create();

        $later = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[0]->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-30',
        ]);
        $olderHighBox = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[1]->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-20',
        ]);
        $olderLowBox = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[2]->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-20',
        ]);

        $this->assertSame(
            [$olderLowBox->id, $olderHighBox->id, $later->id],
            $this->service->due($user)->pluck('id')->all(),
        );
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

        $afterOne = $this->service->recordAnswer($userTerm, true);
        $this->assertSame(2, $afterOne->box);
        $this->assertFalse($afterOne->mastered);
        $this->assertSame('2026-12-03', $afterOne->next_review_at->toDateString());
        $this->assertSame(
            '2026-12-01 10:00:00',
            $afterOne->last_reviewed_at?->timezone('Asia/Jakarta')->toDateTimeString(),
        );

        $userTerm->update(['box' => 4]);
        $atBoxFive = $this->service->recordAnswer($userTerm->refresh(), true);
        $this->assertSame(5, $atBoxFive->box);
        $this->assertFalse($atBoxFive->mastered);
        $this->assertSame('2026-12-15', $atBoxFive->next_review_at->toDateString());

        $mastered = $this->service->recordAnswer($atBoxFive->refresh(), true);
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

        $reset = $this->service->recordAnswer($userTerm, false);

        $this->assertSame(1, $reset->box);
        $this->assertFalse($reset->mastered);
        $this->assertSame('2026-12-02', $reset->next_review_at->toDateString());
    }

    public function test_wrong_answer_at_jakarta_2330_is_due_at_0030_the_next_day(): void
    {
        $this->travelTo('2026-11-15 23:30:00+07:00');

        $user = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $userTerm = UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'box' => 4,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-15',
        ]);

        $reset = $this->service->recordAnswer($userTerm, false);

        $this->assertSame(1, $reset->box);
        $this->assertFalse($reset->mastered);
        $this->assertSame('2026-11-16', $reset->next_review_at->toDateString());
        $this->assertSame(0, $this->service->dueCount($user));

        $this->travelTo('2026-11-16 00:30:00+07:00');

        $this->assertSame(1, $this->service->dueCount($user));
    }
}
