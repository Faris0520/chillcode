import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle } from 'lucide-react';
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
            const next = choice - 1;
            if (selected !== next) {
                soundManager.play('select');
            }
            setSelected(next);
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [locked, options.length, selected]);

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
                            onClick={() => {
                                if (selected !== index) {
                                    soundManager.play('select');
                                }
                                setSelected(index);
                            }}
                            className={cn(
                                'focus-visible:outline-focus flex min-h-[58px] w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-2',
                                isCorrect && 'cc-cheer border-forest bg-forest-soft shadow-[0_4px_0_var(--color-forest)]',
                                isWrong && 'cc-shake border-cherry bg-cherry-soft shadow-[0_4px_0_var(--color-cherry)]',
                                !result &&
                                    isSelected &&
                                    'border-brand bg-brand-soft shadow-[0_4px_0_var(--color-brand-dark)] motion-safe:active:translate-y-[3px] active:shadow-none',
                                !result &&
                                    !isSelected &&
                                    'border-[#DCE0EE] hover:border-brand-light hover:bg-snow/70 bg-white shadow-[0_4px_0_#DCE0EE] motion-safe:active:translate-y-[3px] active:shadow-none',
                                result && !isCorrect && !isWrong && 'border-line bg-white opacity-60',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-black tabular-nums transition-colors duration-150',
                                    isCorrect && 'border-forest bg-forest text-white',
                                    isWrong && 'border-cherry bg-cherry text-white',
                                    !result && isSelected && 'border-brand bg-brand text-white',
                                    !result && !isSelected && 'border-line-strong text-muted bg-snow',
                                    result && !isCorrect && !isWrong && 'border-line text-muted bg-snow',
                                )}
                            >
                                {index + 1}
                            </span>
                            <span className="text-ink min-w-0 flex-1 text-[15px] leading-snug font-bold break-words">{option}</span>
                            {isCorrect && (
                                <span className="text-forest ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-black">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                                    <span>Benar</span>
                                </span>
                            )}
                            {isWrong && (
                                <span className="text-cherry ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-black">
                                    <XCircle className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                                    <span>Salah</span>
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </QuestionFrame>
    );
}
