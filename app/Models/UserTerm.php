<?php

namespace App\Models;

use App\Enums\TermSource;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserTerm extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'term_id',
        'box',
        'mastered',
        'source',
        'next_review_at',
        'last_reviewed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'box' => 'integer',
            'mastered' => 'boolean',
            'source' => TermSource::class,
            'next_review_at' => 'date',
            'last_reviewed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Term, $this>
     */
    public function term(): BelongsTo
    {
        return $this->belongsTo(Term::class);
    }
}
