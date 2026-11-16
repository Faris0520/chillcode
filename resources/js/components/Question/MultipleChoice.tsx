import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function MultipleChoice({ question, locked, result, onSubmit }: QuestionComponentProps) {
    const [selected, setSelected] = useState<number | null>(null);
    const options = question.options ?? [];
    const correctIndex = result?.correct_answer.index;

    return (
        <QuestionFrame
            footer={
                result === null ? (
                    <CheckBar disabled={locked || selected === null} onClick={() => selected !== null && onSubmit({ index: selected })} />
                ) : undefined
            }
        >
            <QuestionPrompt question={question} />
            <div className="space-y-3">
                {options.map((option, index) => {
                    const isCorrect = result !== null && correctIndex === index;
                    const isWrong = result !== null && selected === index && correctIndex !== index;
                    const isSelected = selected === index;

                    return (
                        <button
                            key={`${option}-${index}`}
                            type="button"
                            disabled={locked}
                            aria-pressed={isSelected}
                            onClick={() => setSelected(index)}
                            className={cn(
                                'flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors',
                                isCorrect && 'border-forest bg-forest-soft',
                                isWrong && 'border-cherry bg-cherry-soft',
                                !result && isSelected && 'border-brand bg-brand-soft shadow-[0_3px_0_var(--color-brand-dark)]',
                                !result && !isSelected && 'border-line bg-white',
                                result && !isCorrect && !isWrong && 'border-line bg-white',
                            )}
                        >
                            <span className="bg-snow text-ink flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black">
                                {index + 1}
                            </span>
                            <span className="text-ink text-[15px] font-bold">{option}</span>
                        </button>
                    );
                })}
            </div>
        </QuestionFrame>
    );
}
