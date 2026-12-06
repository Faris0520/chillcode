<?php

namespace App\Filament\Resources;

use App\Filament\Resources\LessonResource\Pages\CreateLesson;
use App\Filament\Resources\LessonResource\Pages\EditLesson;
use App\Filament\Resources\LessonResource\Pages\ListLessons;
use App\Filament\Resources\LessonResource\RelationManagers\QuestionsRelationManager;
use App\Filament\Resources\LessonResource\RelationManagers\TermsRelationManager;
use App\Models\Lesson;
use BackedEnum;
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
use Filament\Tables\Table;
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
                            ->relationship('unit', 'title')
                            ->required()
                            ->searchable()
                            ->preload(),
                        TextInput::make('title')
                            ->label('Judul')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('position')
                            ->label('Urutan')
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
                    ->description('Tulis penjelasan bahasa Inggris, terjemahan Indonesia, dan cuplikan kode Python.')
                    ->columnSpanFull()
                    ->schema([
                        MarkdownEditor::make('content')
                            ->label('Konten Materi')
                            ->required()
                            ->columnSpanFull(),
                        MarkdownEditor::make('content_translation')
                            ->label('Terjemahan Konten')
                            ->columnSpanFull(),
                        Textarea::make('code_example')
                            ->label('Contoh Kode')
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
                    ->weight(FontWeight::Medium)
                    ->searchable()
                    ->sortable(),
                TextColumn::make('questions_count')
                    ->label('Jumlah Soal')
                    ->counts('questions')
                    ->fontFamily(FontFamily::Mono)
                    ->alignEnd()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('unit_id')
                    ->label('Unit')
                    ->relationship('unit', 'title'),
            ])
            ->defaultSort('position')
            ->reorderable('position')
            ->emptyStateHeading('Belum ada materi')
            ->emptyStateDescription('Tambahkan materi ke salah satu unit agar learner bisa mulai berlatih.')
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
}
