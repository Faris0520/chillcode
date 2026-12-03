<?php

namespace Tests\Unit;

use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\ReviewSession;
use App\Models\User;
use App\Services\XpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class XpServiceTest extends TestCase
{
    use RefreshDatabase;

    private XpService $xp;

    protected function setUp(): void
    {
        parent::setUp();

        $this->xp = new XpService;
    }

    /**
     * @return array<string, array{0: int, 1: int, 2: bool, 3: bool, 4: int}>
     */
    public static function lessonXpRules(): array
    {
        return [
            'perfect first pass' => [8, 8, true, false, 46],
            'six of eight first pass' => [6, 8, true, false, 32],
            'five of eight failed' => [5, 8, false, false, 0],
            'repeat pass' => [8, 8, true, true, 5],
            'failed replay' => [5, 8, false, true, 0],
        ];
    }

    #[DataProvider('lessonXpRules')]
    public function test_lesson_xp_matches_the_rule_table(
        int $correct,
        int $total,
        bool $passed,
        bool $hasPassedBefore,
        int $expected,
    ): void {
        $attempt = new LessonAttempt([
            'correct_count' => $correct,
            'total_questions' => $total,
            'passed' => $passed,
        ]);

        $this->assertSame($expected, $this->xp->calculateForLesson($attempt, $hasPassedBefore));
    }

    /**
     * @return array<string, array{0: int, 1: int}>
     */
    public static function xpLevels(): array
    {
        return [
            '0' => [0, 1],
            '99' => [99, 1],
            '100' => [100, 2],
            '250' => [250, 3],
            '500' => [500, 6],
        ];
    }

    #[DataProvider('xpLevels')]
    public function test_level_is_one_plus_each_hundred_xp(int $xp, int $level): void
    {
        $this->assertSame($level, XpService::level($xp));
    }

    public function test_first_pass_stores_xp_updates_level_and_daily_activity(): void
    {
        $this->travelTo('2026-12-03 10:00:00+07:00');

        $user = User::factory()->learner()->create(['xp' => 80, 'level' => 1]);
        $lesson = Lesson::factory()->create();
        $attempt = $this->attempt($user, $lesson, correct: 8, total: 8, passed: true);

        $earned = $this->xp->forLessonCompletion($attempt);

        $this->assertSame(46, $earned);
        $this->assertSame(46, $attempt->refresh()->xp_earned);
        $user->refresh();
        $this->assertSame(126, $user->xp);
        $this->assertSame(2, $user->level);
        $activity = DailyActivity::query()->where('user_id', $user->id)->first();
        $this->assertNotNull($activity);
        $this->assertSame('2026-12-03', $activity->date->toDateString());
        $this->assertSame(46, $activity->xp_earned);
        $this->assertSame(0, $activity->lessons_passed);
        $this->assertSame(0, $activity->reviews_completed);
    }

    public function test_failed_attempt_leaves_xp_and_daily_activity_unchanged(): void
    {
        $user = User::factory()->learner()->create(['xp' => 10, 'level' => 1]);
        $lesson = Lesson::factory()->create();
        $attempt = $this->attempt($user, $lesson, correct: 5, total: 8, passed: false);

        $earned = $this->xp->forLessonCompletion($attempt);

        $this->assertSame(0, $earned);
        $this->assertSame(0, $attempt->refresh()->xp_earned);
        $this->assertSame(10, $user->refresh()->xp);
        $this->assertSame(1, $user->level);
        $this->assertDatabaseCount('daily_activities', 0);
    }

    public function test_repeat_pass_awards_flat_5_xp(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create();
        $first = $this->attempt($user, $lesson, correct: 8, total: 8, passed: true);
        $this->xp->forLessonCompletion($first);

        $second = $this->attempt($user, $lesson, correct: 6, total: 8, passed: true, attemptNumber: 2);
        $earned = $this->xp->forLessonCompletion($second);

        $this->assertSame(5, $earned);
        $this->assertSame(5, $second->refresh()->xp_earned);
        $this->assertSame(51, $user->refresh()->xp);
        $this->assertSame(1, DailyActivity::query()->count());
        $this->assertSame(51, DailyActivity::query()->value('xp_earned'));
    }

    public function test_calling_lesson_completion_twice_does_not_add_xp_again(): void
    {
        $user = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create();
        $attempt = $this->attempt($user, $lesson, correct: 6, total: 8, passed: true);

        $this->assertSame(32, $this->xp->forLessonCompletion($attempt));
        $this->assertSame(32, $this->xp->forLessonCompletion($attempt->fresh()));

        $this->assertSame(32, $user->refresh()->xp);
        $this->assertSame(1, $user->level);
        $this->assertSame(1, DailyActivity::query()->count());
    }

    public function test_review_session_awards_10_xp_once(): void
    {
        $this->travelTo('2026-12-03 10:00:00+07:00');

        $user = User::factory()->learner()->create(['xp' => 498, 'level' => 5]);
        $session = ReviewSession::query()->create([
            'user_id' => $user->id,
            'total_terms' => 2,
            'correct_count' => 1,
            'xp_earned' => 0,
            'started_at' => now(),
        ]);

        $this->assertSame(10, $this->xp->forReview($session));
        $this->assertSame(10, $this->xp->forReview($session->fresh()));

        $user->refresh();
        $this->assertSame(508, $user->xp);
        $this->assertSame(6, $user->level);
        $this->assertSame(10, $session->refresh()->xp_earned);
        $activity = DailyActivity::query()->where('user_id', $user->id)->first();
        $this->assertNotNull($activity);
        $this->assertSame('2026-12-03', $activity->date->toDateString());
        $this->assertSame(10, $activity->xp_earned);
    }

    private function attempt(
        User $user,
        Lesson $lesson,
        int $correct,
        int $total,
        bool $passed,
        int $attemptNumber = 1,
    ): LessonAttempt {
        return LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => $total,
            'correct_count' => $correct,
            'passed' => $passed,
            'xp_earned' => 0,
            'started_at' => now(),
        ]);
    }
}
