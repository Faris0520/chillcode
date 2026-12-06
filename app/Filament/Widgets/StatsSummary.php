<?php

namespace App\Filament\Widgets;

use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsSummary extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected ?string $pollingInterval = null;

    protected int|array|null $columns = [
        'default' => 1,
        'sm' => 2,
        'xl' => 4,
    ];

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    /**
     * @return array<Stat>
     */
    protected function getStats(): array
    {
        if (! static::canView()) {
            return [];
        }

        $service = app(AdminStatisticsService::class);
        $summary = $service->summary();
        $breakdown = $service->attemptOutcomeBreakdown();

        $activeShare = $summary['total_learners'] > 0
            ? round(($summary['active_learners_7d'] / $summary['total_learners']) * 100, 1)
            : 0.0;

        $accuracyValue = $breakdown['total_attempts'] > 0
            ? number_format($breakdown['average_accuracy'], 1).'%'
            : '0.0%';

        return [
            Stat::make('Total Learner', number_format($summary['total_learners']))
                ->description('Pengguna dengan peran learner')
                ->icon(Heroicon::OutlinedUsers),
            Stat::make('Learner Aktif (7 Hari)', number_format($summary['active_learners_7d']))
                ->description(
                    $summary['total_learners'] > 0
                        ? number_format($activeShare, 1).'% dari total learner (7 hari WIB)'
                        : 'Memiliki aktivitas harian dalam 7 hari terakhir'
                )
                ->icon(Heroicon::OutlinedFire),
            Stat::make('Materi Diselesaikan', number_format($summary['completed_lessons_total']))
                ->description(number_format($summary['completed_lessons_unique']).' unik user-materi')
                ->icon(Heroicon::OutlinedCheckCircle),
            Stat::make('Rata-rata Akurasi', $accuracyValue)
                ->description(sprintf(
                    '%s unit, %s materi, %s soal',
                    number_format($breakdown['units_count']),
                    number_format($breakdown['lessons_count']),
                    number_format($breakdown['questions_count']),
                ))
                ->icon(Heroicon::OutlinedAcademicCap),
        ];
    }
}
