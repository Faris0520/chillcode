<?php

namespace Tests\Feature;

use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class LessonAttemptPolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_answer_and_complete_an_open_attempt(): void
    {
        $owner = User::factory()->learner()->create();
        $attempt = $this->attemptFor($owner);

        $gate = Gate::forUser($owner);

        $this->assertTrue($gate->allows('answer', $attempt));
        $this->assertTrue($gate->allows('complete', $attempt));
        $this->assertTrue($gate->allows('openTranslation', $attempt));
    }

    public function test_another_user_cannot_answer_or_complete_an_attempt(): void
    {
        $owner = User::factory()->learner()->create();
        $other = User::factory()->learner()->create();
        $attempt = $this->attemptFor($owner);

        $gate = Gate::forUser($other);

        $this->assertFalse($gate->allows('answer', $attempt));
        $this->assertFalse($gate->allows('complete', $attempt));
        $this->assertFalse($gate->allows('openTranslation', $attempt));
    }

    public function test_owner_can_complete_but_cannot_answer_a_finished_attempt(): void
    {
        $owner = User::factory()->learner()->create();
        $attempt = $this->attemptFor($owner);
        $attempt->forceFill(['completed_at' => now()])->save();

        $gate = Gate::forUser($owner);

        $this->assertFalse($gate->allows('answer', $attempt->refresh()));
        $this->assertFalse($gate->allows('complete', $attempt));
        $this->assertFalse($gate->allows('openTranslation', $attempt));
    }

    private function attemptFor(User $user): LessonAttempt
    {
        $lesson = Lesson::factory()->create();

        return LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => 1,
            'total_questions' => 1,
            'started_at' => now(),
        ]);
    }
}
