<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\DailyActivity;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserTerm;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_unit_lessons_include_attached_terms(): void
    {
        $unit = Unit::factory()->create();
        $lesson = $unit->lessons()->create([
            'title' => 'Variables',
            'content' => 'A variable stores a value.',
            'position' => 1,
        ]);
        $term = Term::factory()->create();
        $lesson->terms()->attach($term);

        $loaded = Unit::query()->with('lessons.terms')->findOrFail($unit->id);

        $this->assertSame($lesson->id, $loaded->lessons->first()->id);
        $this->assertSame([$term->id], $loaded->lessons->first()->terms->pluck('id')->all());
    }

    public function test_question_factory_persists_options_and_answer_key_as_arrays(): void
    {
        $question = Question::factory()->create();
        $question->refresh();

        $this->assertIsArray($question->options);
        $this->assertIsArray($question->answer_key);
        $this->assertSame(1, $question->answer_key['index']);
    }

    public function test_user_terms_unique_index_rejects_duplicate_user_and_term(): void
    {
        $user = User::factory()->create();
        $term = Term::factory()->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-04',
        ]);

        $this->expectException(QueryException::class);

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $term->id,
            'source' => TermSource::Lesson,
            'next_review_at' => '2026-11-05',
        ]);
    }

    public function test_daily_activities_unique_index_rejects_duplicate_user_and_date(): void
    {
        $user = User::factory()->create();

        DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => '2026-11-03',
        ]);

        $this->expectException(QueryException::class);

        DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => '2026-11-03',
        ]);
    }
}
