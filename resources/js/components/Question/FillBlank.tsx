import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { useState } from 'react';

export function FillBlank({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const parts = question.question.split('___');
    const blankCount = Math.max(parts.length - 1, 0);
    const [values, setValues] = useState<string[]>(() => Array.from({ length: blankCount }, () => ''));
    const ready = blankCount > 0 && values.every((value) => value.trim() !== '');

    return (
        <QuestionFrame footer={result === null ? <CheckBar disabled={locked || !ready} onClick={() => onSubmit({ answer: values })} /> : undefined}>
            <QuestionPrompt question={question} showQuestion={false} level={level} terms={terms} onOpenTranslation={onOpenTranslation} />
            <div className="border-editor-line bg-editor max-w-full min-w-0 overflow-x-auto rounded-2xl border px-4 py-4 font-mono text-sm leading-8 whitespace-pre-wrap text-[#E6E9F5]">
                {parts.map((part, index) => {
                    const value = values[index] ?? '';

                    return (
                        <span key={index}>
                            {part}
                            {index < blankCount && (
                                <span className="relative mx-1 inline-block min-h-10 align-middle">
                                    <span className="invisible inline-block px-2 py-1 font-mono text-base whitespace-pre" aria-hidden="true">
                                        {value === '' ? '___' : value}
                                    </span>
                                    <input
                                        type="text"
                                        value={value}
                                        disabled={locked}
                                        placeholder="___"
                                        autoCapitalize="off"
                                        autoComplete="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                        aria-label={`Bagian kosong ${index + 1}`}
                                        onChange={(event) => {
                                            const next = [...values];
                                            next[index] = event.target.value;
                                            setValues(next);
                                        }}
                                        className="border-editor-line bg-editor-raised focus-visible:outline-focus absolute inset-0 h-full w-full rounded-lg border px-2 font-mono text-base text-[#7CC4FF] outline-none placeholder:text-[#9AA3C7] focus-visible:outline-3 focus-visible:outline-offset-2"
                                    />
                                </span>
                            )}
                        </span>
                    );
                })}
            </div>
        </QuestionFrame>
    );
}
