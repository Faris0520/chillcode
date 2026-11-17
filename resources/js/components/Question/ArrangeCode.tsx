import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

function shuffleLines(lines: string[]): string[] {
    const copy = [...lines];

    for (let index = copy.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        const current = copy[index] ?? '';
        copy[index] = copy[swapIndex] ?? current;
        copy[swapIndex] = current;
    }

    return copy;
}

export function ArrangeCode({ question, locked, result, onSubmit }: QuestionComponentProps) {
    const [lines, setLines] = useState(() => shuffleLines(question.options ?? []));

    function move(index: number, direction: -1 | 1) {
        if (locked) {
            return;
        }

        const target = index + direction;

        if (target < 0 || target >= lines.length) {
            return;
        }

        setLines((current) => {
            const next = [...current];
            const moving = next[index] ?? '';
            next[index] = next[target] ?? moving;
            next[target] = moving;

            return next;
        });
    }

    return (
        <QuestionFrame
            footer={result === null ? <CheckBar disabled={locked || lines.length === 0} onClick={() => onSubmit({ position: lines })} /> : undefined}
        >
            <QuestionPrompt question={question} />
            <p className="text-muted text-sm font-semibold">Susun baris dari atas ke bawah. Pakai tombol naik dan turun.</p>
            <ol className="space-y-2">
                {lines.map((line, index) => (
                    <li key={`${line}-${index}`} className="flex items-stretch gap-2">
                        <div className="border-editor-line bg-editor min-w-0 flex-1 overflow-x-auto rounded-xl border px-3 py-2">
                            <code className="block font-mono text-sm whitespace-pre text-[#E6E9F5]">{line}</code>
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                            <button
                                type="button"
                                aria-label={`Naikkan baris ${index + 1}`}
                                disabled={locked || index === 0}
                                onClick={() => move(index, -1)}
                                className="border-line text-ink flex h-11 w-11 items-center justify-center rounded-xl border bg-white disabled:opacity-40"
                            >
                                <ChevronUp className="h-5 w-5" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                aria-label={`Turunkan baris ${index + 1}`}
                                disabled={locked || index === lines.length - 1}
                                onClick={() => move(index, 1)}
                                className="border-line text-ink flex h-11 w-11 items-center justify-center rounded-xl border bg-white disabled:opacity-40"
                            >
                                <ChevronDown className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                    </li>
                ))}
            </ol>
        </QuestionFrame>
    );
}
