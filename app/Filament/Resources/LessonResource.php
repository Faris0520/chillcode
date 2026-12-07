<?php

namespace App\Filament\Resources;

use App\Enums\TranslationLevel;
use App\Filament\Resources\LessonResource\Pages\CreateLesson;
use App\Filament\Resources\LessonResource\Pages\EditLesson;
use App\Filament\Resources\LessonResource\Pages\ListLessons;
use App\Filament\Resources\LessonResource\RelationManagers\QuestionsRelationManager;
use App\Filament\Resources\LessonResource\RelationManagers\TermsRelationManager;
use App\Models\Lesson;
use App\Models\Unit;
use BackedEnum;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\MarkdownEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Pages\PageRegistration;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Grouping\Group;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\Rules\Unique;
use UnitEnum;

class LessonResource extends Resource
{
    protected static ?string $model = Lesson::class;

    protected static string|UnitEnum|null $navigationGroup = 'Kurikulum';

    protected static ?string $navigationLabel = 'Materi';

    protected static ?string $modelLabel = 'Materi';

    protected static ?string $pluralModelLabel = 'Materi';

    protected static ?int $navigationSort = 2;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBookOpen;

    protected static ?string $recordTitleAttribute = 'title';

    public static function getNavigationBadge(): ?string
    {
        return (string) Lesson::query()->count();
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'gray';
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Detail Materi')
                    ->description('Tentukan unit induk, judul materi, dan urutan tampil di peta belajar.')
                    ->columns(3)
                    ->columnSpanFull()
                    ->schema([
                        Select::make('unit_id')
                            ->label('Unit')
                            ->relationship('unit', 'title', fn (Builder $query): Builder => $query->orderBy('position'))
                            ->getOptionLabelFromRecordUsing(fn (Unit $record): string => $record->title)
                            ->required()
                            ->searchable()
                            ->preload()
                            ->live(),
                        TextInput::make('title')
                            ->label('Judul')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('position')
                            ->label('Urutan')
                            ->helperText('Mulai dari 1 dan unik di dalam unit yang sama. Di daftar, filter unit ini lalu seret baris.')
                            ->required()
                            ->numeric()
                            ->integer()
                            ->minValue(1)
                            ->unique(
                                ignoreRecord: true,
                                modifyRuleUsing: static fn (Unique $rule, Get $get): Unique => $rule->where('unit_id', $get('unit_id')),
                            ),
                    ]),
                Section::make('Konten dan Contoh Kode')
                    ->description('Tulis penjelasan bahasa Inggris dan terjemahannya. Pada layar lebar keduanya tampil berdampingan.')
                    ->columns(['default' => 1, 'xl' => 2])
                    ->columnSpanFull()
                    ->schema([
                        MarkdownEditor::make('content')
                            ->label('Konten Materi')
                            ->helperText('Bahasa Inggris yang dibaca learner.')
                            ->required(),
                        MarkdownEditor::make('content_translation')
                            ->label('Terjemahan Konten')
                            ->helperText(fn (Get $get): string => self::translationHelp($get('unit_id'))),
                        Textarea::make('code_example')
                            ->label('Contoh Kode')
                            ->helperText('Cuplikan Python di bawah penjelasan. Boleh dikosongkan.')
                            ->rows(5)
                            ->extraInputAttributes(['class' => 'font-mono'])
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('unit.title')
                    ->label('Unit')
                    ->color('gray')
                    ->sortable(),
                TextColumn::make('position')
                    ->label('Urutan')
                    ->fontFamily(FontFamily::Mono)
                    ->sortable(),
                TextColumn::make('title')
                    ->label('Judul')
                    ->description(function (Lesson $record): ?string {
                        if (! $record->showsTranslation() || filled($record->content_translation)) {
                            return null;
                        }

                        return 'Belum ada terjemahan';
                    })
                    ->weight(FontWeight::Medium)
                    ->searchable()
                    ->sortable(),
                TextColumn::make('questions_count')
                    ->label('Soal')
                    ->counts('questions')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
                TextColumn::make('terms_count')
                    ->label('Istilah')
                    ->counts('terms')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('unit_id')
                    ->label('Unit')
                    ->relationship('unit', 'title', fn (Builder $query): Builder => $query->orderBy('position'))
                    ->getOptionLabelFromRecordUsing(fn (Unit $record): string => $record->title),
            ])
            ->groups([
                Group::make('unit.position')
                    ->label('Unit')
                    ->titlePrefixedWithLabel(false)
                    ->getTitleFromRecordUsing(function (Lesson $record): string {
                        $unit = $record->unit;

                        if (! $unit instanceof Unit) {
                            return 'Tanpa unit';
                        }

                        return $unit->title;
                    })
                    ->collapsible(),
            ])
            ->defaultGroup('unit.position')
            ->defaultSort(function (Builder $query): Builder {
                return $query
                    ->orderBy(
                        Unit::query()
                            ->select('position')
                            ->whereColumn('units.id', $query->qualifyColumn('unit_id'))
                            ->limit(1),
                    )
                    ->orderBy($query->qualifyColumn('position'));
            })
            ->reorderable(
                'position',
                fn (mixed $livewire): bool => is_object($livewire)
                    && method_exists($livewire, 'getTableFilterState')
                    && filled(data_get($livewire->getTableFilterState('unit_id'), 'value')),
            )
            ->emptyStateHeading('Belum ada materi')
            ->emptyStateDescription('Tambahkan materi ke salah satu unit agar learner bisa mulai berlatih.')
            ->emptyStateActions([
                CreateAction::make(),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ]);
    }

    /**
     * @return array<class-string<RelationManager>>
     */
    public static function getRelations(): array
    {
        return [
            QuestionsRelationManager::class,
            TermsRelationManager::class,
        ];
    }

    /**
     * @return array<string, PageRegistration>
     */
    public static function getPages(): array
    {
        return [
            'index' => ListLessons::route('/'),
            'create' => CreateLesson::route('/create'),
            'edit' => EditLesson::route('/{record}/edit'),
        ];
    }

    private static function translationHelp(mixed $unitId): string
    {
        if (blank($unitId)) {
            return 'Pilih unit dulu. Tingkat terjemahan unit menentukan apakah teks ini tampil.';
        }

        $level = Unit::query()->find($unitId)?->translation_level;

        if (! $level instanceof TranslationLevel) {
            return 'Pilih unit dulu. Tingkat terjemahan unit menentukan apakah teks ini tampil.';
        }

        return $level->learnerDescription();
    }
}
