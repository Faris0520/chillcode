<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\LearnerResource;
use App\Filament\Resources\LessonResource;
use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Widgets\Widget;
use Illuminate\Support\Collection;

class RecentAttemptsWidget extends Widget
{
    protected static ?int $sort = 3;

    protected int|string|array $columnSpan = [
        'default' => 'full',
        'lg' => 3,
    ];

    protected string $view = 'filament.widgets.recent-attempts-widget';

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
                'attempts' => collect(),
                'totalAttempts' => 0,
            ];
        }

        $service = app(AdminStatisticsService::class);
        $breakdown = $service->attemptOutcomeBreakdown();

        /** @var Collection<int, array<string, mixed>> $attempts */
        $attempts = $service->recentLessonAttempts(5)->map(static function (array $attempt): array {
            $attempt['lesson_url'] = LessonResource::getUrl('edit', ['record' => $attempt['lesson_id']]);
            $attempt['learner_url'] = LearnerResource::getUrl('view', ['record' => $attempt['user_id']]);

            return $attempt;
        });

        return [
            'attempts' => $attempts,
            'totalAttempts' => $breakdown['total_attempts'],
        ];
    }
}
