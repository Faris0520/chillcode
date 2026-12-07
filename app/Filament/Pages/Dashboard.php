<?php

namespace App\Filament\Pages;

use App\Filament\Resources\LessonResource;
use App\Filament\Resources\TermResource;
use App\Filament\Resources\UnitResource;
use App\Filament\Widgets\AttemptStatusChart;
use App\Filament\Widgets\HardestLessons;
use App\Filament\Widgets\LearningActivityChart;
use App\Filament\Widgets\RecentAttemptsWidget;
use App\Filament\Widgets\StatsSummary;
use App\Filament\Widgets\UnitPerformanceWidget;
use Filament\Actions\Action;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Livewire\Attributes\Url;
use UnitEnum;

class Dashboard extends BaseDashboard
{
    protected static string|UnitEnum|null $navigationGroup = 'Umum';

    protected static ?string $navigationLabel = 'Dashboard';

    #[Url(as: 'tab')]
    public string $activeTab = 'overview';

    public function getHeading(): string
    {
        return 'Dashboard';
    }

    /**
     * @return int|array<string, ?int>
     */
    public function getColumns(): int|array
    {
        return [
            'default' => 1,
            'lg' => 7,
        ];
    }

    public function content(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Tampilan Dashboard')
                    ->contained(false)
                    ->livewireProperty('activeTab')
                    ->tabPanels(false)
                    ->tabs([
                        'overview' => Tab::make('Ringkasan'),
                        'analytics' => Tab::make('Analitik'),
                    ]),
                Grid::make($this->getColumns())
                    ->schema(fn (): array => $this->getWidgetsSchemaComponents(
                        $this->activeTab === 'analytics'
                            ? [
                                UnitPerformanceWidget::class,
                                AttemptStatusChart::class,
                            ]
                            : [
                                StatsSummary::class,
                                LearningActivityChart::class,
                                RecentAttemptsWidget::class,
                                HardestLessons::class,
                            ],
                    )),
            ]);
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
            Action::make('manageLessons')
                ->label('Kelola Materi')
                ->icon(Heroicon::OutlinedBookOpen)
                ->color('gray')
                ->url(LessonResource::getUrl('index')),
            Action::make('manageTerms')
                ->label('Kelola Kamus')
                ->icon(Heroicon::OutlinedLanguage)
                ->color('gray')
                ->url(TermResource::getUrl('index')),
        ];
    }
}
