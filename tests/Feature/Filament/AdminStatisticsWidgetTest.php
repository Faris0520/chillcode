<?php

namespace Tests\Feature\Filament;

use App\Filament\Widgets\AttemptStatusChart;
use App\Filament\Widgets\HardestLessons;
use App\Filament\Widgets\LearningActivityChart;
use App\Filament\Widgets\RecentAttemptsWidget;
use App\Filament\Widgets\StatsSummary;
use App\Filament\Widgets\UnitPerformanceWidget;
use App\Models\DailyActivity;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Livewire\Livewire;
use Tests\TestCase;

class AdminStatisticsWidgetTest extends TestCase
{
    use RefreshDatabase;

    public function test_learner_and_guest_cannot_access_admin_dashboard_or_view_statistics_widgets(): void
    {
        $learner = User::factory()->learner()->create();

        $this->assertFalse(StatsSummary::canView());
        $this->assertFalse(AttemptStatusChart::canView());
        $this->assertFalse(LearningActivityChart::canView());
        $this->assertFalse(RecentAttemptsWidget::canView());
        $this->assertFalse(UnitPerformanceWidget::canView());
        $this->assertFalse(HardestLessons::canView());

        $this->actingAs($learner)
            ->get('/admin')
            ->assertForbidden();

        $this->assertFalse(StatsSummary::canView());
        $this->assertFalse(AttemptStatusChart::canView());
        $this->assertFalse(LearningActivityChart::canView());
        $this->assertFalse(RecentAttemptsWidget::canView());
        $this->assertFalse(UnitPerformanceWidget::canView());
        $this->assertFalse(HardestLessons::canView());
    }

    public function test_admin_dashboard_renders_statistics_widgets(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Ringkasan')
            ->assertSee('Analitik')
            ->assertSeeLivewire(StatsSummary::class)
            ->assertSeeLivewire(LearningActivityChart::class)
            ->assertSeeLivewire(RecentAttemptsWidget::class)
            ->assertSeeLivewire(HardestLessons::class);

        $this->actingAs($admin)
            ->get('/admin?tab=analytics')
            ->assertOk()
            ->assertSeeLivewire(UnitPerformanceWidget::class)
            ->assertSeeLivewire(AttemptStatusChart::class);
    }

    public function test_stats_summary_widget_displays_learner_and_completion_metrics_for_admin(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $learnerOne = User::factory()->learner()->create();
        $learnerTwo = User::factory()->learner()->create();
        User::factory()->learner()->count(2)->create();

        DailyActivity::query()->create([
            'user_id' => $learnerOne->id,
            'date' => '2026-12-03',
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 36,
            'goal_reached' => true,
        ]);
        DailyActivity::query()->create([
            'user_id' => $learnerTwo->id,
            'date' => '2026-12-04',
            'lessons_passed' => 1,
            'reviews_completed' => 0,
            'xp_earned' => 30,
            'goal_reached' => true,
        ]);

        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1]);
        $lessonTwo = Lesson::factory()->for($unit)->create(['position' => 2]);

        // 5 total passed attempts across 3 unique (user, lesson) pairs.
        $this->recordAttempt($learnerOne, $lessonOne, 1, passed: true, accuracy: 87.50);
        $this->recordAttempt($learnerOne, $lessonOne, 2, passed: true, accuracy: 100.00);
        $this->recordAttempt($learnerOne, $lessonTwo, 1, passed: true, accuracy: 80.00);
        $this->recordAttempt($learnerTwo, $lessonOne, 1, passed: true, accuracy: 75.00);
        $this->recordAttempt($learnerTwo, $lessonOne, 2, passed: true, accuracy: 90.00);

        Livewire::actingAs($admin)
            ->test(StatsSummary::class)
            ->assertSeeInOrder([
                'Total Learner',
                '4',
                'Learner Aktif (7 Hari)',
                '2',
                'Materi Diselesaikan',
                '5',
                '3 unik user-materi',
            ]);
    }

    public function test_hardest_lessons_widget_displays_top_five_lessons_and_excludes_under_three_attempts(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $learner = User::factory()->learner()->create();

        $unit = Unit::factory()->create(['title' => 'Unit Percabangan', 'position' => 1]);

        $hardLesson = Lesson::factory()->for($unit)->create(['title' => 'If Else Sulit', 'position' => 1]);
        $mediumLesson = Lesson::factory()->for($unit)->create(['title' => 'For Loop Sedang', 'position' => 2]);
        $excludedLesson = Lesson::factory()->for($unit)->create(['title' => 'Materi Dua Percobaan', 'position' => 3]);

        // 3/3 failed -> 100.00%, avg accuracy 35.00%
        $this->recordAttempt($learner, $hardLesson, 1, passed: false, accuracy: 30.00);
        $this->recordAttempt($learner, $hardLesson, 2, passed: false, accuracy: 35.00);
        $this->recordAttempt($learner, $hardLesson, 3, passed: false, accuracy: 40.00);

        // 1/3 failed -> 33.33%, avg accuracy 70.00%
        $this->recordAttempt($learner, $mediumLesson, 1, passed: false, accuracy: 50.00);
        $this->recordAttempt($learner, $mediumLesson, 2, passed: true, accuracy: 80.00);
        $this->recordAttempt($learner, $mediumLesson, 3, passed: true, accuracy: 80.00);

        // Only 2 completed attempts -> excluded.
        $this->recordAttempt($learner, $excludedLesson, 1, passed: false, accuracy: 10.00);
        $this->recordAttempt($learner, $excludedLesson, 2, passed: false, accuracy: 20.00);

        Livewire::actingAs($admin)
            ->test(HardestLessons::class)
            ->assertSee('5 Materi Tersulit')
            ->assertSeeInOrder(['Unit', 'Materi', 'Jumlah Percobaan', '% Gagal', 'Rata-rata Akurasi'])
            ->assertSeeInOrder(['If Else Sulit', 'For Loop Sedang'])
            ->assertSee('Unit Percabangan')
            ->assertSee('100.00%')
            ->assertSee('35.00%')
            ->assertSee('33.33%')
            ->assertSee('70.00%')
            ->assertDontSee('Materi Dua Percobaan');
    }

    public function test_chart_widgets_render_empty_states_and_populated_data_with_period_filter(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $learner = User::factory()->learner()->create();

        Livewire::actingAs($admin)
            ->test(AttemptStatusChart::class)
            ->assertSee('Belum ada percobaan selesai');

        Livewire::actingAs($admin)
            ->test(LearningActivityChart::class)
            ->assertSee('Belum ada aktivitas pada rentang ini');

        $unit = Unit::factory()->create(['position' => 1]);
        $lesson = Lesson::factory()->for($unit)->create(['position' => 1]);
        $this->recordAttempt($learner, $lesson, 1, passed: true, accuracy: 90.00);
        $this->recordAttempt($learner, $lesson, 2, passed: false, accuracy: 40.00);

        DailyActivity::query()->create([
            'user_id' => $learner->id,
            'date' => '2026-12-04',
            'lessons_passed' => 1,
            'reviews_completed' => 2,
            'xp_earned' => 45,
            'goal_reached' => false,
        ]);

        Livewire::actingAs($admin)
            ->test(AttemptStatusChart::class)
            ->assertSee('Tingkat kelulusan 50.0% dari 2 percobaan selesai.');

        Livewire::actingAs($admin)
            ->test(LearningActivityChart::class)
            ->assertSee('1 materi lulus, 2 sesi review, dan 45 XP dalam 14 hari terakhir (WIB).')
            ->set('filter', '7')
            ->assertSee('1 materi lulus, 2 sesi review, dan 45 XP dalam 7 hari terakhir (WIB).');
    }

    public function test_recent_attempts_and_unit_performance_widgets_render_empty_and_populated_states(): void
    {
        $this->travelTo(Carbon::parse('2026-12-04 10:00:00', 'Asia/Jakarta'));

        $admin = User::factory()->admin()->create();
        $learner = User::factory()->learner()->create(['name' => 'Budi Santoso']);

        Livewire::actingAs($admin)
            ->test(RecentAttemptsWidget::class)
            ->assertSee('Belum ada aktivitas belajar');

        Livewire::actingAs($admin)
            ->test(UnitPerformanceWidget::class)
            ->assertSee('Belum ada unit kurikulum');

        $unit = Unit::factory()->create(['title' => 'Dasar Python', 'position' => 1]);
        $lesson = Lesson::factory()->for($unit)->create(['title' => 'Variabel', 'position' => 1]);
        $this->recordAttempt($learner, $lesson, 1, passed: true, accuracy: 87.50);

        Livewire::actingAs($admin)
            ->test(RecentAttemptsWidget::class)
            ->assertSee('Budi Santoso')
            ->assertSee('BS')
            ->assertSee('Variabel')
            ->assertSee('87.5%')
            ->assertSee('+30 XP');

        Livewire::actingAs($admin)
            ->test(UnitPerformanceWidget::class)
            ->assertSee('Unit 1: Dasar Python')
            ->assertSee('100.0% lulus');
    }

    private function recordAttempt(
        User $user,
        Lesson $lesson,
        int $attemptNumber,
        bool $passed,
        float $accuracy,
    ): void {
        LessonAttempt::query()->create([
            'user_id' => $user->id,
            'lesson_id' => $lesson->id,
            'attempt_number' => $attemptNumber,
            'total_questions' => 8,
            'correct_count' => (int) round(($accuracy / 100) * 8),
            'accuracy' => $accuracy,
            'passed' => $passed,
            'xp_earned' => $passed ? 30 : 0,
            'translation_open_count' => 0,
            'started_at' => now()->subMinutes(5),
            'completed_at' => now(),
        ]);
    }
}
