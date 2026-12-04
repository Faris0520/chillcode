<?php

namespace Tests\Unit;

use App\Models\DailyActivity;
use App\Models\User;
use App\Services\StreakService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class StreakServiceTest extends TestCase
{
    use RefreshDatabase;

    private StreakService $streak;

    protected function setUp(): void
    {
        parent::setUp();

        $this->streak = new StreakService;
    }

    public function test_first_passed_lesson_starts_a_one_day_streak(): void
    {
        $this->travelTo(Carbon::parse('2026-03-01 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create();

        $this->assertSame(0, $this->streak->effectiveStreak($user));
        $this->assertNull($this->streak->todayActivity($user));

        $activity = $this->streak->recordActivity($user, 'lesson');

        $fresh = $user->fresh();
        $this->assertSame('2026-03-01', $activity->date->toDateString());
        $this->assertSame(1, $activity->lessons_passed);
        $this->assertTrue($activity->goal_reached);
        $this->assertSame(1, $fresh->current_streak);
        $this->assertSame(1, $fresh->longest_streak);
        $this->assertSame('2026-03-01', $fresh->last_streak_date?->toDateString());
        $this->assertSame(1, $this->streak->effectiveStreak($fresh));
        $this->assertTrue($this->streak->goalReachedToday($fresh));
    }

    public function test_review_alone_does_not_reach_the_daily_goal_or_change_the_streak(): void
    {
        $this->travelTo(Carbon::parse('2026-03-02 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 3,
            'longest_streak' => 3,
            'last_streak_date' => '2026-03-01',
        ]);

        $activity = $this->streak->recordActivity($user, 'review');

        $fresh = $user->fresh();
        $this->assertSame(0, $activity->lessons_passed);
        $this->assertSame(1, $activity->reviews_completed);
        $this->assertFalse($activity->goal_reached);
        $this->assertSame(3, $fresh->current_streak);
        $this->assertSame('2026-03-01', $fresh->last_streak_date?->toDateString());
        $this->assertSame(3, $this->streak->effectiveStreak($fresh));
        $this->assertFalse($this->streak->goalReachedToday($fresh));
    }

    public function test_one_lesson_below_the_daily_goal_does_not_start_a_streak(): void
    {
        $this->travelTo(Carbon::parse('2026-03-01 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create(['daily_goal' => 2]);

        $activity = $this->streak->recordActivity($user, 'lesson');

        $this->assertSame(1, $activity->lessons_passed);
        $this->assertFalse($activity->goal_reached);
        $this->assertSame(0, $user->fresh()->current_streak);

        $activity = $this->streak->recordActivity($user->fresh(), 'lesson');

        $fresh = $user->fresh();
        $this->assertSame(2, $activity->lessons_passed);
        $this->assertTrue($activity->goal_reached);
        $this->assertSame(1, $fresh->current_streak);
        $this->assertSame(1, DailyActivity::query()->count());
    }

    public function test_second_lesson_on_the_same_day_does_not_raise_the_streak(): void
    {
        $this->travelTo(Carbon::parse('2026-03-01 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create();

        $this->streak->recordActivity($user, 'lesson');
        $this->streak->recordActivity($user, 'lesson');

        $activity = DailyActivity::query()->first();
        $this->assertSame(1, DailyActivity::query()->count());
        $this->assertSame(2, $activity?->lessons_passed);
        $this->assertTrue($activity?->goal_reached);
        $this->assertSame(1, $user->fresh()->current_streak);
    }

    public function test_passed_lessons_on_consecutive_days_raise_the_streak(): void
    {
        $user = User::factory()->learner()->create();

        $this->travelTo(Carbon::parse('2026-03-01 10:00:00', 'Asia/Jakarta'));
        $this->streak->recordActivity($user, 'lesson');

        $this->travelTo(Carbon::parse('2026-03-02 10:00:00', 'Asia/Jakarta'));
        $this->streak->recordActivity($user->fresh(), 'lesson');

        $fresh = $user->fresh();
        $this->assertSame(2, $fresh->current_streak);
        $this->assertSame(2, $fresh->longest_streak);
        $this->assertSame('2026-03-02', $fresh->last_streak_date?->toDateString());
        $this->assertSame(2, $this->streak->effectiveStreak($fresh));
    }

    public function test_missed_day_resets_the_streak_and_keeps_the_longest(): void
    {
        $this->travelTo(Carbon::parse('2026-03-03 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 5,
            'longest_streak' => 5,
            'last_streak_date' => '2026-03-01',
        ]);

        $this->streak->recordActivity($user, 'lesson');

        $fresh = $user->fresh();
        $this->assertSame(1, $fresh->current_streak);
        $this->assertSame(5, $fresh->longest_streak);
        $this->assertSame('2026-03-03', $fresh->last_streak_date?->toDateString());
    }

    public function test_streak_still_counts_on_the_day_after_it_was_earned(): void
    {
        $this->travelTo(Carbon::parse('2026-03-02 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 4,
            'longest_streak' => 4,
            'last_streak_date' => '2026-03-01',
        ]);

        $this->assertSame(4, $this->streak->effectiveStreak($user));
        $this->assertSame(4, $user->fresh()->current_streak);
    }

    public function test_effective_streak_is_zero_when_the_last_day_is_before_yesterday(): void
    {
        $this->travelTo(Carbon::parse('2026-03-04 10:00:00', 'Asia/Jakarta'));

        $user = User::factory()->learner()->create([
            'current_streak' => 4,
            'longest_streak' => 6,
            'last_streak_date' => '2026-03-01',
        ]);

        $this->assertSame(0, $this->streak->effectiveStreak($user));
        $this->assertSame(4, $user->fresh()->current_streak);
        $this->assertSame(6, $user->fresh()->longest_streak);
    }

    public function test_midnight_wib_splits_one_streak_into_two_days(): void
    {
        $user = User::factory()->learner()->create();

        $this->travelTo(Carbon::parse('2026-03-01 23:59:00', 'Asia/Jakarta'));
        $first = $this->streak->recordActivity($user, 'lesson');

        $this->travelTo(Carbon::parse('2026-03-02 00:01:00', 'Asia/Jakarta'));
        $second = $this->streak->recordActivity($user->fresh(), 'lesson');

        $this->assertSame('2026-03-01', $first->date->toDateString());
        $this->assertSame('2026-03-02', $second->date->toDateString());
        $this->assertSame(2, DailyActivity::query()->count());
        $this->assertSame(2, $user->fresh()->current_streak);
    }

    public function test_late_utc_evening_counts_as_the_next_wib_date(): void
    {
        $this->travelTo(Carbon::parse('2026-03-01 23:30:00', 'UTC'));

        $user = User::factory()->learner()->create();
        $activity = $this->streak->recordActivity($user, 'lesson');

        $this->assertSame('2026-03-02', $activity->date->toDateString());
        $this->assertSame('2026-03-02', $user->fresh()->last_streak_date?->toDateString());
    }

    public function test_history_lists_seven_dates_including_days_without_activity(): void
    {
        $user = User::factory()->learner()->create();

        $this->travelTo(Carbon::parse('2026-03-07 15:00:00', 'Asia/Jakarta'));
        $this->streak->recordActivity($user, 'lesson');

        $this->travelTo(Carbon::parse('2026-03-10 15:00:00', 'Asia/Jakarta'));
        $history = $this->streak->history($user, 7);

        $this->assertSame([
            '2026-03-04',
            '2026-03-05',
            '2026-03-06',
            '2026-03-07',
            '2026-03-08',
            '2026-03-09',
            '2026-03-10',
        ], array_column($history, 'date'));

        $byDate = collect($history)->keyBy('date');
        $this->assertSame(1, $byDate['2026-03-07']['lessons_passed']);
        $this->assertTrue($byDate['2026-03-07']['goal_reached']);
        $this->assertSame(0, $byDate['2026-03-10']['lessons_passed']);
        $this->assertSame(0, $byDate['2026-03-08']['activity']);
        $this->assertFalse($byDate['2026-03-10']['goal_reached']);
    }
}
