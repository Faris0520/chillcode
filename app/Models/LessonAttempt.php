<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LessonAttempt extends Model
{
    protected $table = 'lesson_attempts';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'lesson_id',
        'attempt_number',
        'total_questions',
        'correct_count',
        'accuracy',
        'passed',
        'xp_earned',
        'translation_open_count',
        'started_at',
        'completed_at',
        'completion_result',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer',
            'total_questions' => 'integer',
            'correct_count' => 'integer',
            'accuracy' => 'decimal:2',
            'passed' => 'boolean',
            'xp_earned' => 'integer',
            'translation_open_count' => 'integer',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'completion_result' => 'array',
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
     * @return BelongsTo<Lesson, $this>
     */
    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    /**
     * @return HasMany<AnswerAttempt, $this>
     */
    public function answerAttempts(): HasMany
    {
        return $this->hasMany(AnswerAttempt::class);
    }
}
