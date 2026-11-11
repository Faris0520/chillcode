<?php

namespace App\Filament\Resources;

use App\Enums\TranslationLevel;
use App\Filament\Resources\UnitResource\Pages\CreateUnit;
use App\Filament\Resources\UnitResource\Pages\EditUnit;
use App\Filament\Resources\UnitResource\Pages\ListUnits;
use App\Models\Unit;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\PageRegistration;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class UnitResource extends Resource
{
    protected static ?string $model = Unit::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('title')
                    ->label('Judul')
                    ->required()
                    ->maxLength(150),
                TextInput::make('position')
                    ->label('Urutan')
                    ->required()
                    ->numeric()
                    ->integer()
                    ->minValue(1)
                    ->unique(ignoreRecord: true),
                Select::make('translation_level')
                    ->label('Tingkat Terjemahan')
                    ->required()
                    ->options([
                        TranslationLevel::Full->value => 'Penuh',
                        TranslationLevel::Partial->value => 'Sebagian',
                        TranslationLevel::Minimal->value => 'Minimal',
                    ]),
                Textarea::make('description')
                    ->label('Deskripsi')
                    ->rows(3)
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('position')
                    ->label('Urutan')
                    ->sortable(),
                TextColumn::make('title')
                    ->label('Judul')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('translation_level')
                    ->label('Tingkat Terjemahan')
                    ->badge()
                    ->formatStateUsing(static fn (TranslationLevel|string $state): string => match ($state instanceof TranslationLevel ? $state->value : $state) {
                        TranslationLevel::Full->value => 'Penuh',
                        TranslationLevel::Partial->value => 'Sebagian',
                        TranslationLevel::Minimal->value => 'Minimal',
                        default => (string) ($state instanceof TranslationLevel ? $state->value : $state),
                    }),
                TextColumn::make('lessons_count')
                    ->label('Jumlah Materi')
                    ->counts('lessons')
                    ->sortable(),
            ])
            ->defaultSort('position')
            ->reorderable('position')
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()
                    ->before(static function (DeleteAction $action, Unit $record): void {
                        if ($record->lessons()->exists()) {
                            Notification::make()
                                ->danger()
                                ->title('Unit tidak dapat dihapus')
                                ->body('Unit yang masih memiliki materi tidak dapat dihapus.')
                                ->send();

                            $action->halt();
                        }
                    }),
            ]);
    }

    /**
     * @return array<string, PageRegistration>
     */
    public static function getPages(): array
    {
        return [
            'index' => ListUnits::route('/'),
            'create' => CreateUnit::route('/create'),
            'edit' => EditUnit::route('/{record}/edit'),
        ];
    }
}
