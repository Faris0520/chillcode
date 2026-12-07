import { ChillButton } from '@/components/ChillButton';
import { Mascot } from '@/components/Mascot';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

const choiceOptions = [
    'Reads text from the keyboard',
    'Displays output on the screen',
    'Saves the program to a file',
    'Deletes the text from the screen',
];

const correctChoice = 1;

type Step = 'choice' | 'blank' | 'done';
type Result = 'correct' | 'wrong' | null;

interface WelcomePracticeProps {
    startHref: string;
    startLabel: string;
}

export function WelcomePractice({ startHref, startLabel }: WelcomePracticeProps) {
    const [step, setStep] = useState<Step>('choice');
    const [selected, setSelected] = useState<number | null>(null);
    const [blank, setBlank] = useState('');
    const [result, setResult] = useState<Result>(null);
    const [nudge, setNudge] = useState('');
    const nextRef = useRef<HTMLButtonElement>(null);
    const nudgeId = useId();
    const feedbackId = useId();

    useEffect(() => {
        if (result) {
            nextRef.current?.focus();
        }
    }, [result, step]);

    useEffect(() => {
        if (step !== 'choice' || result !== null) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target;
            if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
                return;
            }

            const number = Number(event.key);
            if (number >= 1 && number <= choiceOptions.length) {
                const next = number - 1;
                if (selected !== next) {
                    soundManager.play('select');
                }
                setSelected(next);
                setNudge('');
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [step, result, selected]);

    function resetAttempt() {
        setResult(null);
        setNudge('');
        if (step === 'choice') {
            setSelected(null);
        }
        if (step === 'blank') {
            setBlank('');
        }
    }

    function checkChoice() {
        if (selected === null) {
            setNudge('Pilih salah satu jawaban dulu.');
            return;
        }

        const isCorrect = selected === correctChoice;
        setNudge('');
        setResult(isCorrect ? 'correct' : 'wrong');
        soundManager.play(isCorrect ? 'correct' : 'wrong');
    }

    function checkBlank() {
        const answer = blank.trim();

        if (answer === '') {
            setNudge('Isi nama function dulu.');
            return;
        }

        const isCorrect = answer === 'print';
        setNudge('');
        setResult(isCorrect ? 'correct' : 'wrong');
        soundManager.play(isCorrect ? 'correct' : 'wrong');
    }

    function restart() {
        setStep('choice');
        setSelected(null);
        setBlank('');
        setResult(null);
        setNudge('');
    }

    return (
        <div className="cc-duo-card rounded-[26px] p-5 sm:p-6">
            <p className="text-muted text-xs font-extrabold">Cuplikan pelajaran pertama · Jawaban tidak disimpan</p>

            {step === 'done' ? (
                <div className="cc-fade-up mt-4 space-y-4">
                    <div className="flex items-center gap-3.5">
                        <Mascot expression="celebrate" size={64} alt="" className="shrink-0" />
                        <div>
                            <h3 className="text-ink text-lg font-black">Dua soal cuplikan selesai</h3>
                            <p className="text-body mt-1 text-sm leading-relaxed font-medium">
                                Di pelajaran asli, kamu membaca materi dulu lalu mengerjakan latihan dengan cara yang sama.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                            href={startHref}
                            className="bg-brand hover:bg-brand-hover focus-visible:outline-focus cc-shimmer-track inline-flex min-h-12 w-full items-center justify-center rounded-2xl px-6 text-[15px] font-extrabold text-white shadow-[0_4px_0_var(--color-brand-dark)] transition-[transform,background-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[3px] active:shadow-none sm:w-auto"
                        >
                            {startLabel}
                        </Link>
                        <ChillButton type="button" variant="secondary" className="w-full sm:w-auto" onClick={restart}>
                            Ulangi cuplikan
                        </ChillButton>
                    </div>
                </div>
            ) : (
                <div className="mt-4">
                    <p className="text-muted flex items-center gap-2 text-xs font-extrabold tabular-nums">
                        <span>Soal {step === 'choice' ? '1' : '2'} dari 2</span>
                        <span className="bg-brand-soft text-brand-ink rounded-lg px-2.5 py-0.5">
                            {step === 'choice' ? 'Pilih jawaban' : 'Isi yang kosong'}
                        </span>
                    </p>

                    {step === 'choice' ? (
                        <ChoiceStep
                            selected={selected}
                            result={result}
                            onSelect={(index) => {
                                if (result === null) {
                                    if (selected !== index) {
                                        soundManager.play('select');
                                    }
                                    setSelected(index);
                                    setNudge('');
                                }
                            }}
                        />
                    ) : (
                        <BlankStep
                            value={blank}
                            result={result}
                            describedBy={nudge ? nudgeId : undefined}
                            onChange={(value) => {
                                setBlank(value);
                                if (result === null) {
                                    setNudge('');
                                }
                            }}
                        />
                    )}

                    {nudge && (
                        <p id={nudgeId} className="text-cherry mt-3 text-sm font-bold" role="status">
                            {nudge}
                        </p>
                    )}

                    {result && (
                        <div
                            id={feedbackId}
                            className={cn(
                                'cc-pop-in mt-4 flex items-start gap-3 rounded-2xl border-2 px-4 py-3.5',
                                result === 'correct' ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft',
                            )}
                            role="status"
                        >
                            <Mascot expression={result === 'correct' ? 'cheer' : 'encourage'} size={44} alt="" className="shrink-0" />
                            <div className="min-w-0 flex-1">
                                <p className={cn('text-base font-black', result === 'correct' ? 'text-forest' : 'text-cherry')}>
                                    {result === 'correct' ? 'Jawaban benar' : 'Belum tepat'}
                                </p>
                                <p className="text-ink mt-1 text-sm leading-relaxed font-semibold">
                                    {step === 'choice'
                                        ? 'print() mengirim nilai ke layar. Nilai yang tampil itu adalah output.'
                                        : 'Nama function ditulis print, huruf kecil, sebelum tanda kurung.'}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="mt-4">
                        {result === null ? (
                            <ChillButton type="button" size="lg" className="w-full" onClick={step === 'choice' ? checkChoice : checkBlank}>
                                Periksa
                            </ChillButton>
                        ) : result === 'wrong' ? (
                            <ChillButton ref={nextRef} type="button" size="lg" variant="danger" className="w-full" onClick={resetAttempt}>
                                Coba lagi
                            </ChillButton>
                        ) : (
                            <ChillButton
                                ref={nextRef}
                                type="button"
                                size="lg"
                                variant="success"
                                className="w-full"
                                onClick={() => {
                                    const nextStep = step === 'choice' ? 'blank' : 'done';
                                    setResult(null);
                                    setNudge('');
                                    setStep(nextStep);
                                    if (nextStep === 'done') {
                                        soundManager.play('lesson_complete');
                                    } else {
                                        soundManager.play('select');
                                    }
                                }}
                            >
                                {step === 'choice' ? 'Soal berikutnya' : 'Selesai'}
                            </ChillButton>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function ChoiceStep({ selected, result, onSelect }: { selected: number | null; result: Result; onSelect: (index: number) => void }) {
    return (
        <fieldset className="mt-3">
            <legend className="text-ink text-lg font-black">
                <span lang="en">What does print() do?</span>
            </legend>
            <p className="text-body mt-1 text-sm font-medium">Apa yang dilakukan print()?</p>
            <div className="mt-3.5 grid gap-2.5">
                {choiceOptions.map((option, index) => {
                    const isSelected = selected === index;
                    const isCorrect = index === correctChoice;
                    const showCorrect = result !== null && isCorrect;
                    const showWrong = result === 'wrong' && isSelected;

                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={isSelected}
                            disabled={result !== null}
                            onClick={() => onSelect(index)}
                            className={cn(
                                'focus-visible:outline-focus flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left text-[15px] leading-snug font-bold transition-[transform,background-color,border-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-100',
                                result === null &&
                                    !isSelected &&
                                    'border-line hover:border-brand-light/70 text-ink hover:bg-snow bg-white shadow-[0_3px_0_var(--color-line)] motion-safe:active:translate-y-[2px] active:shadow-none',
                                result === null &&
                                    isSelected &&
                                    'border-brand text-brand-ink bg-brand-soft shadow-[0_3px_0_var(--color-brand-dark)] motion-safe:active:translate-y-[2px] active:shadow-none',
                                showCorrect && 'cc-cheer border-forest bg-forest-soft text-forest shadow-[0_3px_0_var(--color-forest)]',
                                showWrong && 'cc-shake border-cherry bg-cherry-soft text-cherry shadow-[0_3px_0_var(--color-cherry)]',
                                result !== null && !showCorrect && !showWrong && 'border-line text-muted bg-white opacity-65',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-black tabular-nums',
                                    showCorrect && 'bg-forest text-white',
                                    showWrong && 'bg-cherry text-white',
                                    !showCorrect && !showWrong && isSelected && 'bg-brand text-white',
                                    !showCorrect && !showWrong && !isSelected && 'bg-snow text-muted border-line border',
                                )}
                            >
                                {index + 1}
                            </span>
                            <span className="min-w-0 flex-1" lang="en">
                                {option}
                            </span>
                            {showCorrect && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-black">
                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                    <span>Benar</span>
                                </span>
                            )}
                            {showWrong && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-black">
                                    <XCircle className="h-4 w-4" aria-hidden="true" />
                                    <span>Salah</span>
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            {result === null && <p className="text-muted mt-2.5 text-xs font-semibold">Di komputer, tombol 1 sampai 4 juga memilih jawaban.</p>}
        </fieldset>
    );
}

function BlankStep({
    value,
    result,
    describedBy,
    onChange,
}: {
    value: string;
    result: Result;
    describedBy?: string;
    onChange: (value: string) => void;
}) {
    const inputId = useId();

    return (
        <div className="mt-3">
            <p className="text-ink text-lg font-black" lang="en">
                Complete the line so it shows the text Hi.
            </p>
            <p className="text-body mt-1 text-sm font-medium">Lengkapi baris agar menampilkan teks Hi. Bagian kosong adalah nama function.</p>
            <label htmlFor={inputId} className="text-ink mt-3 block text-xs font-extrabold">
                Nama function
            </label>
            <div className="border-editor-line bg-editor mt-2 flex items-center overflow-x-auto rounded-2xl border px-4 py-3.5 font-mono text-[15px] text-[#E2E8F0] shadow-[0_6px_18px_rgba(15,23,42,0.16)]">
                <input
                    id={inputId}
                    value={value}
                    disabled={result !== null}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-invalid={result === 'wrong' || undefined}
                    aria-describedby={describedBy}
                    onChange={(event) => onChange(event.target.value)}
                    className="focus-visible:outline-focus h-11 w-28 max-w-full shrink-0 rounded-xl border-2 border-dashed border-[#A78BFA] bg-[#1E293B] px-2 text-center text-[15px] font-bold text-white outline-none focus:border-solid focus:border-[#7DD3FC] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-100"
                />
                <span className="ml-1 text-[#CBD5E1]">(</span>
                <span className="text-[#86EFAC]">&quot;Hi&quot;</span>
                <span className="text-[#CBD5E1]">)</span>
            </div>
            <p className="text-muted mt-2 text-xs font-semibold">Huruf kecil, tanpa tanda kutip.</p>
        </div>
    );
}
