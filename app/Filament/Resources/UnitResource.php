<?php

namespace App\Filament\Resources;

use App\Enums\TranslationLevel;
use App\Filament\Resources\UnitResource\Pages\CreateUnit;
use App\Filament\Resources\UnitResource\Pages\EditUnit;
use App\Filament\Resources\UnitResource\Pages\ListUnits;
use App\Models\Unit;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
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
                            ->helperText('Learner melihat unit dari nomor terkecil.')
                            ->required()
                            ->numeric()
                            ->integer()
                            ->minValue(1)
                            ->unique(ignoreRecord: true),
                        Select::make('translation_level')
                            ->label('Tingkat Terjemahan')
                            ->helperText(self::translationLevelHelp())
                            ->required()
                            ->options(self::translationLevelOptions()),
                        Textarea::make('description')
                            ->label('Deskripsi')
                            ->placeholder('Tampilkan teks, simpan nilai, dan kenali tipe data.')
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
                TextColumn::make('description')
                    ->label('Deskripsi')
                    ->placeholder('Belum ada deskripsi')
                    ->limit(80)
                    ->tooltip(fn (?string $state): ?string => is_string($state) && mb_strlen($state) > 80 ? $state : null)
                    ->searchable(),
                TextColumn::make('translation_level')
                    ->label('Terjemahan')
                    ->badge()
                    ->color('gray')
                    ->formatStateUsing(static function (TranslationLevel|string $state): string {
                        $level = $state instanceof TranslationLevel
                            ? $state
                            : TranslationLevel::tryFrom((string) $state);

                        return $level?->label() ?? (string) ($state instanceof TranslationLevel ? $state->value : $state);
                    }),
                TextColumn::make('lessons_count')
                    ->label('Materi')
                    ->counts('lessons')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable()
                    ->url(fn (Unit $record): string => LessonResource::getUrl('index', [
                        'filters' => [
                            'unit_id' => ['value' => $record->id],
                        ],
                    ])),
            ])
            ->defaultSort('position')
            ->reorderable('position')
            ->emptyStateHeading('Belum ada unit kurikulum')
            ->emptyStateDescription('Buat unit pertama untuk menyusun urutan materi Python.')
            ->emptyStateActions([
                CreateAction::make(),
            ])
            ->recordActions([
                EditAction::make(),
                self::deleteAction(),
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

    public static function deleteAction(): DeleteAction
    {
        return DeleteAction::make()
            ->modalHeading(function (?Unit $record): string {
                if ($record instanceof Unit && $record->lessons()->exists()) {
                    return 'Unit ini masih punya materi';
                }

                return 'Hapus '.($record?->title ?? 'unit').'?';
            })
            ->modalDescription(function (?Unit $record): string {
                $count = $record instanceof Unit ? $record->lessons()->count() : 0;

                if ($count > 0) {
                    return $count.' materi masih ada di unit ini. Pindahkan atau hapus materi itu dulu. Unit yang masih punya materi tidak ikut terhapus.';
                }

                return 'Unit ini belum punya materi. Menghapusnya tidak bisa dikembalikan.';
            })
            ->modalSubmitAction(function (Action $action, ?Unit $record): Action|false {
                if ($record instanceof Unit && $record->lessons()->exists()) {
                    return false;
                }

                return $action;
            })
            ->modalSubmitActionLabel('Hapus unit')
            ->modalCancelActionLabel('Batal')
            ->extraModalFooterActions(function (?Unit $record): array {
                if (! $record instanceof Unit || ! $record->lessons()->exists()) {
                    return [];
                }

                return [
                    Action::make('openLessons')
                        ->label('Lihat materi')
                        ->url(LessonResource::getUrl('index', [
                            'filters' => [
                                'unit_id' => ['value' => $record->id],
                            ],
                        ]))
                        ->color('gray'),
                ];
            })
            ->before(static function (DeleteAction $action, Unit $record): void {
                if ($record->lessons()->exists()) {
                    Notification::make()
                        ->danger()
                        ->title('Unit tidak dapat dihapus')
                        ->body('Unit yang masih memiliki materi tidak dapat dihapus. Pindahkan atau hapus materinya dulu.')
                        ->send();

                    $action->halt();
                }
            });
    }

    /**
     * @return array<string, string>
     */
    public static function translationLevelOptions(): array
    {
        $options = [];

        foreach (TranslationLevel::cases() as $level) {
            $options[$level->value] = $level->label();
        }

        return $options;
    }

    public static function translationLevelHelp(): string
    {
        $parts = [];

        foreach (TranslationLevel::cases() as $level) {
            $parts[] = $level->label().': '.$level->learnerDescription();
        }

        return implode(' ', $parts);
    }
}
