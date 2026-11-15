<?php

namespace Tests\Feature;

use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class LessonPolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_access_and_complete_follow_sequential_lesson_progress(): void
    {
        $unit = Unit::factory()->create(['position' => 1]);
        $lessons = Lesson::factory()->count(3)->sequence(
            ['position' => 1],
            ['position' => 2],
            ['position' => 3],
        )->for($unit)->create();
        $user = User::factory()->learner()->create();

        $gate = Gate::forUser($user);

        $this->assertTrue($gate->allows('access', $lessons[0]));
        $this->assertTrue($gate->allows('complete', $lessons[0]));
        $this->assertFalse($gate->allows('access', $lessons[1]));
        $this->assertFalse($gate->allows('complete', $lessons[1]));
        $this->assertFalse($gate->allows('access', $lessons[2]));
        $this->assertFalse($gate->allows('complete', $lessons[2]));

        $this->recordPass($user, $lessons[0]);

        $gate = Gate::forUser($user);

        $this->assertTrue($gate->allows('access', $lessons[0]));
        $this->assertTrue($gate->allows('complete', $lessons[0]));
        $this->assertTrue($gate->allows('access', $lessons[1]));
        $this->assertTrue($gate->allows('complete', $lessons[1]));
        $this->assertFalse($gate->allows('access', $lessons[2]));
        $this->assertFalse($gate->allows('complete', $lessons[2]));
    }

    private function recordPass(User $user, Lesson $lesson): void
    {
        LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 4,
            'correct_count' => 4,
            'accuracy' => 100,
            'passed' => true,
            'xp_earned' => 40,
            'started_at' => now(),
            'completed_at' => now(),
        ]);
    }
}
