<?php

namespace App\Filament\Resources\LessonResource\RelationManagers;

use App\Filament\Resources\TermResource;
use Filament\Actions\AttachAction;
use Filament\Actions\CreateAction;
use Filament\Actions\DetachAction;
use Filament\Forms\Components\Select;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TermsRelationManager extends RelationManager
{
    protected static string $relationship = 'terms';

    protected static ?string $title = 'Daftar Istilah';

    protected static ?string $modelLabel = 'istilah';

    public function form(Schema $schema): Schema
    {
        return $schema->components(TermResource::formFields(withLessons: false));
    }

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
            ->emptyStateDescription('Buat istilah baru atau tautkan istilah yang sudah ada di kamus.')
            ->emptyStateActions([
                CreateAction::make()
                    ->label('Buat istilah')
                    ->createAnother(false),
            ])
            ->headerActions([
                CreateAction::make()
                    ->label('Buat istilah')
                    ->createAnother(false),
                AttachAction::make()
                    ->label('Tautkan yang sudah ada')
                    ->preloadRecordSelect()
                    ->recordSelect(fn (Select $select): Select => $select->label('Istilah')),
            ])
            ->recordActions([
                DetachAction::make()
                    ->label('Lepaskan')
                    ->modalHeading('Lepaskan istilah dari materi ini?')
                    ->modalDescription('Istilah tetap ada di kamus. Hanya tautannya ke materi ini yang dilepas.')
                    ->modalSubmitActionLabel('Lepaskan')
                    ->modalCancelActionLabel('Batal'),
            ]);
    }
}
