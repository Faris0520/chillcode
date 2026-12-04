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

        $summary = app(AdminStatisticsService::class)->summary();

        return [
            Stat::make('Total Learner', number_format($summary['total_learners']))
                ->description('Pengguna dengan peran learner')
                ->icon(Heroicon::OutlinedUsers),
            Stat::make('Learner Aktif (7 Hari)', number_format($summary['active_learners_7d']))
                ->description('Memiliki aktivitas harian dalam 7 hari terakhir')
                ->icon(Heroicon::OutlinedFire),
            Stat::make('Materi Diselesaikan', number_format($summary['completed_lessons_total']))
                ->description(number_format($summary['completed_lessons_unique']).' unik user-materi')
                ->icon(Heroicon::OutlinedCheckCircle),
        ];
    }
}
