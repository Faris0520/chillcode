<?php

namespace Tests\Unit;

use App\Enums\LessonStatus;
use App\Enums\TermSource;
use App\Models\AnswerAttempt;
use App\Models\Badge;
use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserTerm;
use App\Services\BadgeService;
use App\Services\LeitnerService;
use App\Services\LessonCompletionService;
use App\Services\ProgressService;
use App\Services\StreakService;
use App\Services\XpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Tests\TestCase;

class LessonCompletionServiceTest extends TestCase
{
    use RefreshDatabase;

    private ProgressService $progressService;

    private LessonCompletionService $completionService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->progressService = new ProgressService;
        $this->completionService = new LessonCompletionService(
            new XpService,
            new StreakService,
            new BadgeService,
            new LeitnerService,
            $this->progressService,
        );
    }

    public function test_passes_attempt_with_six_of_eight_correct_first_round_answers(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $attempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 6);

        $result = $this->completionService->complete($attempt);

        $this->assertSame(75.0, $result->accuracy);
        $this->assertTrue($result->passed);
        $this->assertSame(32, $result->xp);
        $this->assertNull($result->levelUp);
        $this->assertSame([], $result->newBadges);
        $this->assertSame($lessons[1]->id, $result->nextLesson?->id);

        $stored = $attempt->refresh();
        $this->assertSame(6, $stored->correct_count);
        $this->assertSame('75.00', $stored->accuracy);
        $this->assertTrue($stored->passed);
        $this->assertSame(32, $stored->xp_earned);
        $this->assertSame('2026-11-15 10:00:00', $stored->completed_at?->format('Y-m-d H:i:s'));
        $this->assertSame(32, $user->refresh()->xp);
        $this->assertSame(1, $user->level);
    }

    public function test_fails_attempt_with_five_of_eight_correct_first_round_answers(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $attempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 5);

        $result = $this->completionService->complete($attempt);

        $this->assertSame(62.5, $result->accuracy);
        $this->assertFalse($result->passed);
        $this->assertSame(0, $result->xp);
        $this->assertNull($result->levelUp);
        $this->assertSame([], $result->newBadges);
        $this->assertSame($lessons[1]->id, $result->nextLesson?->id);

        $stored = $attempt->refresh();
        $this->assertSame(5, $stored->correct_count);
        $this->assertSame('62.50', $stored->accuracy);
        $this->assertFalse($stored->passed);
        $this->assertSame(0, $stored->xp_earned);
        $this->assertSame('2026-11-15 10:00:00', $stored->completed_at?->format('Y-m-d H:i:s'));
    }

    public function test_passes_attempt_at_exact_seventy_percent_threshold(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $attempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 10, correctFirstRound: 7);

        $result = $this->completionService->complete($attempt);

        $this->assertSame(70.0, $result->accuracy);
        $this->assertTrue($result->passed);

        $stored = $attempt->refresh();
        $this->assertSame(7, $stored->correct_count);
        $this->assertSame('70.00', $stored->accuracy);
        $this->assertTrue($stored->passed);
    }

    public function test_retry_answers_do_not_change_accuracy_or_pass_status(): void
    {
        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $attempt = $this->attemptWithAnswers(
            $user,
            $lessons[0],
            totalQuestions: 8,
            correctFirstRound: 5,
            correctRetries: 3,
        );

        $accuracy = $this->completionService->calculateAccuracy($attempt);
        $result = $this->completionService->complete($attempt);

        $this->assertSame(62.5, $accuracy);
        $this->assertSame(62.5, $result->accuracy);
        $this->assertFalse($result->passed);

        $stored = $attempt->refresh();
        $this->assertSame(5, $stored->correct_count);
        $this->assertSame('62.50', $stored->accuracy);
        $this->assertFalse($stored->passed);
    }

    public function test_completing_an_attempt_twice_returns_stored_result_without_duplicating_xp_or_rewriting(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        $xpCalls = 0;
        $xpService = new class($xpCalls) extends XpService
        {
            public function __construct(private int &$calls) {}

            public function forLessonCompletion(LessonAttempt $attempt): int
            {
                $this->calls++;

                if (! $attempt->passed) {
                    return 0;
                }

                $xp = 20 + (2 * $attempt->correct_count);
                $attempt->user()->increment('xp', $xp);

                return $xp;
            }
        };

        $service = new LessonCompletionService(
            $xpService,
            new StreakService,
            new BadgeService,
            new LeitnerService,
            $this->progressService,
        );

        $user = User::factory()->learner()->create(['xp' => 0]);
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $term = Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        $lessons[0]->terms()->attach($term);

        $attempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 6);
        $firstResult = $service->complete($attempt);

        $extraQuestion = Question::factory()->for($lessons[0])->create(['position' => 99]);
        AnswerAttempt::query()->create([
            'lesson_attempt_id' => $attempt->id,
            'question_id' => $extraQuestion->id,
            'answer' => ['index' => 1],
            'is_correct' => true,
            'is_retry' => false,
        ]);

        $this->travelTo('2026-11-15 12:00:00');

        $secondResult = $service->complete($attempt);

        $this->assertSame(1, $xpCalls);
        $this->assertSame(32, $firstResult->xp);
        $this->assertSame($firstResult->accuracy, $secondResult->accuracy);
        $this->assertTrue($secondResult->passed);
        $this->assertSame(32, $secondResult->xp);

        $stored = $attempt->refresh();
        $this->assertSame(6, $stored->correct_count);
        $this->assertSame('75.00', $stored->accuracy);
        $this->assertSame(32, $stored->xp_earned);
        $this->assertSame('2026-11-15 10:00:00', $stored->completed_at?->format('Y-m-d H:i:s'));
        $this->assertSame(32, $user->refresh()->xp);
        $this->assertDatabaseCount('user_terms', 1);
    }

    public function test_completion_rolls_back_when_a_side_effect_fails(): void
    {
        $xpService = new class extends XpService
        {
            public function forLessonCompletion(LessonAttempt $attempt): int
            {
                $attempt->user()->increment('xp', 20);

                throw new \RuntimeException('XP failure');
            }
        };
        $service = new LessonCompletionService($xpService, new StreakService, new BadgeService, new LeitnerService, $this->progressService);
        $user = User::factory()->learner()->create(['xp' => 0]);
        [$unit] = $this->seedTwoUnitsWithLessons();
        $attempt = $this->attemptWithAnswers($user, $unit->lessons()->firstOrFail(), 1, 1);

        try {
            $service->complete($attempt);
            $this->fail('Expected the XP service to fail.');
        } catch (\RuntimeException $exception) {
            $this->assertSame('XP failure', $exception->getMessage());
        }

        $this->assertNull($attempt->refresh()->completed_at);
        $this->assertNull($attempt->completion_result);
        $this->assertSame(0, $user->refresh()->xp);
    }

    public function test_passing_attempt_runs_xp_streak_leitner_and_badge_services_in_order(): void
    {
        $callOrder = [];

        $xpService = new class($callOrder) extends XpService
        {
            /** @param list<string> $order */
            public function __construct(private array &$order) {}

            public function forLessonCompletion(LessonAttempt $attempt): int
            {
                $this->order[] = 'xp';
                $attempt->user?->update(['xp' => 120, 'level' => 2]);

                return 46;
            }
        };

        $streakService = new class($callOrder) extends StreakService
        {
            /** @param list<string> $order */
            public function __construct(private array &$order) {}

            public function recordActivity(User $user, string $type): DailyActivity
            {
                $this->order[] = 'streak:'.$type;

                return new DailyActivity;
            }
        };

        $leitnerService = new class($callOrder) extends LeitnerService
        {
            /** @param list<string> $order */
            public function __construct(private array &$order) {}

            public function add(User $user, Term $term, string $source = TermSource::Manual->value): UserTerm
            {
                $this->order[] = 'leitner:'.$term->term.':'.$source;

                return parent::add($user, $term, $source);
            }
        };

        $badgeService = new class($callOrder) extends BadgeService
        {
            /** @param list<string> $order */
            public function __construct(private array &$order) {}

            public function evaluate(User $user, ?LessonAttempt $context = null): Collection
            {
                $this->order[] = 'badge';

                return collect([
                    new Badge(['code' => 'hello_world', 'name' => 'Hello World']),
                ]);
            }
        };

        $service = new LessonCompletionService(
            $xpService,
            $streakService,
            $badgeService,
            $leitnerService,
            $this->progressService,
        );

        $user = User::factory()->learner()->create(['xp' => 80, 'level' => 1]);
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lesson = $unitOne->lessons()->orderBy('position')->firstOrFail();
        $term = Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        $lesson->terms()->attach($term);
        $attempt = $this->attemptWithAnswers($user, $lesson, totalQuestions: 8, correctFirstRound: 8);

        $result = $service->complete($attempt);

        $this->assertSame(['xp', 'streak:lesson', 'leitner:print:lesson', 'badge'], $callOrder);
        $this->assertSame(46, $result->xp);
        $this->assertSame(2, $result->levelUp);
        $this->assertSame([['code' => 'hello_world', 'name' => 'Hello World']], $result->newBadges);
        $this->assertSame($result->toArray(), $service->complete($attempt)->toArray());
        $this->assertSame(['xp', 'streak:lesson', 'leitner:print:lesson', 'badge'], $callOrder);
    }

    public function test_failed_attempt_does_not_increment_daily_activities_lessons_passed(): void
    {
        $this->travelTo('2026-11-15 10:00:00');

        $streakCalls = 0;
        $streakService = new class($streakCalls) extends StreakService
        {
            public function __construct(private int &$calls) {}

            public function recordActivity(User $user, string $type): DailyActivity
            {
                $this->calls++;

                $activity = DailyActivity::query()->firstOrCreate(
                    ['user_id' => $user->id, 'date' => '2026-11-15'],
                    ['lessons_passed' => 0, 'reviews_completed' => 0, 'xp_earned' => 0, 'goal_reached' => false],
                );
                $activity->increment('lessons_passed');

                return $activity->refresh();
            }
        };

        $service = new LessonCompletionService(
            new XpService,
            $streakService,
            new BadgeService,
            new LeitnerService,
            $this->progressService,
        );

        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();
        $activity = DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => '2026-11-15',
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 32,
            'goal_reached' => true,
        ]);
        $attempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 5);

        $result = $service->complete($attempt);

        $this->assertFalse($result->passed);
        $this->assertSame(0, $streakCalls);
        $this->assertSame(1, $activity->refresh()->lessons_passed);
        $this->assertDatabaseCount('daily_activities', 1);
    }

    public function test_failed_attempt_alone_leaves_yesterdays_streak_and_misses_todays_goal(): void
    {
        $this->travelTo(Carbon::parse('2026-03-02 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 3,
            'longest_streak' => 3,
            'last_streak_date' => '2026-03-01',
            'daily_goal' => 1,
        ]);
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lesson = $unitOne->lessons()->orderBy('position')->firstOrFail();
        $attempt = $this->attemptWithAnswers($user, $lesson, totalQuestions: 8, correctFirstRound: 5);

        $result = $this->completionService->complete($attempt);

        $fresh = $user->fresh();
        $streak = new StreakService;
        $this->assertFalse($result->passed);
        $this->assertSame(3, $fresh->current_streak);
        $this->assertSame(3, $fresh->longest_streak);
        $this->assertSame('2026-03-01', $fresh->last_streak_date?->toDateString());
        $this->assertSame(3, $streak->effectiveStreak($fresh));
        $this->assertFalse($streak->goalReachedToday($fresh));
        $this->assertDatabaseCount('daily_activities', 0);
    }

    public function test_passing_lesson_unlocks_next_lesson_and_next_unit(): void
    {
        $user = User::factory()->learner()->create();
        [$unitOne, $unitTwo] = $this->seedTwoUnitsWithLessons();
        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();
        $unitTwoLessons = $unitTwo->lessons()->orderBy('position')->get();

        $this->assertFalse($this->progressService->canAccess($user, $unitOneLessons[1]));

        $attemptOne = $this->attemptWithAnswers($user, $unitOneLessons[0], totalQuestions: 8, correctFirstRound: 6);
        $resultOne = $this->completionService->complete($attemptOne);

        $statusesAfterFirst = $this->progressService->lessonStatus($user);
        $this->assertSame(LessonStatus::Passed, $statusesAfterFirst->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Unlocked, $statusesAfterFirst->get($unitOneLessons[1]->id));
        $this->assertSame(LessonStatus::Locked, $statusesAfterFirst->get($unitOneLessons[2]->id));
        $this->assertTrue($this->progressService->canAccess($user, $unitOneLessons[1]));
        $this->assertSame($unitOneLessons[1]->id, $resultOne->nextLesson?->id);

        $attemptTwo = $this->attemptWithAnswers($user, $unitOneLessons[1], totalQuestions: 8, correctFirstRound: 6);
        $this->completionService->complete($attemptTwo);

        $attemptThree = $this->attemptWithAnswers($user, $unitOneLessons[2], totalQuestions: 8, correctFirstRound: 6);
        $resultThree = $this->completionService->complete($attemptThree);

        $statusesAfterUnitOne = $this->progressService->lessonStatus($user);
        $this->assertSame(LessonStatus::Passed, $statusesAfterUnitOne->get($unitOneLessons[2]->id));
        $this->assertSame(LessonStatus::Unlocked, $statusesAfterUnitOne->get($unitTwoLessons[0]->id));
        $this->assertTrue($this->progressService->canAccess($user, $unitTwoLessons[0]));
        $this->assertSame($unitTwoLessons[0]->id, $resultThree->nextLesson?->id);

        $finalAttempt = $this->attemptWithAnswers($user, $unitTwoLessons[2], totalQuestions: 8, correctFirstRound: 8);
        $finalResult = $this->completionService->complete($finalAttempt);

        $this->assertNull($finalResult->nextLesson);
    }

    public function test_failing_a_replay_after_passing_keeps_lesson_passed_and_next_lesson_unlocked(): void
    {
        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lessons = $unitOne->lessons()->orderBy('position')->get();

        $passingAttempt = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 6, attemptNumber: 1);
        $this->completionService->complete($passingAttempt);

        $failingReplay = $this->attemptWithAnswers($user, $lessons[0], totalQuestions: 8, correctFirstRound: 5, attemptNumber: 2);
        $replayResult = $this->completionService->complete($failingReplay);

        $this->assertFalse($replayResult->passed);
        $this->assertFalse($failingReplay->refresh()->passed);
        $this->assertTrue($passingAttempt->refresh()->passed);

        $statuses = $this->progressService->lessonStatus($user);
        $this->assertSame(LessonStatus::Passed, $statuses->get($lessons[0]->id));
        $this->assertSame(LessonStatus::Unlocked, $statuses->get($lessons[1]->id));
        $this->assertTrue($this->progressService->canAccess($user, $lessons[0]));
        $this->assertTrue($this->progressService->canAccess($user, $lessons[1]));
    }

    public function test_passing_lesson_adds_lesson_terms_to_personal_dictionary_without_overwriting_existing_terms(): void
    {
        $this->travelTo('2026-11-15 23:30:00+07:00');

        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lesson = $unitOne->lessons()->orderBy('position')->firstOrFail();

        $existingTerm = Term::factory()->create(['term' => 'print', 'slug' => 'print']);
        $newTerm = Term::factory()->create(['term' => 'string', 'slug' => 'string']);
        $lesson->terms()->attach([$existingTerm->id, $newTerm->id]);

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $existingTerm->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => '2026-11-20',
        ]);

        $attempt = $this->attemptWithAnswers($user, $lesson, totalQuestions: 8, correctFirstRound: 6);

        $result = $this->completionService->complete($attempt);

        $this->assertTrue($result->passed);
        $this->assertDatabaseCount('user_terms', 2);

        $preservedTerm = UserTerm::query()
            ->where('user_id', $user->id)
            ->where('term_id', $existingTerm->id)
            ->firstOrFail();
        $this->assertSame(3, $preservedTerm->box);
        $this->assertFalse($preservedTerm->mastered);
        $this->assertSame(TermSource::Manual, $preservedTerm->source);
        $this->assertSame('2026-11-20', $preservedTerm->next_review_at->toDateString());

        $addedTerm = UserTerm::query()
            ->where('user_id', $user->id)
            ->where('term_id', $newTerm->id)
            ->firstOrFail();
        $this->assertSame(1, $addedTerm->box);
        $this->assertFalse($addedTerm->mastered);
        $this->assertSame(TermSource::Lesson, $addedTerm->source);
        $this->assertSame('2026-11-16', $addedTerm->next_review_at->toDateString());
    }

    public function test_failing_lesson_does_not_add_lesson_terms_to_personal_dictionary(): void
    {
        $user = User::factory()->learner()->create();
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $lesson = $unitOne->lessons()->orderBy('position')->firstOrFail();
        $term = Term::factory()->create(['term' => 'variable', 'slug' => 'variable']);
        $lesson->terms()->attach($term);

        $attempt = $this->attemptWithAnswers($user, $lesson, totalQuestions: 8, correctFirstRound: 5);

        $result = $this->completionService->complete($attempt);

        $this->assertFalse($result->passed);
        $this->assertDatabaseCount('user_terms', 0);
    }

    public function test_calculate_accuracy_returns_zero_when_total_questions_is_zero(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create();
        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 0,
            'started_at' => now(),
        ]);

        $accuracy = $this->completionService->calculateAccuracy($attempt);

        $this->assertSame(0.0, $accuracy);
    }

    /**
     * @return array{0: Unit, 1: Unit}
     */
    private function seedTwoUnitsWithLessons(): array
    {
        $unitOne = Unit::factory()->create(['position' => 1, 'title' => 'Unit 1']);
        $unitTwo = Unit::factory()->create(['position' => 2, 'title' => 'Unit 2']);

        Lesson::factory()->count(3)->sequence(
            ['position' => 1, 'title' => 'U1 Lesson 1'],
            ['position' => 2, 'title' => 'U1 Lesson 2'],
            ['position' => 3, 'title' => 'U1 Lesson 3'],
        )->for($unitOne)->create();

        Lesson::factory()->count(3)->sequence(
            ['position' => 1, 'title' => 'U2 Lesson 1'],
            ['position' => 2, 'title' => 'U2 Lesson 2'],
            ['position' => 3, 'title' => 'U2 Lesson 3'],
        )->for($unitTwo)->create();

        return [$unitOne, $unitTwo];
    }

    private function attemptWithAnswers(
        User $user,
        Lesson $lesson,
        int $totalQuestions,
        int $correctFirstRound,
        int $correctRetries = 0,
        int $attemptNumber = 1,
    ): LessonAttempt {
        $questions = Question::factory()
            ->count($totalQuestions)
            ->sequence(fn ($sequence) => ['position' => $sequence->index + 1])
            ->for($lesson)
            ->create();

        $attempt = LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => $totalQuestions,
            'started_at' => now(),
        ]);

        $wrongQuestionIds = [];

        foreach ($questions as $index => $question) {
            $isCorrect = $index < $correctFirstRound;

            AnswerAttempt::query()->create([
                'lesson_attempt_id' => $attempt->id,
                'question_id' => $question->id,
                'answer' => ['index' => $isCorrect ? 1 : 0],
                'is_correct' => $isCorrect,
                'is_retry' => false,
            ]);

            if (! $isCorrect) {
                $wrongQuestionIds[] = $question->id;
            }
        }

        foreach (array_slice($wrongQuestionIds, 0, $correctRetries) as $questionId) {
            AnswerAttempt::query()->create([
                'lesson_attempt_id' => $attempt->id,
                'question_id' => $questionId,
                'answer' => ['index' => 1],
                'is_correct' => true,
                'is_retry' => true,
            ]);
        }

        return $attempt;
    }
}
