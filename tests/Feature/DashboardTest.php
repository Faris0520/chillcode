<?php

namespace Tests\Feature;

use App\Enums\TermSource;
use App\Models\Badge;
use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserTerm;
use Carbon\CarbonImmutable;
use Database\Seeders\BadgeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login', absolute: false));
    }

    public function test_admins_are_redirected_to_admin_panel(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertRedirect('/admin');
    }

    public function test_authenticated_users_can_visit_the_dashboard(): void
    {
        $user = User::factory()->learner()->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->has('history', 7));
    }

    public function test_dashboard_aggregates_progress_xp_streak_terms_badges_and_history(): void
    {
        $this->seed(BadgeSeeder::class);

        $today = CarbonImmutable::now('Asia/Jakarta')->startOfDay();

        $user = User::factory()->learner()->create([
            'xp' => 250,
            'level' => 3,
            'current_streak' => 4,
            'longest_streak' => 6,
            'last_streak_date' => $today->toDateString(),
            'daily_goal' => 2,
        ]);

        $lessons = collect();

        foreach (range(1, 4) as $unitPosition) {
            $unit = Unit::factory()->create(['position' => $unitPosition]);

            foreach (range(1, 3) as $lessonPosition) {
                $lessons->push(Lesson::factory()->create([
                    'unit_id' => $unit->id,
                    'position' => $lessonPosition,
                ]));
            }
        }

        foreach ($lessons->take(3) as $lesson) {
            LessonAttempt::query()->create([
                'user_id' => $user->id,
                'lesson_id' => $lesson->id,
                'attempt_number' => 1,
                'total_questions' => 4,
                'correct_count' => 4,
                'accuracy' => 100,
                'passed' => true,
                'xp_earned' => 20,
                'translation_open_count' => 0,
                'started_at' => now()->subMinutes(10),
                'completed_at' => now()->subMinutes(5),
            ]);
        }

        $nextLesson = $lessons->get(3);

        $terms = Term::factory()->count(3)->create();

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[0]->id,
            'box' => 1,
            'mastered' => false,
            'source' => TermSource::Lesson,
            'next_review_at' => $today->toDateString(),
        ]);

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[1]->id,
            'box' => 3,
            'mastered' => false,
            'source' => TermSource::Manual,
            'next_review_at' => $today->addDays(2)->toDateString(),
        ]);

        UserTerm::query()->create([
            'user_id' => $user->id,
            'term_id' => $terms[2]->id,
            'box' => 5,
            'mastered' => true,
            'source' => TermSource::Lesson,
            'next_review_at' => $today->addDays(14)->toDateString(),
        ]);

        $earnedBadges = Badge::query()->orderBy('id')->take(4)->get();

        foreach ($earnedBadges as $offset => $badge) {
            $user->badges()->attach($badge->id, [
                'earned_at' => now()->subHours(4 - $offset),
            ]);
        }

        DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => $today->toDateString(),
            'lessons_passed' => 2,
            'reviews_completed' => 1,
            'xp_earned' => 45,
            'goal_reached' => true,
        ]);

        DailyActivity::query()->create([
            'user_id' => $user->id,
            'date' => $today->subDays(2)->toDateString(),
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 20,
            'goal_reached' => false,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('progress.passed', 3)
                ->where('progress.total', 12)
                ->where('progress.next_lesson.id', $nextLesson->id)
                ->has('progress.per_unit', 4)
                ->where('xp.total', 250)
                ->where('xp.level', 3)
                ->where('xp.level_progress', 50)
                ->where('streak.effective', 4)
                ->where('streak.longest', 6)
                ->where('streak.goal_reached_today', true)
                ->where('terms.per_box.1', 1)
                ->where('terms.per_box.2', 0)
                ->where('terms.per_box.3', 1)
                ->where('terms.per_box.4', 0)
                ->where('terms.per_box.5', 1)
                ->where('terms.mastered', 1)
                ->where('terms.due', 1)
                ->where('badges.count', 4)
                ->where('badges.total', 8)
                ->has('badges.latest', 3)
                ->has('history', 7)
                ->where('history.6.date', $today->toDateString())
                ->where('history.6.activity', 3)
                ->where('history.6.lessons_passed', 2)
                ->where('history.6.xp', 45)
                ->where('history.5.activity', 0)
                ->where('history.4.activity', 1));
    }
}
