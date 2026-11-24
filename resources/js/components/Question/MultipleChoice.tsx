import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function MultipleChoice({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const [selected, setSelected] = useState<number | null>(null);
    const options = question.options ?? [];
    const correctIndex = result?.correct_answer.index;

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (locked || event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            const target = event.target;

            if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                return;
            }

            const choice = Number(event.key);

            if (!Number.isInteger(choice) || choice < 1 || choice > options.length) {
                return;
            }

            event.preventDefault();
            setSelected(choice - 1);
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [locked, options.length]);

    return (
        <QuestionFrame
            footer={
                result === null ? (
                    <CheckBar disabled={locked || selected === null} onClick={() => selected !== null && onSubmit({ index: selected })} />
                ) : undefined
            }
        >
            <QuestionPrompt question={question} level={level} terms={terms} onOpenTranslation={onOpenTranslation} />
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
                                'focus-visible:outline-focus flex min-h-14 w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-3 focus-visible:outline-offset-2',
                                isCorrect && 'border-forest bg-forest-soft shadow-[0_3px_0_var(--color-forest)]',
                                isWrong && 'border-cherry bg-cherry-soft shadow-[0_3px_0_var(--color-cherry)]',
                                !result && isSelected && 'border-brand bg-brand-soft shadow-[0_3px_0_var(--color-brand-dark)]',
                                !result && !isSelected && 'border-line bg-white shadow-[0_3px_0_#E2E6F2] hover:bg-[#FAFBFD]',
                                result && !isCorrect && !isWrong && 'border-line bg-white opacity-75',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-black',
                                    !result && isSelected
                                        ? 'border-brand/40 bg-brand text-white'
                                        : 'border-line text-muted bg-white',
                                )}
                            >
                                {index + 1}
                            </span>
                            <span className="text-ink text-[15px] font-bold">{option}</span>
                            {isCorrect && <span className="text-forest ml-auto text-xs font-black">Benar</span>}
                            {isWrong && <span className="text-cherry ml-auto text-xs font-black">Salah</span>}
                        </button>
                    );
                })}
            </div>
        </QuestionFrame>
    );
}
