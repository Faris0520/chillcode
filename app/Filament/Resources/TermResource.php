<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TermResource\Pages\CreateTerm;
use App\Filament\Resources\TermResource\Pages\EditTerm;
use App\Filament\Resources\TermResource\Pages\ListTerms;
use App\Models\Term;
use BackedEnum;
use Closure;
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
        return $schema
            ->components([
                Section::make('Identitas Istilah')
                    ->description('Nama istilah teknis bahasa Inggris, slug otomatis, dan padanan bahasa Indonesia.')
                    ->columns(2)
                    ->columnSpanFull()
                    ->schema([
                        TextInput::make('term')
                            ->label('Istilah')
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
                            ->readOnly()
                            ->maxLength(120)
                            ->dehydrated()
                            ->extraInputAttributes(['class' => 'font-mono'])
                            ->mutateStateForValidationUsing(static fn (Get $get): string => Str::slug((string) $get('term')))
                            ->dehydrateStateUsing(static fn (Get $get): string => Str::slug((string) $get('term'))),
                        TextInput::make('meaning')
                            ->label('Arti (Indonesia)')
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
                            ->required()
                            ->rows(3)
                            ->columnSpanFull(),
                        Textarea::make('example')
                            ->label('Contoh')
                            ->rows(4)
                            ->extraInputAttributes(['class' => 'font-mono'])
                            ->columnSpanFull(),
                        Select::make('lessons')
                            ->label('Materi Terkait')
                            ->relationship('lessons', 'title')
                            ->multiple()
                            ->searchable()
                            ->preload()
                            ->columnSpanFull(),
                    ]),
            ]);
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
                TextColumn::make('lessons_count')
                    ->label('Jumlah Materi')
                    ->counts('lessons')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
            ])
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
