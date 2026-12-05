<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReviewSession extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'total_terms',
        'correct_count',
        'xp_earned',
        'card_ids',
        'answered_ids',
        'started_at',
        'completed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_terms' => 'integer',
            'correct_count' => 'integer',
            'xp_earned' => 'integer',
            'card_ids' => 'array',
            'answered_ids' => 'array',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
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
