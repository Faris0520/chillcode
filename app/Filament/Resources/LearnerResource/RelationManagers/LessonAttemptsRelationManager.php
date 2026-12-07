<?php

namespace App\Filament\Resources\LearnerResource\RelationManagers;

use App\Filament\Resources\LessonResource;
use App\Models\LessonAttempt;
use App\Services\StreakService;
use Carbon\CarbonImmutable;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class LessonAttemptsRelationManager extends RelationManager
{
    protected static string $relationship = 'lessonAttempts';

    protected static ?string $title = 'Riwayat materi';

    public function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query): Builder => $query->whereNotNull('completed_at'))
            ->columns([
                TextColumn::make('completed_at')
                    ->label('Selesai')
                    ->formatStateUsing(fn (mixed $state): string => CarbonImmutable::parse((string) $state)
                        ->timezone(StreakService::TIMEZONE)
                        ->locale('id')
                        ->isoFormat('D MMM YYYY, HH:mm'))
                    ->sortable(),
                TextColumn::make('lesson.title')
                    ->label('Materi')
                    ->url(fn (LessonAttempt $record): ?string => $record->lesson_id
                        ? LessonResource::getUrl('edit', ['record' => $record->lesson_id])
                        : null),
                TextColumn::make('passed')
                    ->label('Hasil')
                    ->badge()
                    ->color(fn (bool $state): string => $state ? 'success' : 'gray')
                    ->formatStateUsing(fn (bool $state): string => $state ? 'Lulus' : 'Belum lulus'),
                TextColumn::make('accuracy')
                    ->label('Akurasi')
                    ->alignEnd()
                    ->formatStateUsing(fn (mixed $state): string => number_format((float) $state, 1).'%'),
            ])
            ->defaultSort('completed_at', 'desc')
            ->emptyStateHeading('Belum ada percobaan selesai')
            ->emptyStateDescription('Riwayat muncul setelah learner menyelesaikan materi.');
    }
}
