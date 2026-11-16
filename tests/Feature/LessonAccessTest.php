<?php

namespace Tests\Feature;

use App\Models\Lesson;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LessonAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guest_is_redirected_to_login_when_opening_a_lesson(): void
    {
        $lesson = Lesson::factory()->create();

        $this->get(route('lessons.show', $lesson))
            ->assertRedirect(route('login', absolute: false));
    }

    public function test_learner_cannot_open_a_locked_lesson(): void
    {
        $lessons = $this->lessonsInOrder();
        $learner = User::factory()->learner()->create();

        $this->actingAs($learner)
            ->get(route('lessons.show', $lessons[1]))
            ->assertRedirect(route('learn'))
            ->assertSessionHas('error', 'Materi ini masih terkunci. Selesaikan materi sebelumnya terlebih dahulu.');
    }

    public function test_learner_cannot_start_a_locked_lesson(): void
    {
        $lessons = $this->lessonsInOrder();
        $learner = User::factory()->learner()->create();

        $this->actingAs($learner)
            ->postJson(route('lessons.start', $lessons[1]))
            ->assertForbidden();

        $this->assertDatabaseCount('lesson_attempts', 0);
        $this->assertDatabaseCount('daily_activities', 0);
        $this->assertSame(0, $learner->refresh()->xp);
    }

    public function test_learner_can_open_the_unlocked_lesson(): void
    {
        $this->withoutVite();

        $lessons = $this->lessonsInOrder();
        $learner = User::factory()->learner()->create();

        $this->actingAs($learner)
            ->get(route('lessons.show', $lessons[0]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Lessons/Show')
                ->where('lesson.id', $lessons[0]->id));
    }

    /**
     * @return array{0: Lesson, 1: Lesson}
     */
    private function lessonsInOrder(): array
    {
        $unit = Unit::factory()->create(['position' => 1]);

        $lessons = Lesson::factory()->count(2)->sequence(
            ['position' => 1, 'title' => 'First lesson'],
            ['position' => 2, 'title' => 'Second lesson'],
        )->for($unit)->create();

        return [$lessons[0], $lessons[1]];
    }
}
