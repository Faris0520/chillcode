<?php

namespace App\Filament\Widgets;

use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\ChartWidget;

class LearningActivityChart extends ChartWidget
{
    protected static ?int $sort = 3;

    protected ?string $pollingInterval = null;

    public ?string $filter = '14';

    protected int|string|array $columnSpan = [
        'default' => 'full',
        'md' => 1,
        'xl' => 8,
    ];

    protected ?string $heading = 'Aktivitas Belajar Harian';

    protected ?string $maxHeight = '272px';

    protected ?string $emptyStateHeading = 'Belum ada aktivitas pada rentang ini';

    protected ?string $emptyStateDescription = 'Grafik terisi otomatis saat learner menyelesaikan materi atau sesi review.';

    protected string|\BackedEnum|null $emptyStateIcon = Heroicon::OutlinedChartBar;

    /**
     * @var array<int, array{
     *     labels: list<string>,
     *     dates: list<string>,
     *     lessons_passed: list<int>,
     *     reviews_completed: list<int>,
     *     xp_earned: list<int>,
     *     total_lessons_passed: int,
     *     total_reviews_completed: int,
     *     total_xp_earned: int,
     * }>
     */
    private array $trendCache = [];

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    /**
     * @return array<string, string>
     */
    protected function getFilters(): ?array
    {
        return [
            '7' => '7 Hari',
            '14' => '14 Hari',
            '30' => '30 Hari',
        ];
    }

    public function getDescription(): ?string
    {
        $trend = $this->getTrend();

        return sprintf(
            '%s materi lulus, %s sesi review, dan %s XP dalam %d hari terakhir (WIB).',
            number_format($trend['total_lessons_passed']),
            number_format($trend['total_reviews_completed']),
            number_format($trend['total_xp_earned']),
            $this->resolveDays(),
        );
    }

    protected function getType(): string
    {
        return 'bar';
    }

    public function isEmpty(): bool
    {
        if (! static::canView()) {
            return true;
        }

        $trend = $this->getTrend();

        return ($trend['total_lessons_passed'] + $trend['total_reviews_completed']) === 0;
    }

    /**
     * @return array<string, mixed>
     */
    protected function getData(): array
    {
        if (! static::canView()) {
            return [];
        }

        $trend = $this->getTrend();

        if (($trend['total_lessons_passed'] + $trend['total_reviews_completed']) === 0) {
            return [];
        }

        return [
            'labels' => $trend['labels'],
            'datasets' => [
                [
                    'label' => 'Materi Lulus',
                    'data' => $trend['lessons_passed'],
                    'backgroundColor' => '#6366F1',
                    'borderColor' => '#6366F1',
                    'borderRadius' => 6,
                    'maxBarThickness' => 20,
                ],
                [
                    'label' => 'Review Selesai',
                    'data' => $trend['reviews_completed'],
                    'backgroundColor' => '#38BDF8',
                    'borderColor' => '#38BDF8',
                    'borderRadius' => 6,
                    'maxBarThickness' => 20,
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
                'x' => [
                    'grid' => [
                        'display' => false,
                    ],
                ],
                'y' => [
                    'beginAtZero' => true,
                    'ticks' => [
                        'precision' => 0,
                    ],
                ],
            ],
        ];
    }

    private function resolveDays(): int
    {
        return match ($this->filter) {
            '7' => 7,
            '30' => 30,
            default => 14,
        };
    }

    /**
     * @return array{
     *     labels: list<string>,
     *     dates: list<string>,
     *     lessons_passed: list<int>,
     *     reviews_completed: list<int>,
     *     xp_earned: list<int>,
     *     total_lessons_passed: int,
     *     total_reviews_completed: int,
     *     total_xp_earned: int,
     * }
     */
    private function getTrend(): array
    {
        $days = $this->resolveDays();

        return $this->trendCache[$days] ??= app(AdminStatisticsService::class)->dailyLearningTrend($days);
    }
}
