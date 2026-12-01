<?php

namespace Tests\Unit;

use App\Enums\TermSource;
use App\Models\AnswerAttempt;
use App\Models\Badge;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserBadge;
use App\Models\UserTerm;
use App\Services\BadgeService;
use App\Services\LessonCompletionService;
use Database\Seeders\BadgeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BadgeServiceTest extends TestCase
{
    use RefreshDatabase;

    private BadgeService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(BadgeSeeder::class);
        $this->service = new BadgeService;
    }

    public function test_threshold_constants_match_specification(): void
    {
        $this->assertSame(3, BadgeService::STREAK_ON_FIRE);
        $this->assertSame(7, BadgeService::STREAK_WEEK);
        $this->assertSame(20, BadgeService::TERM_COLLECTOR);
        $this->assertSame(500, BadgeService::XP_TARGET);
        $this->assertDatabaseCount('badges', 8);
    }

    public function test_hello_world_requires_a_passed_lesson_attempt(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create();

        $failed = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 4,
            'correct_count' => 2,
            'accuracy' => 50,
            'passed' => false,
            'xp_earned' => 0,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(5),
            'completed_at' => now(),
        ]);

        $this->assertSame([], $this->service->evaluate($user, $failed)->pluck('code')->all());

        $passed = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 2,
            'total_questions' => 4,
            'correct_count' => 3,
            'accuracy' => 75,
            'passed' => true,
            'xp_earned' => 20,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(3),
            'completed_at' => now(),
        ]);

        $this->assertContains('hello_world', $this->service->evaluate($user, $passed)->pluck('code')->all());
    }

    public function test_perfect_run_requires_100_percent_accuracy_without_retries(): void
    {
        $user = User::factory()->learner()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1]);
        $lessonTwo = Lesson::factory()->for($unit)->create(['position' => 2]);
        $question = Question::factory()->for($lessonOne)->create(['position' => 1]);

        $withRetry = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lessonOne->id,
            'attempt_number' => 1,
            'total_questions' => 4,
            'correct_count' => 4,
            'accuracy' => 100,
            'passed' => true,
            'xp_earned' => 20,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(5),
            'completed_at' => now(),
        ]);

        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $withRetry->id,
            'question_id' => $question->id,
            'answer' => ['index' => 0],
            'is_correct' => true,
            'is_retry' => true,
        ]);

        $this->assertNotContains('perfect_run', $this->service->evaluate($user, $withRetry)->pluck('code')->all());

        $cleanPerfect = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lessonTwo->id,
            'attempt_number' => 1,
            'total_questions' => 4,
            'correct_count' => 4,
            'accuracy' => 100,
            'passed' => true,
            'xp_earned' => 25,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(3),
            'completed_at' => now(),
        ]);

        $this->assertContains('perfect_run', $this->service->evaluate($user, $cleanPerfect)->pluck('code')->all());
    }

    public function test_on_fire_and_week_warrior_follow_streak_thresholds(): void
    {
        $belowOnFire = User::factory()->learner()->create([
            'current_streak' => BadgeService::STREAK_ON_FIRE - 1,
            'longest_streak' => BadgeService::STREAK_ON_FIRE - 1,
        ]);

        $this->assertSame([], $this->service->evaluate($belowOnFire)->pluck('code')->all());

        $atOnFire = User::factory()->learner()->create([
            'current_streak' => BadgeService::STREAK_ON_FIRE,
            'longest_streak' => BadgeService::STREAK_ON_FIRE,
        ]);

        $this->assertSame(['on_fire'], $this->service->evaluate($atOnFire)->pluck('code')->all());

        $belowWeek = User::factory()->learner()->create([
            'current_streak' => BadgeService::STREAK_WEEK - 1,
            'longest_streak' => BadgeService::STREAK_WEEK - 1,
        ]);

        $this->assertSame(['on_fire'], $this->service->evaluate($belowWeek)->pluck('code')->all());

        $atWeek = User::factory()->learner()->create([
            'current_streak' => BadgeService::STREAK_WEEK,
            'longest_streak' => BadgeService::STREAK_WEEK,
        ]);

        $this->assertSame(['on_fire', 'week_warrior'], $this->service->evaluate($atWeek)->pluck('code')->all());
    }

    public function test_unit_clear_requires_all_lessons_in_a_non_empty_unit_to_pass(): void
    {
        $user = User::factory()->learner()->create();
        Unit::factory()->create(['position' => 1]);
        $unit = Unit::factory()->create(['position' => 2]);
        $lessons = Lesson::factory()->count(3)->sequence(
            ['position' => 1],
            ['position' => 2],
            ['position' => 3],
        )->for($unit)->create();

        foreach ($lessons->take(2) as $lesson) {
            $this->createPassedAttempt($user, $lesson, accuracy: 80);
        }

        $this->assertNotContains('unit_clear', $this->service->evaluate($user)->pluck('code')->all());

        $this->createPassedAttempt($user, $lessons[2], accuracy: 80);

        $this->assertContains('unit_clear', $this->service->evaluate($user)->pluck('code')->all());
    }

    public function test_pythonista_requires_all_twelve_lessons_across_four_units(): void
    {
        $user = User::factory()->learner()->create();
        $allLessons = collect();

        foreach (range(1, 4) as $unitPos) {
            $unit = Unit::factory()->create(['position' => $unitPos]);

            foreach (range(1, 3) as $lessonPos) {
                $allLessons->push(Lesson::factory()->for($unit)->create(['position' => $lessonPos]));
            }
        }

        foreach ($allLessons->take(11) as $lesson) {
            $this->createPassedAttempt($user, $lesson, accuracy: 80);
        }

        $this->assertNotContains('pythonista', $this->service->evaluate($user)->pluck('code')->all());

        $this->createPassedAttempt($user, $allLessons->last(), accuracy: 80);

        $this->assertContains('pythonista', $this->service->evaluate($user)->pluck('code')->all());
    }

    public function test_word_collector_follows_term_threshold(): void
    {
        $user = User::factory()->learner()->create();
        $terms = Term::factory()->count(BadgeService::TERM_COLLECTOR)->create();

        foreach ($terms->take(BadgeService::TERM_COLLECTOR - 1) as $term) {
            UserTerm::query()->create([
                'user_id' => $user->id,
                'term_id' => $term->id,
                'box' => 1,
                'mastered' => false,
                'source' => TermSource::Manual,
                'next_review_at' => now('Asia/Jakarta')->addDay()->toDateString(),
            ]);
        }

        $this->assertNotContains('word_collector', $this->service->evaluate($user)->pluck('code')->all());

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms->last()->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => now('Asia/Jakarta')->addDay()->toDateString(),
        ]);

        $this->assertSame(['word_collector'], $this->service->evaluate($user)->pluck('code')->all());
    }

    public function test_xp_500_follows_xp_threshold(): void
    {
        $below = User::factory()->learner()->create(['xp' => BadgeService::XP_TARGET - 1]);
        $this->assertSame([], $this->service->evaluate($below)->pluck('code')->all());

        $reached = User::factory()->learner()->create(['xp' => BadgeService::XP_TARGET]);
        $this->assertSame(['xp_500'], $this->service->evaluate($reached)->pluck('code')->all());
    }

    public function test_award_and_evaluate_do_not_duplicate_owned_badges(): void
    {
        $this->travelTo('2026-12-01 10:00:00');

        $user = User::factory()->learner()->create(['xp' => BadgeService::XP_TARGET]);

        $first = $this->service->award($user, 'xp_500');
        $this->assertInstanceOf(Badge::class, $first);
        $this->assertSame('xp_500', $first->code);

        $this->travelTo('2026-12-01 12:00:00');

        $this->assertNull($this->service->award($user, 'xp_500'));
        $this->assertSame([], $this->service->evaluate($user)->pluck('code')->all());

        $this->assertDatabaseCount('user_badges', 1);
        $record = UserBadge::query()->where('user_id', $user->id)->firstOrFail();
        $this->assertSame('2026-12-01 10:00:00', $record->earned_at->format('Y-m-d H:i:s'));
    }

    public function test_award_returns_null_for_unknown_badge_code(): void
    {
        $user = User::factory()->learner()->create();

        $this->assertNull($this->service->award($user, 'non_existent_badge'));
    }

    public function test_lesson_completion_service_returns_newly_earned_badges(): void
    {
        $user = User::factory()->learner()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1]);
        Lesson::factory()->for($unit)->create(['position' => 2]);
        $questions = Question::factory()->count(2)->sequence(
            ['position' => 1],
            ['position' => 2],
        )->for($lessonOne)->create();

        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lessonOne->id,
            'attempt_number' => 1,
            'total_questions' => 2,
            'started_at' => now(),
        ]);

        foreach ($questions as $question) {
            AnswerAttempt::query()->create([
                'lesson_attempt_id' => $attempt->id,
                'question_id' => $question->id,
                'answer' => ['index' => 1],
                'is_correct' => true,
                'is_retry' => false,
            ]);
        }

        $result = app(LessonCompletionService::class)->complete($attempt);

        $this->assertSame(['hello_world', 'perfect_run'], array_column($result->newBadges, 'code'));
        $this->assertDatabaseCount('user_badges', 2);
    }

    private function createPassedAttempt(User $user, Lesson $lesson, float $accuracy = 80): LessonAttempt
    {
        return LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 5,
            'correct_count' => (int) round(($accuracy / 100) * 5),
            'accuracy' => $accuracy,
            'passed' => true,
            'xp_earned' => 20,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(5),
            'completed_at' => now(),
        ]);
    }
}
