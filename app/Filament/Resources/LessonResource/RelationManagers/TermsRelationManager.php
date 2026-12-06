<?php

namespace App\Filament\Resources\LessonResource\RelationManagers;

use Filament\Actions\AttachAction;
use Filament\Actions\DetachAction;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TermsRelationManager extends RelationManager
{
    protected static string $relationship = 'terms';

    protected static ?string $title = 'Daftar Istilah';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('term')
            ->columns([
                TextColumn::make('term')
                    ->label('Istilah')
                    ->fontFamily(FontFamily::Mono)
                    ->weight(FontWeight::Medium)
                    ->searchable()
                    ->sortable(),
                TextColumn::make('meaning')
                    ->label('Arti')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('definition')
                    ->label('Definisi')
                    ->color('gray')
                    ->limit(60),
            ])
            ->defaultSort('term')
            ->emptyStateHeading('Belum ada istilah terhubung')
            ->emptyStateDescription('Tautkan istilah teknis yang muncul pada materi ini.')
            ->headerActions([
                AttachAction::make()
                    ->preloadRecordSelect(),
            ])
            ->recordActions([
                DetachAction::make(),
            ]);
    }
}
