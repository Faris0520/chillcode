<?php

namespace App\Http\Resources;

use App\Enums\QuestionType;
use App\Models\Question;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;

/**
 * @mixin Question
 */
class QuestionResource extends JsonResource
{
    public function __construct($resource, private readonly bool $includeTranslation = false)
    {
        parent::__construct($resource);
    }

    /**
     * @param  Collection<int, Question>  $questions
     * @return list<array<string, mixed>>
     */
    public static function collectionFor(Collection $questions, bool $includeTranslation): array
    {
        return $questions
            ->map(fn (Question $question): array => (new self($question, $includeTranslation))->resolve())
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var Question $question */
        $question = $this->resource;
        $type = $question->type instanceof QuestionType ? $question->type->value : (string) $question->type;

        $data = [
            'id' => $question->id,
            'type' => $type,
            'question' => $question->question,
            'options' => $question->options,
            'position' => $question->position,
        ];

        if ($this->includeTranslation) {
            $data['question_translation'] = $question->question_translation;
        }

        return $data;
    }
}
