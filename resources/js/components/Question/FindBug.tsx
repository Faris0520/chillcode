import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { tokenizePythonLine, type PythonTokenType } from '@/lib/python';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { Bug, Check } from 'lucide-react';
import { useState } from 'react';

const tokenStyles: Record<PythonTokenType, string> = {
    comment: 'text-[#94A3B8]',
    string: 'text-[#86EFAC]',
    keyword: 'text-[#C4B5FD] font-semibold',
    builtin: 'text-[#7DD3FC]',
    number: 'text-[#FDBA74]',
    operator: 'text-[#CBD5E1]',
    plain: 'text-[#E2E8F0]',
};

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
            <p className="text-muted text-sm font-semibold">Ketuk baris kode yang mengandung bug.</p>
            <div className="border-editor-line bg-editor overflow-hidden rounded-2xl border shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
                <div className="border-editor-line flex items-center justify-between border-b bg-[#131D33] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                        </span>
                        <span className="ml-1 font-mono text-xs font-semibold text-[#CBD5E1]">main.py</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#94A3B8]">Python 3</span>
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
                                onClick={() => {
                                    if (selected !== lineNumber) {
                                        soundManager.play('select');
                                    }
                                    setSelected(lineNumber);
                                }}
                                className={cn(
                                    'focus-visible:outline-focus flex min-h-12 w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left font-mono text-sm transition-[background-color,border-color,transform] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2',
                                    isCorrect && 'cc-cheer border-[#34D399] bg-[#065F46]/40 text-white',
                                    isWrong && 'cc-shake border-[#FB7185] bg-[#9F1239]/40 text-white',
                                    !result && isSelected && 'border-[#A78BFA] bg-[#2E1065]/60 text-white ring-1 ring-[#A78BFA]/50',
                                    !isCorrect &&
                                        !isWrong &&
                                        !(isSelected && !result) &&
                                        'border-editor-line bg-editor-raised text-[#E2E8F0] hover:border-[#475569]',
                                )}
                            >
                                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <span className="w-5 shrink-0 text-right text-xs text-[#94A3B8] tabular-nums">{lineNumber}</span>
                                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre">
                                        {tokenizePythonLine(line).map((token, tokenIdx) => (
                                            <span key={tokenIdx} className={tokenStyles[token.type]}>
                                                {token.value}
                                            </span>
                                        ))}
                                    </code>
                                </span>
                                {isCorrect && (
                                    <>
                                        <span className="sr-only">Jawaban benar</span>
                                        <Check className="h-4 w-4 shrink-0 text-[#6EE7B7]" strokeWidth={2.6} aria-hidden="true" />
                                    </>
                                )}
                                {isWrong && (
                                    <>
                                        <span className="sr-only">Pilihan salah</span>
                                        <Bug className="h-4 w-4 shrink-0 text-[#FDA4AF]" aria-hidden="true" />
                                    </>
                                )}
                                {isSelected && !result && <Bug className="h-4 w-4 shrink-0 text-[#C4B5FD]" aria-hidden="true" />}
                            </button>
                        );
                    })}
                </div>
            </div>
        </QuestionFrame>
    );
}
