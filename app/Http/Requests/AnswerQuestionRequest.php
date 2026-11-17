<?php

namespace App\Http\Requests;

use App\Models\LessonAttempt;
use App\Models\Question;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AnswerQuestionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $attempt = $this->route('attempt');

        return $attempt instanceof LessonAttempt
            && ($this->user()?->can('answer', $attempt) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'question_id' => ['required', 'integer', Rule::exists('questions', 'id')],
            'answer' => ['required', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'question_id.required' => 'Pilih soal yang ingin dijawab.',
            'question_id.integer' => 'Soal tidak valid.',
            'question_id.exists' => 'Soal tidak ditemukan.',
            'answer.required' => 'Jawaban wajib diisi.',
            'answer.array' => 'Jawaban harus berupa data soal.',
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->has('question_id')) {
                    return;
                }

                $attempt = $this->route('attempt');
                $question = Question::query()->find($this->integer('question_id'));

                if (! $attempt instanceof LessonAttempt || $question === null || $question->lesson_id !== $attempt->lesson_id) {
                    $validator->errors()->add('question_id', 'Soal ini bukan bagian dari materi yang sedang dikerjakan.');
                }
            },
        ];
    }
}
