import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { useState } from 'react';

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
    const tokens = text.split(/("[^"]*"|'[^']*')/g);

    return tokens.map((token, idx) => {
        if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
            return (
                <span key={idx} className="text-[#86EFAC]">
                    {token}
                </span>
            );
        }

        return <span key={idx}>{token}</span>;
    });
}

export function FillBlank({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const { prompt, code } = splitPromptAndCode(question.question);
    const codeLines = code.split('\n');
    const blankCount = Math.max(code.split('___').length - 1, 0);
    const [values, setValues] = useState<string[]>(() => Array.from({ length: blankCount }, () => ''));
    const ready = blankCount > 0 && values.every((value) => value.trim() !== '');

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

            <div className="space-y-2.5">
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

                    <div className="overflow-x-auto px-4 py-4 font-mono text-sm leading-9 text-[#E6E9F5]">
                        {codeLines.map((line, lineIdx) => {
                            const parts = line.split('___');
                            const blanksInLine = parts.length - 1;

                            return (
                                <div key={lineIdx} className="flex items-center gap-3 whitespace-pre">
                                    <span className="w-5 shrink-0 text-right text-xs text-[#64748B] select-none">{lineIdx + 1}</span>
                                    <div className="min-w-0 flex-1">
                                        {parts.map((part, partIdx) => {
                                            let blankEl = null;

                                            if (partIdx < blanksInLine) {
                                                const currentIdx = runningBlankIndex;
                                                runningBlankIndex += 1;
                                                const value = values[currentIdx] ?? '';

                                                blankEl = (
                                                    <span className="relative mx-0.5 inline-block min-h-9 min-w-[4.5rem] align-middle">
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
                                                            onChange={(event) => {
                                                                const next = [...values];
                                                                next[currentIdx] = event.target.value;
                                                                setValues(next);
                                                            }}
                                                            className="bg-editor-raised focus:ring-brand/40 absolute inset-0 h-full w-full rounded-xl border-2 border-dashed border-[#A855F7] px-2.5 text-center font-mono text-sm font-bold text-white outline-none placeholder:text-[#9AA3C7] focus:border-solid focus:border-[#3B82F6] focus:ring-3"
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

                <p className="text-muted text-xs font-semibold">Ketik jawabanmu langsung di kotak bergaris.</p>
            </div>
        </QuestionFrame>
    );
}
