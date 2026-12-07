<?php

namespace Tests\Feature\Filament;

use App\Filament\Resources\LearnerResource;
use App\Filament\Resources\LearnerResource\Pages\ListLearners;
use App\Filament\Resources\LearnerResource\Pages\ViewLearner;
use App\Filament\Resources\LearnerResource\RelationManagers\LessonAttemptsRelationManager;
use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class LearnerResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_learner_cannot_open_the_learner_page(): void
    {
        $learner = User::factory()->learner()->create();

        $this->actingAs($learner)
            ->get(LearnerResource::getUrl('index'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(LearnerResource::getUrl('view', ['record' => $learner]))
            ->assertForbidden();
    }

    public function test_admin_sees_learners_with_activity_streak_and_distinct_passed_lessons(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Admin Tersembunyi']);
        $active = User::factory()->learner()->create([
            'name' => 'Rani Putri',
            'current_streak' => 4,
        ]);
        $idle = User::factory()->learner()->create([
            'name' => 'Budi Santoso',
            'current_streak' => 0,
        ]);
        $attemptOnly = User::factory()->learner()->create([
            'name' => 'Sari Lesson',
            'current_streak' => 1,
        ]);
        $unit = Unit::factory()->create(['position' => 1]);
        $firstLesson = Lesson::factory()->for($unit)->create(['title' => 'Print Output', 'position' => 1]);
        $secondLesson = Lesson::factory()->for($unit)->create(['title' => 'Variables', 'position' => 2]);

        $this->recordAttempt($active, $firstLesson, passed: true, completedAt: '2026-12-01 02:00:00');
        $this->recordAttempt($active, $firstLesson, passed: true, attemptNumber: 2, completedAt: '2026-12-01 03:00:00');
        $this->recordAttempt($active, $secondLesson, passed: false, completedAt: '2026-12-01 04:00:00');
        $this->recordAttempt($attemptOnly, $firstLesson, passed: true, completedAt: '2026-10-15 03:00:00');
        DailyActivity::query()->create([
            'user_id' => $active->id,
            'date' => '2026-11-01',
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 30,
            'goal_reached' => false,
        ]);
        DailyActivity::query()->create([
            'user_id' => $active->id,
            'date' => '2026-12-04',
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 30,
            'goal_reached' => false,
        ]);

        $latest = CarbonImmutable::parse('2026-12-04')->timezone('Asia/Jakarta')->locale('id')->isoFormat('D MMM YYYY');
        $older = CarbonImmutable::parse('2026-11-01')->timezone('Asia/Jakarta')->locale('id')->isoFormat('D MMM YYYY');
        $attemptDay = CarbonImmutable::parse('2026-10-15 03:00:00')->timezone('Asia/Jakarta')->locale('id')->isoFormat('D MMM YYYY');

        Livewire::actingAs($admin)
            ->test(ListLearners::class)
            ->assertCanSeeTableRecords([$idle, $active, $attemptOnly], inOrder: true)
            ->assertCanNotSeeTableRecords([$admin])
            ->assertSee($latest)
            ->assertSee($attemptDay)
            ->assertDontSee($older)
            ->assertSee('Belum ada aktivitas')
            ->assertTableColumnStateSet('current_streak', 4, record: $active)
            ->assertTableColumnStateSet('lessons_passed_count', 1, record: $active)
            ->assertTableColumnStateSet('lessons_passed_count', 0, record: $idle);

        $this->actingAs($admin)
            ->get(LearnerResource::getUrl('view', ['record' => $admin]))
            ->assertNotFound();
    }

    public function test_view_page_lists_finished_attempts_and_hides_unfinished_ones(): void
    {
        $admin = User::factory()->admin()->create();
        $learner = User::factory()->learner()->create(['name' => 'Rani Putri']);
        $unit = Unit::factory()->create(['position' => 1]);
        $passedLesson = Lesson::factory()->for($unit)->create(['title' => 'Print Output', 'position' => 1]);
        $failedLesson = Lesson::factory()->for($unit)->create(['title' => 'Variables', 'position' => 2]);
        $openLesson = Lesson::factory()->for($unit)->create(['title' => 'Masih Dikerjakan', 'position' => 3]);

        $this->recordAttempt($learner, $passedLesson, passed: true);
        $this->recordAttempt($learner, $failedLesson, passed: false);
        $this->recordAttempt($learner, $openLesson, passed: false, completed: false);

        Livewire::actingAs($admin)
            ->test(ViewLearner::class, ['record' => $learner->getRouteKey()])
            ->assertSee('Rani Putri')
            ->assertSeeLivewire(LessonAttemptsRelationManager::class)
            ->assertDontSee('password');

        Livewire::actingAs($admin)
            ->test(LessonAttemptsRelationManager::class, [
                'ownerRecord' => $learner,
                'pageClass' => ViewLearner::class,
            ])
            ->assertSee('Print Output')
            ->assertSee('Variables')
            ->assertSee('Lulus')
            ->assertSee('Belum lulus')
            ->assertDontSee('Masih Dikerjakan');
    }

    private function recordAttempt(
        User $user,
        Lesson $lesson,
        bool $passed,
        int $attemptNumber = 1,
        bool $completed = true,
        ?string $completedAt = null,
    ): void {
        LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => 4,
            'correct_count' => $passed ? 4 : 1,
            'accuracy' => $passed ? 100 : 25,
            'passed' => $passed,
            'xp_earned' => $passed ? 30 : 0,
            'translation_open_count' => 0,
            'started_at' => '2026-12-01 01:00:00',
            'completed_at' => $completed ? ($completedAt ?? '2026-12-01 02:00:00') : null,
        ]);
    }
}
