<?php

namespace App\Models;

use App\Enums\QuestionType;
use Database\Factories\QuestionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * JSON shapes for `options` and `answer_key`, by `type`:
 *
 * - multiple_choice: options = ["a", "b", "c", "d"], answer_key = {"index": 2} (0-based).
 * - arrange_code: options = ["scrambled line", ...], answer_key = {"position": ["correct line", ...]}.
 * - fill_blank: options is null. `question` contains `___`. answer_key = {"answer": [["print"]]}
 *   (one array of accepted variants per blank).
 * - find_bug: options = ["code line", ...], answer_key = {"line": 3} (1-based).
 */
class Question extends Model
{
    /** @use HasFactory<QuestionFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'lesson_id',
        'type',
        'question',
        'question_translation',
        'options',
        'answer_key',
        'explanation',
        'explanation_translation',
        'position',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'answer_key',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => QuestionType::class,
            'options' => 'array',
            'answer_key' => 'array',
            'position' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Lesson, $this>
     */
    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
