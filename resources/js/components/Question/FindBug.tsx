import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { cn } from '@/lib/utils';
import { Bug, Check } from 'lucide-react';
import { useState } from 'react';

export function FindBug({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const lines = question.options ?? [];
    const [selected, setSelected] = useState<number | null>(null);
    const correctLine = result?.correct_answer.line;

    return (
        <QuestionFrame
            footer={
                result === null ? (
                    <CheckBar disabled={locked || selected === null} onClick={() => selected !== null && onSubmit({ line: selected })} />
                ) : undefined
            }
        >
            <QuestionPrompt question={question} level={level} terms={terms} onOpenTranslation={onOpenTranslation} />
            <p className="text-muted text-sm font-semibold">Ketuk baris yang salah.</p>
            <div className="border-editor-line bg-editor overflow-hidden rounded-2xl border shadow-sm">
                <div className="border-editor-line flex items-center justify-between border-b px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" aria-hidden="true" />
                        <span className="ml-2 font-mono text-xs font-semibold text-[#9AA3C7]">main.py</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-wider text-[#9AA3C7] uppercase">PYTHON</span>
                </div>
                <div className="space-y-2 p-3">
                {lines.map((line, index) => {
                    const lineNumber = index + 1;
                    const isCorrect = result !== null && correctLine === lineNumber;
                    const isWrong = result !== null && selected === lineNumber && correctLine !== lineNumber;
                    const isSelected = selected === lineNumber;

                    return (
                        <button
                            key={`${line}-${lineNumber}`}
                            type="button"
                            disabled={locked}
                            aria-pressed={isSelected}
                            onClick={() => setSelected(lineNumber)}
                            className={cn(
                                'focus-visible:outline-focus flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left font-mono text-sm focus-visible:outline-3 focus-visible:outline-offset-2',
                                isCorrect && 'border-forest bg-forest/20 text-white',
                                isWrong && 'border-cherry bg-cherry/20 text-white',
                                !result && isSelected && 'border-brand bg-editor-raised text-[#E6E9F5]',
                                !isCorrect && !isWrong && !(isSelected && !result) && 'border-editor-line bg-editor-raised text-[#E6E9F5]',
                            )}
                        >
                            <span className="flex min-w-0 flex-1 items-center gap-2">
                                <span className="w-6 shrink-0 text-right text-xs text-[#9AA3C7]">{lineNumber}</span>
                                <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre">{line}</code>
                            </span>
                            {isCorrect && (
                                <>
                                    <span className="sr-only">Jawaban benar</span>
                                    <Check className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                                </>
                            )}
                            {isWrong && (
                                <>
                                    <span className="sr-only">Pilihan salah</span>
                                    <Bug className="h-4 w-4 shrink-0 text-[#FF8A8A]" aria-hidden="true" />
                                </>
                            )}
                            {isSelected && !result && <Bug className="h-4 w-4 shrink-0 text-[#FF8A8A]" aria-hidden="true" />}
                        </button>
                    );
                })}
                </div>
            </div>
        </QuestionFrame>
    );
}
