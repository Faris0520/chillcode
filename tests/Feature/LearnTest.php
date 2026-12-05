<?php

namespace Tests\Feature;

use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use Database\Seeders\SampleContentSeeder;
use Database\Seeders\UnitSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LearnTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('learn'))
            ->assertRedirect(route('login', absolute: false));
    }

    public function test_admin_is_redirected_to_admin_panel(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('learn'))
            ->assertRedirect('/admin');
    }

    public function test_learning_map_renders_four_units_and_unlocks_first_lesson_for_new_learner(): void
    {
        $this->seed([UnitSeeder::class, SampleContentSeeder::class]);

        $user = User::factory()->learner()->create();
        $firstLesson = Lesson::query()->where('title', 'Your First Program')->firstOrFail();

        $this->actingAs($user)
            ->get(route('learn'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Learn/Map')
                ->has('units', 4)
                ->where('units.0.position', 1)
                ->where('units.0.passed_count', 0)
                ->where('units.0.lesson_count', 3)
                ->where('units.0.lessons.0.status', 'unlocked')
                ->where('units.0.lessons.0.best_accuracy', null)
                ->where('units.0.lessons.1.status', 'locked')
                ->where('units.0.lessons.2.status', 'locked')
                ->where('summary.active_lesson.id', $firstLesson->id)
                ->where('summary.active_lesson.title', 'Your First Program')
                ->where('summary.daily.completed', 0)
                ->where('summary.daily.goal', 1)
                ->where('summary.level.level', 1)
                ->where('summary.level.current_xp', 0)
                ->where('summary.level.target_xp', 100));
    }

    public function test_learning_map_reflects_passed_lessons_and_unlocks_next_unit(): void
    {
        $this->seed([UnitSeeder::class, SampleContentSeeder::class]);

        $unitTwo = Unit::query()->where('position', 2)->firstOrFail();
        $unitTwoFirstLesson = Lesson::factory()->for($unitTwo)->create([
            'title' => 'Numbers and Strings',
            'position' => 1,
        ]);

        $user = User::factory()->learner()->create();
        $unitOne = Unit::query()->where('position', 1)->firstOrFail();
        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();

        foreach ($unitOneLessons as $lesson) {
            LessonAttempt::query()->create([
                'user_id' => $user->id,
                'lesson_id' => $lesson->id,
                'attempt_number' => 1,
                'total_questions' => 8,
                'correct_count' => 7,
                'accuracy' => 87.50,
                'passed' => true,
                'xp_earned' => 34,
                'translation_open_count' => 0,
                'started_at' => now(),
                'completed_at' => now(),
            ]);
        }

        $this->actingAs($user)
            ->get(route('learn'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Learn/Map')
                ->has('units', 4)
                ->where('units.0.passed_count', 3)
                ->where('units.0.lesson_count', 3)
                ->where('units.0.lessons.0.status', 'passed')
                ->where('units.0.lessons.1.status', 'passed')
                ->where('units.0.lessons.2.status', 'passed')
                ->where('units.1.passed_count', 0)
                ->where('units.1.lesson_count', 1)
                ->where('units.1.lessons.0.id', $unitTwoFirstLesson->id)
                ->where('units.1.lessons.0.status', 'unlocked')
                ->where('units.0.lessons.0.best_accuracy', 87.5)
                ->where('summary.daily.completed', 3)
                ->where('summary.active_lesson.id', $unitTwoFirstLesson->id));
    }

    public function test_learning_map_counts_only_passes_from_today_and_keeps_the_best_accuracy(): void
    {
        $this->seed([UnitSeeder::class, SampleContentSeeder::class]);

        $user = User::factory()->learner()->create();
        $lessons = Unit::query()->where('position', 1)->firstOrFail()->lessons()->orderBy('position')->limit(2)->get();
        $yesterday = $lessons[0];
        $today = $lessons[1];

        LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $yesterday->id,
            'attempt_number' => 1,
            'total_questions' => 4,
            'correct_count' => 4,
            'accuracy' => 100,
            'passed' => true,
            'xp_earned' => 20,
            'translation_open_count' => 0,
            'started_at' => now('Asia/Jakarta')->startOfDay()->subSecond()->utc(),
            'completed_at' => now('Asia/Jakarta')->startOfDay()->subSecond()->utc(),
        ]);

        foreach ([40, 90] as $index => $accuracy) {
            LessonAttempt::query()->create([
                'user_id' => $user->id,
                'lesson_id' => $today->id,
                'attempt_number' => $index + 1,
                'total_questions' => 10,
                'correct_count' => (int) ($accuracy / 10),
                'accuracy' => $accuracy,
                'passed' => $accuracy >= 70,
                'xp_earned' => 0,
                'translation_open_count' => 0,
                'started_at' => now(),
                'completed_at' => now(),
            ]);
        }

        $this->actingAs($user)
            ->get(route('learn'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.daily.completed', 1)
                ->where('units.0.lessons.0.best_accuracy', 100)
                ->where('units.0.lessons.1.best_accuracy', 90));
    }

    public function test_learning_map_counts_daily_goal_correctly_when_app_timezone_is_jakarta_and_syncs_with_daily_activity(): void
    {
        config(['app.timezone' => 'Asia/Jakarta']);
        date_default_timezone_set('Asia/Jakarta');

        try {
            $this->travelTo('2026-12-01 21:00:00');
            $this->seed([UnitSeeder::class, SampleContentSeeder::class]);

            $user = User::factory()->learner()->create(['daily_goal' => 2]);
            $firstLesson = Unit::query()->where('position', 1)->firstOrFail()->lessons()->orderBy('position')->firstOrFail();

            LessonAttempt::query()->create([
                'user_id' => $user->id,
                'lesson_id' => $firstLesson->id,
                'attempt_number' => 1,
                'total_questions' => 8,
                'correct_count' => 8,
                'accuracy' => 100,
                'passed' => true,
                'xp_earned' => 46,
                'translation_open_count' => 0,
                'started_at' => now(),
                'completed_at' => now(),
            ]);

            $this->actingAs($user)
                ->get(route('learn'))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('summary.daily.completed', 1)
                    ->where('summary.daily.goal', 2));
        } finally {
            config(['app.timezone' => 'UTC']);
            date_default_timezone_set('UTC');
        }
    }
}
