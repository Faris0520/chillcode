<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyActivity extends Model
{
    protected $table = 'daily_activities';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'date',
        'lessons_passed',
        'reviews_completed',
        'xp_earned',
        'goal_reached',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date' => 'date',
            'lessons_passed' => 'integer',
            'reviews_completed' => 'integer',
            'xp_earned' => 'integer',
            'goal_reached' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
