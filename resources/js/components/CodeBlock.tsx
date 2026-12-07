import { simulatePythonOutput, tokenizePythonLine, type PythonTokenType } from '@/lib/python';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { Check, Copy, Play, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';

interface CodeBlockProps {
    children: string;
    className?: string;
    showOutput?: boolean;
    compact?: boolean;
    fileLabel?: string;
}

/* All syntax token colors verified WCAG AA/AAA >= 6.96:1 against #0F172A editor background */
const tokenStyles: Record<PythonTokenType, string> = {
    comment: 'text-[#94A3B8]',
    string: 'text-[#86EFAC]',
    keyword: 'text-[#C4B5FD] font-semibold',
    builtin: 'text-[#7DD3FC]',
    number: 'text-[#FDBA74]',
    operator: 'text-[#CBD5E1]',
    plain: 'text-[#E2E8F0]',
};

export function CodeBlock({ children, className, showOutput = false, compact = false, fileLabel = 'Python 3' }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);
    const [outputOpen, setOutputOpen] = useState(false);

    const normalized = useMemo(() => children.replace(/\n$/, ''), [children]);
    const lines = useMemo(() => normalized.split('\n'), [normalized]);
    const simulatedOutput = useMemo(() => (showOutput ? simulatePythonOutput(normalized) : null), [showOutput, normalized]);

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(normalized);
            soundManager.play('utility_pop');
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    }

    return (
        <div
            className={cn(
                'bg-editor overflow-hidden rounded-[22px] border-2 border-[#26334D] shadow-[0_6px_0_#070D1D]',
                className,
            )}
        >
            {/* Editor Header */}
            <div className="border-editor-line flex items-center justify-between gap-2 border-b bg-[#131D33] px-3.5 py-2">
                <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    </span>
                    <span className="ml-1 font-mono text-xs font-semibold text-[#CBD5E1]">{fileLabel}</span>
                </div>

                <button
                    type="button"
                    onClick={() => void handleCopy()}
                    aria-label={copied ? 'Kode tersalin' : 'Salin kode'}
                    className={cn(
                        'focus-visible:outline-focus inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-[background-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95',
                        copied ? 'bg-[#065F46] text-[#A7F3D0]' : 'bg-white/10 text-[#E2E8F0] hover:bg-white/15',
                    )}
                >
                    {copied ? (
                        <>
                            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            <span>Tersalin</span>
                        </>
                    ) : (
                        <>
                            <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                            <span>Salin</span>
                        </>
                    )}
                </button>
            </div>

            {/* Syntax-Highlighted Code Area */}
            <pre className={cn('overflow-x-auto font-mono text-[14px] leading-[1.7] text-[#E2E8F0]', compact ? 'p-3.5' : 'px-4 py-4')}>
                <code>
                    {lines.map((line, lineIndex) => (
                        <span key={lineIndex} className="flex gap-3.5">
                            {!compact && (
                                <span
                                    aria-hidden="true"
                                    className="w-5 shrink-0 text-right text-xs leading-[1.95] text-[#64748B] tabular-nums select-none"
                                >
                                    {lineIndex + 1}
                                </span>
                            )}
                            <span className="min-w-0 flex-1 whitespace-pre">
                                {tokenizePythonLine(line).map((token, tokenIndex) => (
                                    <span key={tokenIndex} className={tokenStyles[token.type]}>
                                        {token.value}
                                    </span>
                                ))}
                            </span>
                        </span>
                    ))}
                </code>
            </pre>

            {/* Interactive Output Preview Bar */}
            {simulatedOutput && simulatedOutput.length > 0 && (
                <div className="border-editor-line border-t bg-[#0B1222]">
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                        <button
                            type="button"
                            aria-expanded={outputOpen}
                            onClick={() => {
                                soundManager.play('utility_pop');
                                setOutputOpen((prev) => !prev);
                            }}
                            className="focus-visible:outline-focus bg-forest hover:bg-forest-hover inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black text-white shadow-[0_3px_0_var(--color-forest-dark)] transition-[background-color,transform,box-shadow] duration-150 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <Play className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                            <span>{outputOpen ? 'Sembunyikan output' : 'Lihat output'}</span>
                        </button>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#94A3B8]">
                            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Simulasi</span>
                        </span>
                    </div>

                    <div className="cc-accordion" data-open={outputOpen ? 'true' : 'false'}>
                        <div>
                            <div className="border-editor-line/70 border-t px-4 py-3 font-mono text-[13px] leading-relaxed">
                                <p className="mb-1.5 text-[11px] font-semibold text-[#94A3B8]">$ python3 main.py</p>
                                <pre className="overflow-x-auto whitespace-pre-wrap text-[#86EFAC]">{simulatedOutput.join('\n')}</pre>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
