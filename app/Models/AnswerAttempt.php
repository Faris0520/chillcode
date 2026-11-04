<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnswerAttempt extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'lesson_attempt_id',
        'question_id',
        'answer',
        'is_correct',
        'is_retry',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'answer' => 'array',
            'is_correct' => 'boolean',
            'is_retry' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<LessonAttempt, $this>
     */
    public function lessonAttempt(): BelongsTo
    {
        return $this->belongsTo(LessonAttempt::class);
    }

    /**
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class);
    }
}
