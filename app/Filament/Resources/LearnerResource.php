<?php

namespace App\Filament\Resources;

use App\Enums\UserRole;
use App\Filament\Resources\LearnerResource\Pages\ListLearners;
use App\Filament\Resources\LearnerResource\Pages\ViewLearner;
use App\Filament\Resources\LearnerResource\RelationManagers\LessonAttemptsRelationManager;
use App\Models\LessonAttempt;
use App\Models\User;
use App\Services\StreakService;
use BackedEnum;
use Carbon\CarbonImmutable;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Pages\PageRegistration;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontWeight;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

class LearnerResource extends Resource
{
    protected static ?string $model = User::class;

    protected static string|UnitEnum|null $navigationGroup = 'Umum';

    protected static ?string $navigationLabel = 'Learner';

    protected static ?string $modelLabel = 'Learner';

    protected static ?string $pluralModelLabel = 'Learner';

    protected static ?int $navigationSort = 2;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;

    protected static ?string $recordTitleAttribute = 'name';

    protected static ?string $slug = 'learners';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit(Model $record): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function canDeleteAny(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->where('role', UserRole::Learner)
            ->select('users.*')
            ->selectRaw(self::lastActiveExpression().' as last_active_on')
            ->addSelect([
                'lessons_passed_count' => LessonAttempt::query()
                    ->selectRaw('count(distinct lesson_id)')
                    ->whereColumn('lesson_attempts.user_id', 'users.id')
                    ->where('passed', true),
            ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Profil belajar')
                    ->columns(2)
                    ->schema([
                        TextEntry::make('name')
                            ->label('Nama'),
                        TextEntry::make('email')
                            ->label('Email'),
                        TextEntry::make('level')
                            ->label('Level'),
                        TextEntry::make('xp')
                            ->label('XP'),
                        TextEntry::make('current_streak')
                            ->label('Streak'),
                        TextEntry::make('longest_streak')
                            ->label('Streak terpanjang'),
                        TextEntry::make('daily_goal')
                            ->label('Target harian')
                            ->suffix(' materi'),
                        TextEntry::make('last_active_on')
                            ->label('Terakhir aktif')
                            ->placeholder('Belum ada aktivitas')
                            ->formatStateUsing(fn (mixed $state): string => self::formatActiveDate($state)),
                        TextEntry::make('lessons_passed_count')
                            ->label('Materi lulus'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama')
                    ->weight(FontWeight::Medium)
                    ->searchable()
                    ->sortable(),
                TextColumn::make('email')
                    ->label('Email')
                    ->searchable(),
                TextColumn::make('last_active_on')
                    ->label('Terakhir aktif')
                    ->placeholder('Belum ada aktivitas')
                    ->formatStateUsing(fn (mixed $state): ?string => filled($state) ? self::formatActiveDate($state) : null)
                    ->sortable(query: fn (Builder $query, string $direction): Builder => $query->orderBy('last_active_on', $direction)),
                TextColumn::make('current_streak')
                    ->label('Streak')
                    ->alignEnd()
                    ->sortable(),
                TextColumn::make('lessons_passed_count')
                    ->label('Materi lulus')
                    ->alignEnd()
                    ->sortable(query: fn (Builder $query, string $direction): Builder => $query->orderBy('lessons_passed_count', $direction)),
            ])
            ->defaultSort('name')
            ->recordUrl(fn (User $record): string => self::getUrl('view', ['record' => $record]))
            ->recordActions([
                ViewAction::make(),
            ])
            ->emptyStateHeading('Belum ada learner')
            ->emptyStateDescription('Akun learner muncul di sini setelah ada yang mendaftar.');
    }

    /**
     * @return array<class-string<RelationManager>>
     */
    public static function getRelations(): array
    {
        return [
            LessonAttemptsRelationManager::class,
        ];
    }

    /**
     * @return array<string, PageRegistration>
     */
    public static function getPages(): array
    {
        return [
            'index' => ListLearners::route('/'),
            'view' => ViewLearner::route('/{record}'),
        ];
    }

    public static function formatActiveDate(mixed $state): string
    {
        if (blank($state)) {
            return 'Belum ada aktivitas';
        }

        return CarbonImmutable::parse((string) $state)
            ->timezone(StreakService::TIMEZONE)
            ->locale('id')
            ->isoFormat('D MMM YYYY');
    }

    /**
     * Latest Jakarta activity: a recorded day, or a finished lesson when no day was stored.
     */
    private static function lastActiveExpression(): string
    {
        $daily = '(select max(daily_activities.date) from daily_activities where daily_activities.user_id = users.id)';
        $attempt = '(select max(lesson_attempts.completed_at) from lesson_attempts where lesson_attempts.user_id = users.id and lesson_attempts.completed_at is not null)';

        return "case when {$daily} is null then {$attempt} when {$attempt} is null then {$daily} when {$daily} >= {$attempt} then {$daily} else {$attempt} end";
    }
}
