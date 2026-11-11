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
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Str;

class TermResource extends Resource
{
    protected static ?string $model = Term::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedLanguage;

    protected static ?string $recordTitleAttribute = 'term';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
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
                    ->mutateStateForValidationUsing(static fn (Get $get): string => Str::slug((string) $get('term')))
                    ->dehydrateStateUsing(static fn (Get $get): string => Str::slug((string) $get('term'))),
                TextInput::make('meaning')
                    ->label('Arti (Indonesia)')
                    ->required()
                    ->maxLength(255),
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
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('term')
                    ->label('Istilah')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('meaning')
                    ->label('Arti')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('lessons_count')
                    ->label('Jumlah Materi')
                    ->counts('lessons')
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
