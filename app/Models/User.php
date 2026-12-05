<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Services\StreakService;
use Carbon\CarbonImmutable;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'xp',
        'level',
        'current_streak',
        'longest_streak',
        'last_streak_date',
        'daily_goal',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'xp' => 'integer',
            'level' => 'integer',
            'current_streak' => 'integer',
            'longest_streak' => 'integer',
            'last_streak_date' => 'date',
            'daily_goal' => 'integer',
        ];
    }

    /**
     * Determine whether the user is an administrator.
     */
    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    /**
     * Determine whether the user is a learner.
     */
    public function isLearner(): bool
    {
        return $this->role === UserRole::Learner;
    }

    /**
     * Determine whether the user can access administrative panels.
     */
    public function canAccessPanel(?Panel $panel = null): bool
    {
        return $this->isAdmin();
    }

    /**
     * Unmastered dictionary terms that are due for review.
     *
     * This is shared with the client and is not a users-table column.
     */
    protected function reviewDue(): Attribute
    {
        return Attribute::get(fn (): int => $this->userTerms()
            ->where('mastered', false)
            ->whereDate('next_review_at', '<=', CarbonImmutable::now(StreakService::TIMEZONE)->toDateString())
            ->count());
    }

    /**
     * @return HasMany<LessonAttempt, $this>
     */
    public function lessonAttempts(): HasMany
    {
        return $this->hasMany(LessonAttempt::class);
    }

    /**
     * @return HasMany<UserTerm, $this>
     */
    public function userTerms(): HasMany
    {
        return $this->hasMany(UserTerm::class);
    }

    /**
     * @return HasMany<DailyActivity, $this>
     */
    public function dailyActivities(): HasMany
    {
        return $this->hasMany(DailyActivity::class);
    }

    /**
     * @return HasMany<ReviewSession, $this>
     */
    public function reviewSessions(): HasMany
    {
        return $this->hasMany(ReviewSession::class);
    }

    /**
     * @return BelongsToMany<Badge, $this>
     */
    public function badges(): BelongsToMany
    {
        return $this->belongsToMany(Badge::class, 'user_badges')
            ->withPivot('earned_at')
            ->withTimestamps();
    }
}
