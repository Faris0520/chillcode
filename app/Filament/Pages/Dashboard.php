<?php

namespace App\Filament\Pages;

use App\Filament\Resources\LessonResource;
use App\Filament\Resources\UnitResource;
use Filament\Actions\Action;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Support\Icons\Heroicon;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationLabel = 'Dashboard';

    public function getHeading(): string
    {
        return 'Ringkasan Admin';
    }

    public function getSubheading(): string
    {
        return 'Pantau aktivitas belajar, tingkat kelulusan, dan materi yang perlu ditinjau.';
    }

    /**
     * @return int|array<string, ?int>
     */
    public function getColumns(): int|array
    {
        return [
            'default' => 1,
            'md' => 2,
            'xl' => 12,
        ];
    }

    /**
     * @return array<Action>
     */
    protected function getHeaderActions(): array
    {
        return [
            Action::make('manageUnits')
                ->label('Kelola Unit')
                ->icon(Heroicon::OutlinedRectangleStack)
                ->color('gray')
                ->url(UnitResource::getUrl('index')),
            Action::make('createLesson')
                ->label('Tambah Materi')
                ->icon(Heroicon::OutlinedPlus)
                ->url(LessonResource::getUrl('create')),
        ];
    }
}
