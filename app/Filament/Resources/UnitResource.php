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
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class UnitResource extends Resource
{
    protected static ?string $model = Unit::class;

    protected static string|UnitEnum|null $navigationGroup = 'Kurikulum';

    protected static ?string $navigationLabel = 'Unit';

    protected static ?string $modelLabel = 'Unit';

    protected static ?string $pluralModelLabel = 'Unit';

    protected static ?int $navigationSort = 1;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static ?string $recordTitleAttribute = 'title';

    public static function getNavigationBadge(): ?string
    {
        return (string) Unit::query()->count();
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'gray';
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Informasi Unit')
                    ->description('Atur urutan belajar, judul unit, dan tingkat bantuan terjemahan.')
                    ->columns(2)
                    ->columnSpanFull()
                    ->schema([
                        TextInput::make('title')
                            ->label('Judul')
                            ->required()
                            ->maxLength(150)
                            ->columnSpanFull(),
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
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('position')
                    ->label('Urutan')
                    ->fontFamily(FontFamily::Mono)
                    ->sortable(),
                TextColumn::make('title')
                    ->label('Judul')
                    ->weight(FontWeight::Medium)
                    ->searchable()
                    ->sortable(),
                TextColumn::make('translation_level')
                    ->label('Tingkat Terjemahan')
                    ->badge()
                    ->color(static fn (TranslationLevel|string $state): string => match ($state instanceof TranslationLevel ? $state->value : $state) {
                        TranslationLevel::Full->value => 'success',
                        TranslationLevel::Partial->value => 'info',
                        TranslationLevel::Minimal->value => 'warning',
                        default => 'gray',
                    })
                    ->formatStateUsing(static fn (TranslationLevel|string $state): string => match ($state instanceof TranslationLevel ? $state->value : $state) {
                        TranslationLevel::Full->value => 'Penuh',
                        TranslationLevel::Partial->value => 'Sebagian',
                        TranslationLevel::Minimal->value => 'Minimal',
                        default => (string) ($state instanceof TranslationLevel ? $state->value : $state),
                    }),
                TextColumn::make('lessons_count')
                    ->label('Jumlah Materi')
                    ->counts('lessons')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
            ])
            ->defaultSort('position')
            ->reorderable('position')
            ->emptyStateHeading('Belum ada unit kurikulum')
            ->emptyStateDescription('Buat unit pertama untuk menyusun urutan materi Python.')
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
