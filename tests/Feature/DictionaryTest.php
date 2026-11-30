<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\AnswerAttempt;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserTerm;
use App\Services\LessonCompletionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DictionaryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
        $this->withoutVite();
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('dictionary'))
            ->assertRedirect(route('login', absolute: false));
    }

    public function test_admin_is_redirected_to_admin_panel(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('dictionary'))
            ->assertRedirect('/admin');
    }

    public function test_dictionary_lists_terms_alphabetically_with_lesson_titles(): void
    {
        $learner = User::factory()->learner()->create();
        $other = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create(['title' => 'Your First Program', 'position' => 1]);

        $print = Term::factory()->create([
            'term' => 'print',
            'slug' => 'print',
            'meaning' => 'cetak',
            'example' => 'print("Hello")',
        ]);
        $string = Term::factory()->create([
            'term' => 'string',
            'slug' => 'string',
            'meaning' => 'teks',
            'example' => 'A piece of text.',
        ]);
        $print->lessons()->attach($lesson);
        $string->lessons()->attach($lesson);

        UserTerm::query()->create([
            'user_id' => $other->id,
            'term_id' => $print->id,
            'box' => 4,
            'mastered' => true,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);
        UserTerm::query()->create([
            'user_id' => $learner->id,
            'term_id' => $string->id,
            'box' => 2,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $this->actingAs($learner)
            ->get(route('dictionary'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dictionary/Index')
                ->where('filters.search', '')
                ->where('filters.tab', 'all')
                ->has('terms.data', 2)
                ->where('terms.data.0.term', 'print')
                ->where('terms.data.0.meaning', 'cetak')
                ->where('terms.data.0.lessons', ['Your First Program'])
                ->where('terms.data.0.personal_status', null)
                ->where('terms.data.1.term', 'string')
                ->where('terms.data.1.personal_status.box', 2)
                ->where('terms.data.1.personal_status.mastered', false)
                ->where('terms.data.1.personal_status.source', 'manual'));
    }

    public function test_search_matches_term_or_meaning_ignoring_case(): void
    {
        $learner = User::factory()->learner()->create();
        Term::factory()->create(['term' => 'Variable', 'slug' => 'variable', 'meaning' => 'variabel']);
        Term::factory()->create(['term' => 'print', 'slug' => 'print', 'meaning' => 'cetak']);

        $this->actingAs($learner)
            ->get(route('dictionary', ['search' => 'VARI']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'Variable')
                ->where('filters.search', 'VARI'));

        $this->actingAs($learner)
            ->get(route('dictionary', ['search' => 'cetak']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'print'));
    }

    public function test_search_does_not_treat_percent_or_underscore_as_wildcards(): void
    {
        $learner = User::factory()->learner()->create();
        Term::factory()->create(['term' => '100%', 'slug' => '100-percent', 'meaning' => 'persen']);
        Term::factory()->create(['term' => 'for_loop', 'slug' => 'for-loop', 'meaning' => 'perulangan']);
        Term::factory()->create(['term' => 'loop', 'slug' => 'loop', 'meaning' => 'putaran']);

        $this->actingAs($learner)
            ->get(route('dictionary', ['search' => '%']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', '100%'));

        $this->actingAs($learner)
            ->get(route('dictionary', ['search' => '_']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'for_loop'));
    }

    public function test_unknown_tab_lists_every_term(): void
    {
        $learner = User::factory()->learner()->create();
        Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        Term::factory()->create(['term' => 'string', 'slug' => 'string']);

        $this->actingAs($learner)
            ->get(route('dictionary', ['tab' => 'nope']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.tab', 'all')
                ->has('terms.data', 2));
    }

    public function test_mine_tab_lists_only_saved_terms(): void
    {
        $learner = User::factory()->learner()->create();
        $saved = Term::factory()->create(['term' => 'string', 'slug' => 'string']);
        Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        UserTerm::query()->create([
            'user_id' => $learner->id,
            'term_id' => $saved->id,
            'box' => 5,
            'mastered' => true,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-01',
        ]);

        $this->actingAs($learner)
            ->get(route('dictionary', ['tab' => 'mine']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.tab', 'mine')
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'string')
                ->where('terms.data.0.personal_status.box', 5)
                ->where('terms.data.0.personal_status.mastered', true)
                ->where('terms.data.0.personal_status.source', 'lesson'));
    }

    public function test_index_paginates_twenty_terms_per_page(): void
    {
        $learner = User::factory()->learner()->create();

        foreach (range(1, 21) as $number) {
            Term::factory()->create([
                'term' => sprintf('kata%02d', $number),
                'slug' => sprintf('kata-%02d', $number),
            ]);
        }

        $this->actingAs($learner)
            ->get(route('dictionary'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 20)
                ->where('terms.data.0.term', 'kata01')
                ->where('terms.current_page', 1)
                ->where('terms.last_page', 2));

        $this->actingAs($learner)
            ->get(route('dictionary', ['page' => 2]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'kata21'));
    }

    public function test_store_adds_term_to_box_one_for_the_next_jakarta_day(): void
    {
        $this->travelTo('2026-11-15 23:30:00+07:00');

        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $this->actingAs($learner)
            ->post(route('dictionary.store', $term))
            ->assertRedirect()
            ->assertSessionHas('success', 'Istilah masuk ke kamus kamu, kotak 1.');

        $saved = UserTerm::query()->whereBelongsTo($learner)->whereBelongsTo($term)->first();

        $this->assertNotNull($saved);
        $this->assertSame(1, $saved->box);
        $this->assertFalse($saved->mastered);
        $this->assertSame(TermSource::Manual, $saved->source);
        $this->assertSame('2026-11-16', $saved->next_review_at->toDateString());
    }

    public function test_storing_the_same_term_twice_does_not_duplicate_it(): void
    {
        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $this->actingAs($learner)
            ->post(route('dictionary.store', $term))
            ->assertRedirect();

        $this->actingAs($learner)
            ->post(route('dictionary.store', $term))
            ->assertRedirect()
            ->assertSessionHas('success', 'Istilah ini sudah ada di kamus kamu.');

        $this->assertSame(1, UserTerm::query()->count());
    }

    public function test_store_keeps_an_existing_lesson_term_unchanged(): void
    {
        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();
        UserTerm::query()->create([
            'user_id' => $learner->id,
            'term_id' => $term->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-20',
        ]);

        $this->actingAs($learner)
            ->post(route('dictionary.store', $term))
            ->assertRedirect()
            ->assertSessionHas('success', 'Istilah ini sudah ada di kamus kamu.');

        $saved = UserTerm::query()->whereBelongsTo($learner)->whereBelongsTo($term)->firstOrFail();
        $this->assertSame(3, $saved->box);
        $this->assertSame(TermSource::Lesson, $saved->source);
        $this->assertSame('2026-12-20', $saved->next_review_at->toDateString());
        $this->assertSame(1, UserTerm::query()->count());
    }

    public function test_destroy_removes_a_manual_term(): void
    {
        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();
        $saved = UserTerm::query()->create([
            'user_id' => $learner->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $this->actingAs($learner)
            ->delete(route('dictionary.destroy', $term))
            ->assertRedirect()
            ->assertSessionHas('success', 'Istilah dihapus dari kamus kamu.');

        $this->assertModelMissing($saved);
    }

    public function test_destroy_forbids_a_lesson_term(): void
    {
        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();
        $saved = UserTerm::query()->create([
            'user_id' => $learner->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-12-01',
        ]);

        $this->actingAs($learner)
            ->delete(route('dictionary.destroy', $term))
            ->assertForbidden();

        $this->assertModelExists($saved);
    }

    public function test_destroy_returns_404_when_the_term_belongs_to_another_learner(): void
    {
        $owner = User::factory()->learner()->create();
        $other = User::factory()->learner()->create();
        $term = Term::factory()->create();
        $saved = UserTerm::query()->create([
            'user_id' => $owner->id,
            'term_id' => $term->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-12-01',
        ]);

        $this->actingAs($other)
            ->delete(route('dictionary.destroy', $term))
            ->assertNotFound();

        $this->assertModelExists($saved);
    }

    public function test_passing_a_lesson_shows_its_terms_in_my_dictionary(): void
    {
        $learner = User::factory()->learner()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        $lesson = Lesson::factory()->for($unit)->create([
            'title' => 'Variabel',
            'position' => 1,
        ]);
        $term = Term::factory()->create([
            'term' => 'variable',
            'slug' => 'variable',
            'meaning' => 'variabel',
        ]);
        $lesson->terms()->attach($term);
        $question = Question::factory()->for($lesson)->create(['position' => 1]);
        $attempt = LessonAttempt::query()->create([
            'user_id' => $learner->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'started_at' => now(),
        ]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'answer' => ['index' => 0],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $result = app(LessonCompletionService::class)->complete($attempt);

        $this->assertTrue($result->passed);

        $this->actingAs($learner)
            ->get(route('dictionary', ['tab' => 'mine']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('terms.data', 1)
                ->where('terms.data.0.term', 'variable')
                ->where('terms.data.0.personal_status.box', 1)
                ->where('terms.data.0.personal_status.source', 'lesson')
                ->where('terms.data.0.lessons', ['Variabel']));
    }
}
