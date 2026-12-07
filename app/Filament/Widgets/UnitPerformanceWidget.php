<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\LessonResource;
use App\Filament\Resources\UnitResource;
use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Widgets\Widget;
use Illuminate\Support\Collection;

class UnitPerformanceWidget extends Widget
{
    protected static ?int $sort = 1;

    protected int|string|array $columnSpan = [
        'default' => 'full',
        'lg' => 4,
    ];

    protected string $view = 'filament.widgets.unit-performance-widget';

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    protected function getViewData(): array
    {
        if (! static::canView()) {
            return [
                'units' => collect(),
                'createUnitUrl' => UnitResource::getUrl('create'),
            ];
        }

        /** @var Collection<int, array<string, mixed>> $units */
        $units = app(AdminStatisticsService::class)
            ->unitPerformanceBreakdown()
            ->map(static function (array $unit): array {
                $unit['edit_url'] = UnitResource::getUrl('edit', ['record' => $unit['unit_id']]);
                $unit['lessons_url'] = LessonResource::getUrl('index', [
                    'filters' => [
                        'unit_id' => ['value' => $unit['unit_id']],
                    ],
                ]);

                return $unit;
            });

        return [
            'units' => $units,
            'createUnitUrl' => UnitResource::getUrl('create'),
        ];
    }
}
