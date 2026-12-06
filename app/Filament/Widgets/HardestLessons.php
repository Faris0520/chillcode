<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\LessonResource;
use App\Models\User;
use App\Services\AdminStatisticsService;
use Filament\Actions\Action;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Support\Collection;

class HardestLessons extends TableWidget
{
    protected static ?int $sort = 4;

    protected int|string|array $columnSpan = 'full';

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    public function table(Table $table): Table
    {
        return $table
            ->heading('5 Materi Tersulit')
            ->description('Materi dengan minimal 3 percobaan selesai, diurutkan dari tingkat kegagalan tertinggi.')
            ->records(function (): Collection {
                if (! static::canView()) {
                    return collect();
                }

                return app(AdminStatisticsService::class)
                    ->hardestLessons()
                    ->keyBy('lesson_id');
            })
            ->columns([
                TextColumn::make('unit_title')
                    ->label('Unit')
                    ->color('gray'),
                TextColumn::make('lesson_title')
                    ->label('Materi')
                    ->weight(FontWeight::Medium),
                TextColumn::make('attempts_count')
                    ->label('Jumlah Percobaan')
                    ->fontFamily(FontFamily::Mono)
                    ->formatStateUsing(static fn (int|string $state): string => number_format((int) $state))
                    ->alignEnd(),
                TextColumn::make('failure_rate')
                    ->label('% Gagal')
                    ->badge()
                    ->fontFamily(FontFamily::Mono)
                    ->color(static fn (float|int|string $state): string => match (true) {
                        (float) $state >= 50 => 'danger',
                        (float) $state >= 30 => 'warning',
                        default => 'success',
                    })
                    ->formatStateUsing(static fn (float|int|string $state): string => number_format((float) $state, 2).'%')
                    ->alignEnd(),
                TextColumn::make('average_accuracy')
                    ->label('Rata-rata Akurasi')
                    ->fontFamily(FontFamily::Mono)
                    ->formatStateUsing(static fn (float|int|string $state): string => number_format((float) $state, 2).'%')
                    ->alignEnd(),
            ])
            ->recordActions([
                Action::make('review')
                    ->label('Tinjau')
                    ->icon(Heroicon::OutlinedPencilSquare)
                    ->color('primary')
                    ->url(static fn (array $record): string => LessonResource::getUrl('edit', ['record' => $record['lesson_id']])),
            ])
            ->paginated(false)
            ->emptyStateIcon(Heroicon::OutlinedAcademicCap)
            ->emptyStateHeading('Belum ada data materi tersulit')
            ->emptyStateDescription('Statistik muncul setelah ada materi dengan minimal 3 percobaan selesai.');
    }
}
