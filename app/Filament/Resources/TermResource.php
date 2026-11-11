<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TermResource\Pages\CreateTerm;
use App\Filament\Resources\TermResource\Pages\EditTerm;
use App\Filament\Resources\TermResource\Pages\ListTerms;
use App\Models\Term;
use BackedEnum;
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
                    ->afterStateUpdated(static fn (?string $state, Set $set): mixed => $set('slug', Str::slug((string) $state))),
                TextInput::make('slug')
                    ->label('Slug')
                    ->readOnly()
                    ->maxLength(120)
                    ->unique(ignoreRecord: true)
                    ->dehydrated()
                    ->beforeStateDehydrated(static function (TextInput $component, ?string $state, Get $get, ?Term $record): void {
                        $term = (string) $get('term');

                        if (blank($state) || ($record !== null && $state === $record->slug && $term !== $record->term)) {
                            $component->state(Str::slug($term));
                        }
                    }, shouldUpdateValidatedStateAfter: true)
                    ->dehydrateStateUsing(static fn (?string $state, Get $get): string => filled($state) ? Str::slug($state) : Str::slug((string) $get('term'))),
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
}
