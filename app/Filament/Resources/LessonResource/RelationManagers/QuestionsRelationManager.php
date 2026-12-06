<?php

namespace App\Filament\Resources\LessonResource\RelationManagers;

use App\Enums\QuestionType;
use App\Models\Question;
use Closure;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Components\Attributes\Exposed;
use Filament\Support\Enums\FontFamily;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Facades\DB;

class QuestionsRelationManager extends RelationManager
{
    protected static string $relationship = 'questions';

    protected static ?string $title = 'Daftar Soal';

    protected static ?string $modelLabel = 'soal';

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('type')
                    ->label('Tipe Soal')
                    ->required()
                    ->options([
                        QuestionType::MultipleChoice->value => 'Pilihan Ganda',
                        QuestionType::ArrangeCode->value => 'Susun Kode',
                        QuestionType::FillBlank->value => 'Isi Bagian Kosong',
                        QuestionType::FindBug->value => 'Temukan Bug',
                    ])
                    ->default(QuestionType::MultipleChoice->value)
                    ->live(),
                TextInput::make('position')
                    ->label('Urutan')
                    ->required()
                    ->numeric()
                    ->integer()
                    ->minValue(1)
                    ->default(fn (QuestionsRelationManager $livewire): int => ((int) $livewire->getOwnerRecord()->questions()->max('position')) + 1),
                Textarea::make('question')
                    ->label('Pertanyaan')
                    ->helperText(fn (Get $get): ?string => self::resolveType($get('type')) === QuestionType::FillBlank->value
                        ? 'Tulis ___ pada setiap bagian yang harus diisi.'
                        : null)
                    ->required()
                    ->rows(3)
                    ->columnSpanFull()
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) === QuestionType::FillBlank->value && substr_count((string) $value, '___') < 1) {
                                $fail('Pertanyaan isi bagian kosong harus memuat minimal satu tanda ___.');
                            }
                        },
                    ]),
                Textarea::make('question_translation')
                    ->label('Terjemahan Pertanyaan')
                    ->rows(2)
                    ->columnSpanFull(),
                Repeater::make('options')
                    ->label('Opsi / Baris Kode')
                    ->helperText('Nomor 1 adalah item paling atas.')
                    ->live()
                    ->simple(
                        TextInput::make('value')
                            ->label('Opsi'),
                    )
                    ->defaultItems(2)
                    ->columnSpanFull()
                    ->visible(static fn (Get $get): bool => self::resolveType($get('type')) !== QuestionType::FillBlank->value)
                    ->required(static fn (Get $get): bool => self::resolveType($get('type')) !== QuestionType::FillBlank->value)
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) === QuestionType::FillBlank->value) {
                                return;
                            }

                            $options = self::normalizeStringList($value);

                            if (count($options) < 2) {
                                $fail('Minimal 2 opsi atau baris kode diperlukan.');
                            }
                        },
                    ])
                    ->beforeStateDehydrated(static function (Repeater $component): void {
                        self::wrapSimpleRepeaterRawState($component);
                    }, shouldUpdateValidatedStateAfter: true)
                    ->mutateDehydratedStateUsing(static fn (mixed $state, Get $get): ?array => self::resolveType($get('type')) === QuestionType::FillBlank->value
                        ? null
                        : self::normalizeStringList($state)),
                Select::make('answer_key.index')
                    ->label('Jawaban benar')
                    ->helperText('Pilih teks opsi yang benar. Nomor 1 adalah opsi paling atas.')
                    ->placeholder('Pilih jawaban benar')
                    ->options(fn (Get $get): array => self::numberedChoices($get))
                    ->visible(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::MultipleChoice->value)
                    ->required(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::MultipleChoice->value)
                    ->dehydrateStateUsing(static fn (mixed $state): ?int => $state !== null && $state !== '' ? (int) $state : null)
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) !== QuestionType::MultipleChoice->value) {
                                return;
                            }

                            $options = self::normalizeStringList($get('options'));
                            $number = (int) $value;

                            if (! is_numeric($value) || $number < 1 || $number > count($options)) {
                                $fail('Nomor jawaban harus sesuai dengan salah satu opsi, mulai dari 1.');
                            }
                        },
                    ]),
                Select::make('answer_key.line')
                    ->label('Baris yang salah')
                    ->helperText('Pilih baris yang berisi bug. Nomor 1 adalah baris paling atas.')
                    ->placeholder('Pilih baris yang berisi bug')
                    ->options(fn (Get $get): array => self::numberedChoices($get))
                    ->visible(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::FindBug->value)
                    ->required(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::FindBug->value)
                    ->dehydrateStateUsing(static fn (mixed $state): ?int => $state !== null && $state !== '' ? (int) $state : null)
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) !== QuestionType::FindBug->value) {
                                return;
                            }

                            $options = self::normalizeStringList($get('options'));

                            if (! is_numeric($value) || (int) $value < 1 || (int) $value > count($options)) {
                                $fail('Pilih baris yang ada di daftar, mulai dari 1.');
                            }
                        },
                    ]),
                Repeater::make('answer_key.position')
                    ->label('Urutan Baris Kode yang Benar')
                    ->helperText('Salin setiap baris dari opsi. Urutan dari atas ke bawah adalah jawaban benar.')
                    ->simple(
                        TextInput::make('value')
                            ->label('Baris Kode'),
                    )
                    ->defaultItems(2)
                    ->columnSpanFull()
                    ->visible(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::ArrangeCode->value)
                    ->required(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::ArrangeCode->value)
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) !== QuestionType::ArrangeCode->value) {
                                return;
                            }

                            $options = self::normalizeStringList($get('options'));
                            $positions = self::normalizeStringList($value);

                            $sortedOptions = $options;
                            $sortedPositions = $positions;
                            sort($sortedOptions);
                            sort($sortedPositions);

                            if ($positions === [] || $sortedOptions !== $sortedPositions) {
                                $fail('Kunci jawaban susun kode harus berisi baris yang sama persis dengan opsi.');
                            }
                        },
                    ])
                    ->beforeStateDehydrated(static function (Repeater $component): void {
                        self::wrapSimpleRepeaterRawState($component);
                    }, shouldUpdateValidatedStateAfter: true)
                    ->mutateDehydratedStateUsing(static fn (mixed $state): array => self::normalizeStringList($state)),
                Repeater::make('answer_key.answer')
                    ->label('Variasi Jawaban per Bagian Kosong (___)')
                    ->simple(
                        TagsInput::make('value')
                            ->label('Variasi Jawaban yang Diterima'),
                    )
                    ->defaultItems(1)
                    ->columnSpanFull()
                    ->visible(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::FillBlank->value)
                    ->required(static fn (Get $get): bool => self::resolveType($get('type')) === QuestionType::FillBlank->value)
                    ->rules([
                        static fn (Get $get): Closure => static function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                            if (self::resolveType($get('type')) !== QuestionType::FillBlank->value) {
                                return;
                            }

                            $blankCount = substr_count((string) $get('question'), '___');
                            $answers = self::normalizeBlankAnswers($value);

                            if ($blankCount < 1 || count($answers) !== $blankCount) {
                                $fail('Jumlah daftar jawaban harus sesuai dengan jumlah penanda bagian kosong (___) pada pertanyaan.');
                            }
                        },
                    ])
                    ->beforeStateDehydrated(static function (Repeater $component): void {
                        self::wrapSimpleRepeaterRawState($component);
                    }, shouldUpdateValidatedStateAfter: true)
                    ->mutateDehydratedStateUsing(static fn (mixed $state): array => self::normalizeBlankAnswers($state)),
                Textarea::make('explanation')
                    ->label('Penjelasan')
                    ->required()
                    ->rows(3)
                    ->columnSpanFull(),
                Textarea::make('explanation_translation')
                    ->label('Terjemahan Penjelasan')
                    ->rows(2)
                    ->columnSpanFull(),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('question')
            ->columns([
                TextColumn::make('position')
                    ->label('Urutan')
                    ->fontFamily(FontFamily::Mono)
                    ->sortable(),
                TextColumn::make('type')
                    ->label('Tipe')
                    ->badge()
                    ->color('gray')
                    ->formatStateUsing(static fn (QuestionType|string $state): string => match ($state instanceof QuestionType ? $state->value : $state) {
                        QuestionType::MultipleChoice->value => 'Pilihan Ganda',
                        QuestionType::ArrangeCode->value => 'Susun Kode',
                        QuestionType::FillBlank->value => 'Isi Bagian Kosong',
                        QuestionType::FindBug->value => 'Temukan Bug',
                        default => (string) ($state instanceof QuestionType ? $state->value : $state),
                    }),
                TextColumn::make('question')
                    ->label('Pertanyaan')
                    ->limit(60)
                    ->tooltip(fn (?string $state): ?string => is_string($state) && mb_strlen($state) > 60 ? $state : null)
                    ->searchable(),
            ])
            ->defaultSort('position')
            ->reorderable('position')
            ->emptyStateHeading('Belum ada soal di materi ini')
            ->emptyStateDescription('Tambahkan soal latihan agar materi dapat dikerjakan oleh learner.')
            ->headerActions([
                CreateAction::make()
                    ->mutateDataUsing(fn (array $data): array => self::normalizeQuestionPayload($data)),
            ])
            ->recordActions([
                EditAction::make()
                    ->mutateRecordDataUsing(static function (array $data, Question $record): array {
                        $answerKey = $record->answer_key;

                        if (is_array($answerKey) && array_key_exists('index', $answerKey) && is_numeric($answerKey['index'])) {
                            $answerKey['index'] = (int) $answerKey['index'] + 1;
                        }

                        $data['answer_key'] = $answerKey;

                        return $data;
                    })
                    ->mutateDataUsing(fn (array $data): array => self::normalizeQuestionPayload($data)),
                DeleteAction::make(),
            ]);
    }

    /**
     * @param  array<int | string>  $order
     */
    public function reorderTable(array $order, int|string|null $draggedRecordKey = null): void
    {
        if (! $this->getTable()->isReorderable()) {
            return;
        }

        DB::transaction(function () use ($order, $draggedRecordKey): void {
            Question::query()
                ->whereIn('id', array_values($order))
                ->update(['position' => DB::raw('position + 1000000')]);

            parent::reorderTable($order, $draggedRecordKey);
        });
    }

    /**
     * @param  array<mixed>  $state
     */
    #[Exposed]
    public function fillFormDataForTesting(array $state = [], ?string $schemaStatePath = null): void
    {
        parent::fillFormDataForTesting($state, $schemaStatePath);

        foreach ($this->mountedActions as $actionIndex => $mountedAction) {
            if (! is_array($mountedAction['data'] ?? null)) {
                continue;
            }

            if (is_array($mountedAction['data']['options'] ?? null)) {
                $this->mountedActions[$actionIndex]['data']['options'] = self::wrapRepeaterArray($mountedAction['data']['options']);
            }

            if (is_array($mountedAction['data']['answer_key']['position'] ?? null)) {
                $this->mountedActions[$actionIndex]['data']['answer_key']['position'] = self::wrapRepeaterArray($mountedAction['data']['answer_key']['position']);
            }

            if (is_array($mountedAction['data']['answer_key']['answer'] ?? null)) {
                $this->mountedActions[$actionIndex]['data']['answer_key']['answer'] = self::wrapRepeaterArray($mountedAction['data']['answer_key']['answer']);
            }
        }
    }

    /**
     * @param  array<mixed>  $items
     * @return array<mixed>
     */
    private static function wrapRepeaterArray(array $items): array
    {
        $normalized = [];

        foreach ($items as $key => $item) {
            $normalized[$key] = (is_array($item) && array_key_exists('value', $item))
                ? $item
                : ['value' => $item];
        }

        return $normalized;
    }

    private static function resolveType(mixed $type): string
    {
        return $type instanceof QuestionType ? $type->value : (string) $type;
    }

    private static function wrapSimpleRepeaterRawState(Repeater $component): void
    {
        $rawState = $component->getRawState();

        if (! is_array($rawState)) {
            return;
        }

        $normalized = [];

        foreach ($rawState as $key => $item) {
            $normalized[$key] = (is_array($item) && array_key_exists('value', $item))
                ? $item
                : ['value' => $item];
        }

        $component->rawState($normalized);
    }

    /**
     * @return array<int, string>
     */
    private static function numberedChoices(Get $get): array
    {
        $choices = [];

        foreach (self::normalizeStringList($get('options')) as $index => $option) {
            $number = $index + 1;
            $choices[$number] = $number.'. '.$option;
        }

        return $choices;
    }

    /**
     * @return list<string>
     */
    private static function normalizeStringList(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        return collect($items)
            ->map(static function (mixed $item): ?string {
                if (is_array($item)) {
                    $value = $item['value'] ?? reset($item);

                    return is_scalar($value) ? (string) $value : null;
                }

                return is_scalar($item) ? (string) $item : null;
            })
            ->filter(static fn (?string $value): bool => $value !== null && trim($value) !== '')
            ->values()
            ->all();
    }

    /**
     * @return list<list<string>>
     */
    private static function normalizeBlankAnswers(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        return collect($items)
            ->map(static function (mixed $item): array {
                $variants = (is_array($item) && array_key_exists('value', $item))
                    ? $item['value']
                    : $item;

                if (is_string($variants)) {
                    $variants = [$variants];
                }

                if (! is_array($variants)) {
                    return [];
                }

                return collect($variants)
                    ->filter(static fn (mixed $variant): bool => is_scalar($variant) && trim((string) $variant) !== '')
                    ->map(static fn (mixed $variant): string => (string) $variant)
                    ->values()
                    ->all();
            })
            ->filter(static fn (array $variants): bool => $variants !== [])
            ->values()
            ->all();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private static function normalizeQuestionPayload(array $data): array
    {
        $type = self::resolveType($data['type'] ?? null);

        if ($type === QuestionType::FillBlank->value) {
            $data['options'] = null;
        } else {
            $data['options'] = self::normalizeStringList($data['options'] ?? []);
        }

        $answerKey = is_array($data['answer_key'] ?? null) ? $data['answer_key'] : [];

        $data['answer_key'] = match ($type) {
            QuestionType::MultipleChoice->value => ['index' => (int) ($answerKey['index'] ?? 1) - 1],
            QuestionType::FindBug->value => ['line' => (int) ($answerKey['line'] ?? 1)],
            QuestionType::ArrangeCode->value => ['position' => self::normalizeStringList($answerKey['position'] ?? [])],
            QuestionType::FillBlank->value => ['answer' => self::normalizeBlankAnswers($answerKey['answer'] ?? [])],
            default => $answerKey,
        };

        return $data;
    }
}
