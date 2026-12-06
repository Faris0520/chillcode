<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TermResource\Pages\CreateTerm;
use App\Filament\Resources\TermResource\Pages\EditTerm;
use App\Filament\Resources\TermResource\Pages\ListTerms;
use App\Models\Lesson;
use App\Models\Term;
use App\Models\Unit;
use BackedEnum;
use Closure;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Pages\PageRegistration;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontFamily;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use UnitEnum;

class TermResource extends Resource
{
    protected static ?string $model = Term::class;

    protected static string|UnitEnum|null $navigationGroup = 'Kurikulum';

    protected static ?string $navigationLabel = 'Kamus Istilah';

    protected static ?string $modelLabel = 'Istilah';

    protected static ?string $pluralModelLabel = 'Kamus Istilah';

    protected static ?int $navigationSort = 3;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedLanguage;

    protected static ?string $recordTitleAttribute = 'term';

    public static function getNavigationBadge(): ?string
    {
        return (string) Term::query()->count();
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'gray';
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components(self::formFields());
    }

    /**
     * @return array<int, Section>
     */
    public static function formFields(bool $withLessons = true): array
    {
        $sections = [
            Section::make('Identitas Istilah')
                ->description('Nama istilah teknis bahasa Inggris, slug otomatis, dan padanan bahasa Indonesia.')
                ->columns(2)
                ->columnSpanFull()
                ->schema([
                    TextInput::make('term')
                        ->label('Istilah')
                        ->placeholder('variable')
                        ->required()
                        ->maxLength(100)
                        ->unique(ignoreRecord: true)
                        ->live(onBlur: true)
                        ->afterStateUpdated(static fn (?string $state, Set $set): mixed => $set('slug', Str::slug((string) $state)))
                        ->rule(static function (?Term $record): Closure {
                            return static function (string $attribute, mixed $value, Closure $fail) use ($record): void {
                                self::ensureGeneratedSlugIsAvailable((string) $value, $record, $fail);
                            };
                        }),
                    TextInput::make('slug')
                        ->label('Slug')
                        ->helperText('Terisi otomatis dari istilah.')
                        ->readOnly()
                        ->maxLength(120)
                        ->dehydrated()
                        ->extraInputAttributes(['class' => 'font-mono'])
                        ->mutateStateForValidationUsing(static fn (Get $get): string => Str::slug((string) $get('term')))
                        ->dehydrateStateUsing(static fn (Get $get): string => Str::slug((string) $get('term'))),
                    TextInput::make('meaning')
                        ->label('Arti (Indonesia)')
                        ->helperText('Padanan singkat yang muncul saat learner mengetuk istilah.')
                        ->placeholder('variabel')
                        ->required()
                        ->maxLength(255)
                        ->columnSpanFull(),
                ]),
            Section::make('Definisi dan Relasi Materi')
                ->description('Definisi teknis, contoh penggunaan kode, serta materi yang membahas istilah ini.')
                ->columnSpanFull()
                ->schema([
                    Textarea::make('definition')
                        ->label('Definisi (Inggris)')
                        ->helperText('Penjelasan bahasa Inggris untuk referensi, bukan teks popover.')
                        ->required()
                        ->rows(3)
                        ->columnSpanFull(),
                    Textarea::make('example')
                        ->label('Contoh')
                        ->helperText('Cuplikan kode singkat. Boleh dikosongkan.')
                        ->rows(4)
                        ->extraInputAttributes(['class' => 'font-mono'])
                        ->columnSpanFull(),
                    ...($withLessons ? [
                        Select::make('lessons')
                            ->label('Materi Terkait')
                            ->helperText('Materi yang menampilkan istilah ini.')
                            ->relationship(
                                'lessons',
                                'title',
                                fn (Builder $query): Builder => $query
                                    ->with('unit')
                                    ->orderBy(
                                        Unit::query()
                                            ->select('position')
                                            ->whereColumn('units.id', $query->qualifyColumn('unit_id'))
                                            ->limit(1),
                                    )
                                    ->orderBy('position'),
                            )
                            ->getOptionLabelFromRecordUsing(function (Lesson $record): string {
                                $unitPosition = $record->unit?->position;

                                $prefix = $unitPosition === null ? '' : $record->unit?->title.' · ';

                                return $prefix.$record->position.'. '.$record->title;
                            })
                            ->multiple()
                            ->searchable()
                            ->preload()
                            ->columnSpanFull(),
                    ] : []),
                ]),
        ];

        return $sections;
    }

    public static function table(Table $table): Table
    {
        return $table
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
                    ->limit(80)
                    ->tooltip(fn (?string $state): ?string => is_string($state) && mb_strlen($state) > 80 ? $state : null)
                    ->searchable(),
                TextColumn::make('lessons.title')
                    ->label('Materi')
                    ->listWithLineBreaks()
                    ->limitList(2)
                    ->placeholder('Belum ditautkan')
                    ->tooltip(fn (Term $record): ?string => $record->lessons->pluck('title')->implode(', ') ?: null),
                TextColumn::make('lessons_count')
                    ->label('Jumlah')
                    ->counts('lessons')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
            ])
            ->modifyQueryUsing(fn (Builder $query): Builder => $query->with(['lessons:id,title']))
            ->filters([
                SelectFilter::make('lessons')
                    ->label('Materi')
                    ->relationship('lessons', 'title')
                    ->searchable()
                    ->preload(),
            ])
            ->defaultSort('term')
            ->emptyStateHeading('Belum ada istilah teknis')
            ->emptyStateDescription('Tambahkan istilah pemrograman untuk muncul di popover materi dan sesi review.')
            ->emptyStateActions([
                CreateAction::make(),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ]);
    }

    /**
     * @return array<string, PageRegistration>
     */
    public static function getPages(): array
    {
        return [
            'index' => ListTerms::route('/'),
            'create' => CreateTerm::route('/create'),
            'edit' => EditTerm::route('/{record}/edit'),
        ];
    }

    private static function ensureGeneratedSlugIsAvailable(string $term, ?Term $record, Closure $fail): void
    {
        if (blank($term)) {
            return;
        }

        $slug = Str::slug($term);

        if ($slug === '') {
            $fail('Istilah ini tidak menghasilkan slug yang valid.');

            return;
        }

        $query = Term::query()->where('slug', $slug);

        if ($record instanceof Term && $record->exists) {
            $query->whereKeyNot($record->getKey());
        }

        $slugIsTaken = $query->exists();

        if ($slugIsTaken) {
            $fail('Slug dari istilah ini sudah dipakai.');
        }
    }
}
