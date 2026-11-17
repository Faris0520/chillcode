import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { useState } from 'react';

export function FillBlank({ question, locked, result, onSubmit }: QuestionComponentProps) {
    const parts = question.question.split('___');
    const blankCount = Math.max(parts.length - 1, 0);
    const [values, setValues] = useState<string[]>(() => Array.from({ length: blankCount }, () => ''));
    const ready = blankCount > 0 && values.every((value) => value.trim() !== '');

    return (
        <QuestionFrame footer={result === null ? <CheckBar disabled={locked || !ready} onClick={() => onSubmit({ answer: values })} /> : undefined}>
            <QuestionPrompt question={question} showQuestion={false} />
            <div className="border-editor-line bg-editor overflow-x-auto rounded-2xl border px-4 py-4 font-mono text-sm leading-8 whitespace-pre-wrap text-[#E6E9F5]">
                {parts.map((part, index) => (
                    <span key={index}>
                        {part}
                        {index < blankCount && (
                            <input
                                type="text"
                                value={values[index] ?? ''}
                                disabled={locked}
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                                aria-label={`Bagian kosong ${index + 1}`}
                                onChange={(event) => {
                                    const next = [...values];
                                    next[index] = event.target.value;
                                    setValues(next);
                                }}
                                className="border-editor-line bg-editor-raised focus:border-brand mx-1 inline-block w-28 max-w-full rounded-lg border px-2 py-1 align-middle font-mono text-sm text-[#7CC4FF] outline-none"
                            />
                        )}
                    </span>
                ))}
            </div>
        </QuestionFrame>
    );
}
