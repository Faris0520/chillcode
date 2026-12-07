import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { tokenizePythonLine, type PythonTokenType } from '@/lib/python';
import { cn } from '@/lib/utils';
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

function splitPromptAndCode(raw: string): { prompt: string | null; code: string } {
    const newlineIndex = raw.indexOf('\n');

    if (newlineIndex === -1) {
        return { prompt: null, code: raw };
    }

    const firstLine = raw.slice(0, newlineIndex).trim();
    const rest = raw.slice(newlineIndex + 1);

    if (firstLine !== '' && !firstLine.includes('___') && rest.includes('___')) {
        return { prompt: firstLine, code: rest };
    }

    return { prompt: null, code: raw };
}

function renderCodeSegment(text: string) {
    if (text === '') return null;
    return tokenizePythonLine(text).map((token, idx) => (
        <span key={idx} className={tokenStyles[token.type]}>
            {token.value}
        </span>
    ));
}

export function FillBlank({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const { prompt, code } = splitPromptAndCode(question.question);
    const codeLines = code.split('\n');
    const blankCount = Math.max(code.split('___').length - 1, 0);
    const [values, setValues] = useState<string[]>(() => Array.from({ length: blankCount }, () => ''));
    const ready = blankCount > 0 && values.every((value) => value.trim() !== '');
    const expectedAnswers = result?.correct_answer.answer ?? [];

    let runningBlankIndex = 0;

    return (
        <QuestionFrame footer={result === null ? <CheckBar disabled={locked || !ready} onClick={() => onSubmit({ answer: values })} /> : undefined}>
            <QuestionPrompt
                question={question}
                promptOverride={prompt ?? undefined}
                showQuestion={prompt !== null}
                level={level}
                terms={terms}
                onOpenTranslation={onOpenTranslation}
            />

            <div className="space-y-3">
                <div
                    className={cn(
                        'border-editor-line bg-editor overflow-hidden rounded-2xl border shadow-[0_8px_24px_rgba(15,23,42,0.14)]',
                        result && result.is_correct && 'cc-cheer ring-forest/60 ring-2',
                        result && !result.is_correct && 'cc-shake ring-cherry/60 ring-2',
                    )}
                >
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

                    <div className="overflow-x-auto px-4 py-4 font-mono text-sm leading-10 text-[#E2E8F0]">
                        {codeLines.map((line, lineIdx) => {
                            const parts = line.split('___');
                            const blanksInLine = parts.length - 1;

                            return (
                                <div key={lineIdx} className="flex items-center gap-3 whitespace-pre">
                                    <span className="w-5 shrink-0 text-right text-xs text-[#64748B] tabular-nums select-none">
                                        {lineIdx + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        {parts.map((part, partIdx) => {
                                            let blankEl = null;

                                            if (partIdx < blanksInLine) {
                                                const currentIdx = runningBlankIndex;
                                                runningBlankIndex += 1;
                                                const value = values[currentIdx] ?? '';
                                                const isAnswerCorrect = result?.is_correct === true;
                                                const isAnswerWrong = result?.is_correct === false;

                                                blankEl = (
                                                    <span className="relative mx-1 inline-block min-h-10 min-w-[4.75rem] align-middle">
                                                        <span
                                                            className="invisible inline-block px-3 py-1 font-mono text-sm font-bold whitespace-pre"
                                                            aria-hidden="true"
                                                        >
                                                            {value === '' ? 'print' : value}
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
                                                            aria-label={`Bagian kosong ${currentIdx + 1}`}
                                                            onFocus={(event) => {
                                                                event.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                                            }}
                                                            onChange={(event) => {
                                                                const next = [...values];
                                                                next[currentIdx] = event.target.value;
                                                                setValues(next);
                                                            }}
                                                            className={cn(
                                                                'bg-editor-raised absolute inset-0 h-full w-full rounded-xl border-2 px-2.5 text-center font-mono text-sm font-bold text-white outline-none transition-[border-color,background-color] duration-150 placeholder:text-[#94A3B8]',
                                                                !result &&
                                                                    'border-dashed border-[#A78BFA] focus:border-solid focus:border-[#7DD3FC] focus:ring-2 focus:ring-[#7DD3FC]/35',
                                                                isAnswerCorrect && 'border-solid border-[#34D399] bg-[#064E3B]/70 text-[#A7F3D0]',
                                                                isAnswerWrong && 'border-solid border-[#FB7185] bg-[#881337]/60 text-[#FFE4E6]',
                                                            )}
                                                        />
                                                    </span>
                                                );
                                            }

                                            return (
                                                <span key={partIdx}>
                                                    {renderCodeSegment(part)}
                                                    {blankEl}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {result && !result.is_correct && expectedAnswers.length > 0 ? (
                    <div className="bg-snow border-line rounded-xl border px-3.5 py-2.5 text-xs font-bold">
                        <span className="text-muted">Jawaban yang tepat: </span>
                        <span className="text-ink font-mono">{expectedAnswers.join(', ')}</span>
                    </div>
                ) : (
                    <p className="text-muted text-xs font-semibold">Ketik jawabanmu langsung di kotak bergaris.</p>
                )}
            </div>
        </QuestionFrame>
    );
}
