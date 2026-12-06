<?php

namespace Tests\Unit;

use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use App\Services\AdminStatisticsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AdminStatisticsServiceTest extends TestCase
{
    use RefreshDatabase;

    private AdminStatisticsService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new AdminStatisticsService;
    }

    public function test_summary_returns_zeros_when_no_learners_or_attempts_exist(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $this->assertSame([
            'total_learners' => 0,
            'active_learners_7d' => 0,
            'completed_lessons_total' => 0,
            'completed_lessons_unique' => 0,
        ], $this->service->summary());
    }

    public function test_summary_counts_learners_and_seven_day_active_learners_excluding_admins_and_old_activity(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $activeMultiDayLearner = User::factory()->learner()->create();
        $activeBoundaryLearner = User::factory()->learner()->create();
        $staleLearner = User::factory()->learner()->create();
        User::factory()->learner()->create();

        // Admin activity must not affect learner statistics.
        $this->recordDailyActivity($admin, '2026-12-04');

        // Same learner active on two different days in the 7-day window counts once.
        $this->recordDailyActivity($activeMultiDayLearner, '2026-12-04');
        $this->recordDailyActivity($activeMultiDayLearner, '2026-12-01');

        // Inclusive 7-day window: 2026-11-28 through 2026-12-04.
        $this->recordDailyActivity($activeBoundaryLearner, '2026-11-28');

        // 8 days ago (outside the 7-day window).
        $this->recordDailyActivity($staleLearner, '2026-11-27');

        $summary = $this->service->summary();

        $this->assertSame(4, $summary['total_learners']);
        $this->assertSame(2, $summary['active_learners_7d']);
    }

    public function test_summary_uses_wib_calendar_dates_for_seven_day_active_window(): void
    {
        // 2026-12-04 23:30 UTC is 2026-12-05 06:30 WIB, so the 7-day window is 2026-11-29..2026-12-05.
        $this->travelTo(Carbon::parse('2026-12-04 23:30:00', 'UTC'));

        $inWindowLearner = User::factory()->learner()->create();
        $outsideWindowLearner = User::factory()->learner()->create();

        $this->recordDailyActivity($inWindowLearner, '2026-11-29');
        $this->recordDailyActivity($outsideWindowLearner, '2026-11-28');

        $summary = $this->service->summary();

        $this->assertSame(2, $summary['total_learners']);
        $this->assertSame(1, $summary['active_learners_7d']);
    }

    public function test_summary_counts_total_and_unique_passed_lesson_attempts(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1]);
        $lessonTwo = Lesson::factory()->for($unit)->create(['position' => 2]);
        $lessonThree = Lesson::factory()->for($unit)->create(['position' => 3]);

        $learnerA = User::factory()->learner()->create();
        $learnerB = User::factory()->learner()->create();

        // Learner A passes lesson 1 twice (2 total, 1 unique).
        $this->recordAttempt($learnerA, $lessonOne, 1, passed: true, accuracy: 87.50);
        $this->recordAttempt($learnerA, $lessonOne, 2, passed: true, accuracy: 100.00);

        // Learner A fails lesson 2 and leaves lesson 3 incomplete (neither counts).
        $this->recordAttempt($learnerA, $lessonTwo, 1, passed: false, accuracy: 50.00);
        $this->recordAttempt($learnerA, $lessonThree, 1, passed: null, accuracy: null, completed: false);

        // Learner B passes lesson 1 and lesson 2 once each (+2 total, +2 unique).
        $this->recordAttempt($learnerB, $lessonOne, 1, passed: true, accuracy: 75.00);
        $this->recordAttempt($learnerB, $lessonTwo, 1, passed: true, accuracy: 80.00);

        $summary = $this->service->summary();

        $this->assertSame(4, $summary['completed_lessons_total']);
        $this->assertSame(3, $summary['completed_lessons_unique']);
    }

    public function test_hardest_lessons_returns_top_five_ordered_by_failure_rate_and_excludes_under_three_completed_attempts(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $unitOne = Unit::factory()->create(['title' => 'Pengenalan Python', 'position' => 1]);
        $unitTwo = Unit::factory()->create(['title' => 'Tipe Data dan Operator', 'position' => 2]);

        $lesson100 = Lesson::factory()->for($unitOne)->create(['title' => 'Lesson 100% Fail', 'position' => 1]);
        $lesson75 = Lesson::factory()->for($unitOne)->create(['title' => 'Lesson 75% Fail', 'position' => 2]);
        $lesson67 = Lesson::factory()->for($unitOne)->create(['title' => 'Lesson 66.67% Fail', 'position' => 3]);
        $lesson50Harder = Lesson::factory()->for($unitTwo)->create(['title' => 'Lesson 50% Low Acc', 'position' => 1]);
        $lesson50Easier = Lesson::factory()->for($unitTwo)->create(['title' => 'Lesson 50% High Acc', 'position' => 2]);
        $lesson25 = Lesson::factory()->for($unitTwo)->create(['title' => 'Lesson 25% Fail', 'position' => 3]);
        $lessonTooFew = Lesson::factory()->for($unitTwo)->create(['title' => 'Lesson < 3 Completed', 'position' => 4]);

        $learner = User::factory()->learner()->create();

        // #1: 4/4 failed (100%), avg accuracy 30.00
        $this->seedCompletedAttempts($learner, $lesson100, [
            [false, 20.00],
            [false, 25.00],
            [false, 35.00],
            [false, 40.00],
        ]);

        // #2: 3/4 failed (75%), avg accuracy 50.00
        $this->seedCompletedAttempts($learner, $lesson75, [
            [false, 40.00],
            [false, 40.00],
            [false, 40.00],
            [true, 80.00],
        ]);

        // #3: 2/3 failed (66.67%), avg accuracy 56.67
        $this->seedCompletedAttempts($learner, $lesson67, [
            [false, 40.00],
            [false, 50.00],
            [true, 80.00],
        ]);

        // #4: 2/4 failed (50%), avg accuracy 60.00 (ranks ahead of #5 on lower avg accuracy)
        $this->seedCompletedAttempts($learner, $lesson50Harder, [
            [false, 40.00],
            [false, 40.00],
            [true, 80.00],
            [true, 80.00],
        ]);

        // #5: 2/4 failed (50%), avg accuracy 72.50
        $this->seedCompletedAttempts($learner, $lesson50Easier, [
            [false, 55.00],
            [false, 55.00],
            [true, 90.00],
            [true, 90.00],
        ]);

        // #6 (excluded by limit 5): 1/4 failed (25%), avg accuracy 80.00
        $this->seedCompletedAttempts($learner, $lesson25, [
            [false, 50.00],
            [true, 90.00],
            [true, 90.00],
            [true, 90.00],
        ]);

        // Excluded: only 2 completed attempts (100% failed) + 3 incomplete attempts.
        $this->seedCompletedAttempts($learner, $lessonTooFew, [
            [false, 10.00],
            [false, 20.00],
        ]);
        $this->recordAttempt($learner, $lessonTooFew, 3, passed: null, accuracy: null, completed: false);
        $this->recordAttempt($learner, $lessonTooFew, 4, passed: null, accuracy: null, completed: false);
        $this->recordAttempt($learner, $lessonTooFew, 5, passed: null, accuracy: null, completed: false);

        $results = $this->service->hardestLessons();

        $this->assertCount(5, $results);
        $this->assertSame([
            $lesson100->id,
            $lesson75->id,
            $lesson67->id,
            $lesson50Harder->id,
            $lesson50Easier->id,
        ], $results->pluck('lesson_id')->all());

        $this->assertSame([
            'lesson_id' => $lesson100->id,
            'unit_title' => 'Pengenalan Python',
            'lesson_title' => 'Lesson 100% Fail',
            'attempts_count' => 4,
            'failed_count' => 4,
            'failure_rate' => 100.0,
            'average_accuracy' => 30.0,
        ], $results[0]);

        $this->assertSame([
            'lesson_id' => $lesson67->id,
            'unit_title' => 'Pengenalan Python',
            'lesson_title' => 'Lesson 66.67% Fail',
            'attempts_count' => 3,
            'failed_count' => 2,
            'failure_rate' => 66.67,
            'average_accuracy' => 56.67,
        ], $results[2]);

        $this->assertSame([
            'lesson_id' => $lesson50Harder->id,
            'unit_title' => 'Tipe Data dan Operator',
            'lesson_title' => 'Lesson 50% Low Acc',
            'attempts_count' => 4,
            'failed_count' => 2,
            'failure_rate' => 50.0,
            'average_accuracy' => 60.0,
        ], $results[3]);
    }

    public function test_hardest_lessons_respects_custom_and_non_positive_limits(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $unit = Unit::factory()->create(['position' => 1]);
        $lessonA = Lesson::factory()->for($unit)->create(['position' => 1]);
        $lessonB = Lesson::factory()->for($unit)->create(['position' => 2]);
        $lessonC = Lesson::factory()->for($unit)->create(['position' => 3]);
        $learner = User::factory()->learner()->create();

        $this->seedCompletedAttempts($learner, $lessonA, [[false, 30.00], [false, 30.00], [false, 30.00]]);
        $this->seedCompletedAttempts($learner, $lessonB, [[false, 40.00], [false, 40.00], [true, 80.00]]);
        $this->seedCompletedAttempts($learner, $lessonC, [[false, 50.00], [true, 80.00], [true, 90.00]]);

        $this->assertSame([$lessonA->id, $lessonB->id], $this->service->hardestLessons(2)->pluck('lesson_id')->all());
        $this->assertTrue($this->service->hardestLessons(0)->isEmpty());
    }

    public function test_attempt_outcome_breakdown_summarizes_completed_attempts_and_curriculum_counts(): void
    {
        $unit = Unit::factory()->create(['position' => 1]);
        $lesson = Lesson::factory()->for($unit)->create(['position' => 1]);
        $learner = User::factory()->learner()->create();

        $this->recordAttempt($learner, $lesson, 1, passed: true, accuracy: 80.00);
        $this->recordAttempt($learner, $lesson, 2, passed: true, accuracy: 100.00);
        $this->recordAttempt($learner, $lesson, 3, passed: false, accuracy: 50.00);
        $this->recordAttempt($learner, $lesson, 4, passed: null, accuracy: null, completed: false);

        $breakdown = $this->service->attemptOutcomeBreakdown();

        $this->assertSame(3, $breakdown['total_attempts']);
        $this->assertSame(2, $breakdown['passed_count']);
        $this->assertSame(1, $breakdown['failed_count']);
        $this->assertSame(66.7, $breakdown['pass_rate']);
        $this->assertSame(76.7, $breakdown['average_accuracy']);
        $this->assertSame(1, $breakdown['units_count']);
        $this->assertSame(1, $breakdown['lessons_count']);
    }

    public function test_daily_learning_trend_aggregates_learner_activity_in_wib_and_excludes_admins(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $learnerOne = User::factory()->learner()->create();
        $learnerTwo = User::factory()->learner()->create();

        DailyActivity::query()->create([
            'user_id' => $admin->id,
            'date' => '2026-12-04',
            'lessons_passed' => 9,
            'reviews_completed' => 9,
            'xp_earned' => 999,
            'goal_reached' => true,
        ]);

        DailyActivity::query()->create([
            'user_id' => $learnerOne->id,
            'date' => '2026-12-04',
            'lessons_passed' => 2,
            'reviews_completed' => 1,
            'xp_earned' => 60,
            'goal_reached' => true,
        ]);

        DailyActivity::query()->create([
            'user_id' => $learnerTwo->id,
            'date' => '2026-12-02',
            'lessons_passed' => 1,
            'reviews_completed' => 2,
            'xp_earned' => 45,
            'goal_reached' => false,
        ]);

        $trend = $this->service->dailyLearningTrend(7);

        $this->assertCount(7, $trend['labels']);
        $this->assertSame(3, $trend['total_lessons_passed']);
        $this->assertSame(3, $trend['total_reviews_completed']);
        $this->assertSame(105, $trend['total_xp_earned']);
        $this->assertSame(2, $trend['lessons_passed'][6]);
        $this->assertSame(1, $trend['lessons_passed'][4]);
    }

    public function test_recent_lesson_attempts_returns_latest_learner_completions_excluding_admins_and_incomplete(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create(['name' => 'Admin Utama']);
        $learner = User::factory()->learner()->create(['name' => 'Rani Putri']);
        $unit = Unit::factory()->create(['title' => 'Dasar Python', 'position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['title' => 'Print Output', 'position' => 1]);
        $lessonTwo = Lesson::factory()->for($unit)->create(['title' => 'Variables', 'position' => 2]);

        $this->recordAttempt($admin, $lessonOne, 1, passed: true, accuracy: 100.00);
        $this->recordAttempt($learner, $lessonOne, 1, passed: false, accuracy: 50.00);
        $this->travel(5)->minutes();
        $this->recordAttempt($learner, $lessonTwo, 1, passed: true, accuracy: 90.00);
        $this->recordAttempt($learner, $lessonTwo, 2, passed: null, accuracy: null, completed: false);

        $recent = $this->service->recentLessonAttempts(5);

        $this->assertCount(2, $recent);
        $this->assertSame('Variables', $recent[0]['lesson_title']);
        $this->assertSame('RP', $recent[0]['learner_initials']);
        $this->assertTrue($recent[0]['passed']);
        $this->assertSame(90.0, $recent[0]['accuracy']);
        $this->assertSame('Print Output', $recent[1]['lesson_title']);
        $this->assertFalse($recent[1]['passed']);
        $this->assertTrue($this->service->recentLessonAttempts(0)->isEmpty());
    }

    public function test_unit_performance_breakdown_summarizes_lessons_and_pass_rates_per_unit(): void
    {
        $learner = User::factory()->learner()->create();
        $unitOne = Unit::factory()->create(['title' => 'Unit Dasar', 'position' => 1]);
        $unitTwo = Unit::factory()->create(['title' => 'Unit Logika', 'position' => 2]);

        $lessonA = Lesson::factory()->for($unitOne)->create(['position' => 1]);
        Lesson::factory()->for($unitOne)->create(['position' => 2]);
        Lesson::factory()->for($unitTwo)->create(['position' => 1]);

        $this->recordAttempt($learner, $lessonA, 1, passed: true, accuracy: 100.00);
        $this->recordAttempt($learner, $lessonA, 2, passed: false, accuracy: 50.00);

        $units = $this->service->unitPerformanceBreakdown();

        $this->assertCount(2, $units);
        $this->assertSame('Unit Dasar', $units[0]['unit_title']);
        $this->assertSame(2, $units[0]['lessons_count']);
        $this->assertSame(2, $units[0]['attempts_count']);
        $this->assertSame(50.0, $units[0]['pass_rate']);
        $this->assertSame(75.0, $units[0]['average_accuracy']);
        $this->assertSame('Unit Logika', $units[1]['unit_title']);
        $this->assertSame(0, $units[1]['attempts_count']);
        $this->assertSame(0.0, $units[1]['pass_rate']);
    }

    private function recordDailyActivity(User $user, string $date): void
    {
        DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => $date,
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 30,
            'goal_reached' => true,
        ]);
    }

    /**
     * @param  list<array{0: bool, 1: float}>  $attempts
     */
    private function seedCompletedAttempts(User $user, Lesson $lesson, array $attempts): void
    {
        foreach ($attempts as $index => [$passed, $accuracy]) {
            $this->recordAttempt($user, $lesson, $index + 1, passed: $passed, accuracy: $accuracy);
        }
    }

    private function recordAttempt(
        User $user,
        Lesson $lesson,
        int $attemptNumber,
        ?bool $passed,
        ?float $accuracy,
        bool $completed = true,
    ): void {
        LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => 8,
            'correct_count' => $accuracy !== null ? (int) round(($accuracy / 100) * 8) : 0,
            'accuracy' => $accuracy,
            'passed' => $passed,
            'xp_earned' => $passed ? 30 : 0,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(5),
            'completed_at' => $completed ? now() : null,
        ]);
    }
}
