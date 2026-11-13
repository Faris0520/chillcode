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
        $this->withoutVite();
        $this->seed([UnitSeeder::class, SampleContentSeeder::class]);

        $user = User::factory()->learner()->create();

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
                ->where('units.0.lessons.1.status', 'locked')
                ->where('units.0.lessons.2.status', 'locked'));
    }

    public function test_learning_map_reflects_passed_lessons_and_unlocks_next_unit(): void
    {
        $this->withoutVite();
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
                ->where('units.1.lessons.0.status', 'unlocked'));
    }
}
