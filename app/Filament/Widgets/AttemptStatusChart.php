<?php

namespace App\Filament\Widgets;

use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\ChartWidget;

class AttemptStatusChart extends ChartWidget
{
    protected static ?int $sort = 2;

    protected ?string $pollingInterval = null;

    protected int|string|array $columnSpan = [
        'default' => 'full',
        'md' => 1,
        'xl' => 4,
    ];

    protected ?string $heading = 'Status Percobaan Materi';

    protected ?string $maxHeight = '272px';

    protected ?string $emptyStateHeading = 'Belum ada percobaan selesai';

    protected ?string $emptyStateDescription = 'Grafik kelulusan muncul setelah learner menyelesaikan minimal satu materi.';

    protected string|\BackedEnum|null $emptyStateIcon = Heroicon::OutlinedChartPie;

    /**
     * @var array{
     *     total_attempts: int,
     *     passed_count: int,
     *     failed_count: int,
     *     pass_rate: float,
     *     average_accuracy: float,
     *     units_count: int,
     *     lessons_count: int,
     *     questions_count: int,
     *     terms_count: int,
     * }|null
     */
    private ?array $breakdown = null;

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    public function getDescription(): ?string
    {
        $breakdown = $this->getBreakdown();

        if ($breakdown['total_attempts'] === 0) {
            return 'Perbandingan percobaan lulus dan belum lulus.';
        }

        return sprintf(
            'Tingkat kelulusan %s%% dari %s percobaan selesai.',
            number_format($breakdown['pass_rate'], 1),
            number_format($breakdown['total_attempts']),
        );
    }

    protected function getType(): string
    {
        return 'doughnut';
    }

    public function isEmpty(): bool
    {
        return ! static::canView() || $this->getBreakdown()['total_attempts'] === 0;
    }

    /**
     * @return array<string, mixed>
     */
    protected function getData(): array
    {
        if (! static::canView()) {
            return [];
        }

        $breakdown = $this->getBreakdown();

        if ($breakdown['total_attempts'] === 0) {
            return [];
        }

        return [
            'labels' => [
                'Lulus ('.number_format($breakdown['passed_count']).')',
                'Belum Lulus ('.number_format($breakdown['failed_count']).')',
            ],
            'datasets' => [
                [
                    'label' => 'Percobaan',
                    'data' => [
                        $breakdown['passed_count'],
                        $breakdown['failed_count'],
                    ],
                    'backgroundColor' => [
                        '#22C55E',
                        '#EF4444',
                    ],
                    'borderColor' => [
                        '#151C26',
                        '#151C26',
                    ],
                    'borderWidth' => 3,
                    'hoverOffset' => 4,
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function getOptions(): array
    {
        return [
            'cutout' => '72%',
            'plugins' => [
                'legend' => [
                    'display' => true,
                    'position' => 'bottom',
                    'labels' => [
                        'usePointStyle' => true,
                        'pointStyle' => 'circle',
                        'padding' => 16,
                    ],
                ],
            ],
            'scales' => [
                'x' => ['display' => false],
                'y' => ['display' => false],
            ],
        ];
    }

    /**
     * @return array{
     *     total_attempts: int,
     *     passed_count: int,
     *     failed_count: int,
     *     pass_rate: float,
     *     average_accuracy: float,
     *     units_count: int,
     *     lessons_count: int,
     *     questions_count: int,
     *     terms_count: int,
     * }
     */
    private function getBreakdown(): array
    {
        return $this->breakdown ??= app(AdminStatisticsService::class)->attemptOutcomeBreakdown();
    }
}
