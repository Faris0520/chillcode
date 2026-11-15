<?php

namespace Tests\Unit;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ProgressServiceTest extends TestCase
{
    use RefreshDatabase;

    private ProgressService $progressService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->progressService = new ProgressService;
    }

    public function test_new_user_only_has_first_lesson_of_first_unit_unlocked(): void
    {
        [$unitOne, $unitTwo] = $this->seedTwoUnitsWithLessons();
        $user = User::factory()->learner()->create();

        DB::enableQueryLog();
        $statuses = $this->progressService->lessonStatus($user);
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertLessThanOrEqual(2, count($queries));

        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();
        $unitTwoLessons = $unitTwo->lessons()->orderBy('position')->get();

        $this->assertSame(LessonStatus::Unlocked, $statuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitOneLessons[1]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitOneLessons[2]->id));

        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[0]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[1]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[2]->id));

        $this->assertTrue($this->progressService->canAccess($user, $unitOneLessons[0]));
        $this->assertFalse($this->progressService->canAccess($user, $unitOneLessons[1]));
        $this->assertFalse($this->progressService->canAccess($user, $unitTwoLessons[0]));
    }

    public function test_passing_first_lesson_unlocks_second_lesson(): void
    {
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $user = User::factory()->learner()->create();
        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();

        $this->createAttempt($user, $unitOneLessons[0], passed: true);

        $statuses = $this->progressService->lessonStatus($user);

        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Unlocked, $statuses->get($unitOneLessons[1]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitOneLessons[2]->id));

        $this->assertTrue($this->progressService->canAccess($user, $unitOneLessons[0]));
        $this->assertTrue($this->progressService->canAccess($user, $unitOneLessons[1]));
        $this->assertFalse($this->progressService->canAccess($user, $unitOneLessons[2]));
    }

    public function test_passing_last_lesson_of_unit_one_unlocks_first_lesson_of_unit_two(): void
    {
        [$unitOne, $unitTwo] = $this->seedTwoUnitsWithLessons();
        $user = User::factory()->learner()->create();

        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();
        $unitTwoLessons = $unitTwo->lessons()->orderBy('position')->get();

        foreach ($unitOneLessons as $lesson) {
            $this->createAttempt($user, $lesson, passed: true);
        }

        $statuses = $this->progressService->lessonStatus($user);

        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[1]->id));
        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[2]->id));

        $this->assertSame(LessonStatus::Unlocked, $statuses->get($unitTwoLessons[0]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[1]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[2]->id));

        $this->assertTrue($this->progressService->canAccess($user, $unitTwoLessons[0]));
        $this->assertFalse($this->progressService->canAccess($user, $unitTwoLessons[1]));
    }

    public function test_failed_or_incomplete_attempt_does_not_unlock_next_lesson(): void
    {
        [$unitOne] = $this->seedTwoUnitsWithLessons();
        $user = User::factory()->learner()->create();
        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();

        $this->createAttempt($user, $unitOneLessons[0], passed: false, attemptNumber: 1);
        $this->createAttempt($user, $unitOneLessons[0], passed: null, attemptNumber: 2);

        $statuses = $this->progressService->lessonStatus($user);

        $this->assertSame(LessonStatus::Unlocked, $statuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitOneLessons[1]->id));

        // Passing first, then failing a replay keeps Passed status and keeps lesson 2 unlocked
        $this->createAttempt($user, $unitOneLessons[0], passed: true, attemptNumber: 3);
        $this->createAttempt($user, $unitOneLessons[0], passed: false, attemptNumber: 4);

        $updatedStatuses = $this->progressService->lessonStatus($user);

        $this->assertSame(LessonStatus::Passed, $updatedStatuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Unlocked, $updatedStatuses->get($unitOneLessons[1]->id));
    }

    public function test_passing_a_later_lesson_before_the_previous_one_keeps_the_next_lesson_locked(): void
    {
        [$unitOne, $unitTwo] = $this->seedTwoUnitsWithLessons();
        $user = User::factory()->learner()->create();

        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();
        $unitTwoLessons = $unitTwo->lessons()->orderBy('position')->get();

        $this->createAttempt($user, $unitOneLessons[0], passed: true);
        $this->createAttempt($user, $unitOneLessons[2], passed: true);

        $statuses = $this->progressService->lessonStatus($user);

        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[0]->id));
        $this->assertSame(LessonStatus::Unlocked, $statuses->get($unitOneLessons[1]->id));
        $this->assertSame(LessonStatus::Passed, $statuses->get($unitOneLessons[2]->id));
        $this->assertSame(LessonStatus::Locked, $statuses->get($unitTwoLessons[0]->id));

        $this->assertTrue($this->progressService->canAccess($user, $unitOneLessons[2]));
        $this->assertFalse($this->progressService->canAccess($user, $unitTwoLessons[0]));
    }

    public function test_next_lesson_returns_next_in_unit_or_first_of_next_unit_or_null(): void
    {
        [$unitOne, $unitTwo] = $this->seedTwoUnitsWithLessons();

        $unitOneLessons = $unitOne->lessons()->orderBy('position')->get();
        $unitTwoLessons = $unitTwo->lessons()->orderBy('position')->get();

        $this->assertSame(
            $unitOneLessons[1]->id,
            $this->progressService->nextLesson($unitOneLessons[0])?->id,
        );

        $this->assertSame(
            $unitTwoLessons[0]->id,
            $this->progressService->nextLesson($unitOneLessons[2])?->id,
        );

        $this->assertNull($this->progressService->nextLesson($unitTwoLessons[2]));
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

    private function createAttempt(User $user, Lesson $lesson, ?bool $passed, int $attemptNumber = 1): LessonAttempt
    {
        return LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => 8,
            'correct_count' => $passed ? 6 : 4,
            'accuracy' => $passed === null ? null : ($passed ? 75.00 : 50.00),
            'passed' => $passed,
            'xp_earned' => $passed ? 32 : 0,
            'translation_open_count' => 0,
            'started_at' => now(),
            'completed_at' => $passed === null ? null : now(),
        ]);
    }
}
