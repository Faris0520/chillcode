import { ChillButton } from '@/components/ChillButton';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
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
                setSelected(number - 1);
                setNudge('');
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [step, result]);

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
            setNudge('Pilih salah satu dulu.');
            return;
        }

        setNudge('');
        setResult(selected === correctChoice ? 'correct' : 'wrong');
    }

    function checkBlank() {
        const answer = blank.trim();

        if (answer === '') {
            setNudge('Isi nama function dulu.');
            return;
        }

        setNudge('');
        setResult(answer === 'print' ? 'correct' : 'wrong');
    }

    function restart() {
        setStep('choice');
        setSelected(null);
        setBlank('');
        setResult(null);
        setNudge('');
    }

    return (
        <div className="border-line mt-4 rounded-3xl border-2 p-4">
            <p className="text-muted text-sm font-extrabold">Cuplikan pelajaran pertama. Jawabanmu tidak disimpan.</p>

            {step === 'done' ? (
                <div className="mt-4">
                    <h3 className="text-ink text-lg font-black">Dua soal cuplikan selesai</h3>
                    <p className="text-body mt-1 text-base leading-relaxed">
                        Di pelajaran asli, kamu membaca materi dulu. Soal lalu diperiksa dengan cara yang sama.
                    </p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <Link
                            href={startHref}
                            className="bg-brand hover:bg-brand-hover focus-visible:outline-focus inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-base font-bold text-white shadow-[0_4px_0_var(--color-brand-dark)] transition-[transform,background-color,box-shadow] duration-100 focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-1 motion-safe:active:shadow-none sm:w-auto"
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
                    <p className="text-muted text-xs font-extrabold tabular-nums">
                        Soal {step === 'choice' ? '1' : '2'} dari 2
                        <span className="bg-brand-soft text-brand ms-2 rounded-lg px-2 py-1">
                            {step === 'choice' ? 'Pilih jawaban' : 'Isi yang kosong'}
                        </span>
                    </p>

                    {step === 'choice' ? (
                        <ChoiceStep
                            selected={selected}
                            result={result}
                            onSelect={(index) => {
                                if (result === null) {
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
                                'mt-4 rounded-2xl border px-4 py-3',
                                result === 'correct' ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft',
                            )}
                            role="status"
                        >
                            <p className={cn('text-lg font-black', result === 'correct' ? 'text-forest' : 'text-cherry')}>
                                {result === 'correct' ? 'Benar!' : 'Belum tepat'}
                            </p>
                            <p className="text-ink mt-1 text-base leading-relaxed">
                                {step === 'choice'
                                    ? 'print() mengirim nilai ke layar. Nilai yang tampil itu adalah output.'
                                    : 'Nama function ditulis print, huruf kecil, sebelum tanda kurung.'}
                            </p>
                        </div>
                    )}

                    <div className="mt-4">
                        {result === null ? (
                            <ChillButton type="button" className="w-full" onClick={step === 'choice' ? checkChoice : checkBlank}>
                                Periksa
                            </ChillButton>
                        ) : result === 'wrong' ? (
                            <ChillButton ref={nextRef} type="button" variant="danger" className="w-full" onClick={resetAttempt}>
                                Coba lagi
                            </ChillButton>
                        ) : (
                            <ChillButton
                                ref={nextRef}
                                type="button"
                                variant="success"
                                className="w-full"
                                onClick={() => {
                                    setResult(null);
                                    setNudge('');
                                    setStep(step === 'choice' ? 'blank' : 'done');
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
            <p className="text-body mt-1 text-base">Apa yang dilakukan print()?</p>
            <div className="mt-3 grid gap-3">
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
                                'focus-visible:outline-focus flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left text-[17px] leading-snug font-bold transition-[transform,background-color,border-color,box-shadow] duration-100 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-100',
                                result === null &&
                                    !isSelected &&
                                    'border-line text-ink hover:bg-snow shadow-[0_4px_0_var(--color-line)] motion-safe:active:translate-y-1 motion-safe:active:shadow-none',
                                result === null &&
                                    isSelected &&
                                    'border-brand text-brand bg-brand-soft shadow-[0_4px_0_var(--color-brand-dark)] motion-safe:active:translate-y-1 motion-safe:active:shadow-none',
                                showCorrect && 'border-forest bg-forest-soft text-forest',
                                showWrong && 'border-cherry bg-cherry-soft text-cherry',
                                result !== null && !showCorrect && !showWrong && 'border-line text-muted',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-black tabular-nums',
                                    showCorrect && 'bg-forest text-white',
                                    showWrong && 'bg-cherry text-white',
                                    !showCorrect && !showWrong && isSelected && 'bg-brand text-white',
                                    !showCorrect && !showWrong && !isSelected && 'bg-snow text-ink',
                                )}
                            >
                                {index + 1}
                            </span>
                            <span className="min-w-0 flex-1" lang="en">
                                {option}
                            </span>
                            {showCorrect && <span className="shrink-0 text-sm">Benar</span>}
                            {showWrong && <span className="shrink-0 text-sm">Pilihanmu</span>}
                        </button>
                    );
                })}
            </div>
            {result === null && <p className="text-muted mt-2 text-sm font-semibold">Di komputer, tombol 1 sampai 4 juga memilih jawaban.</p>}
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
            <p className="text-body mt-1 text-base">Lengkapi baris agar menampilkan teks Hi. Bagian kosong adalah nama function.</p>
            <label htmlFor={inputId} className="text-ink mt-3 block text-sm font-extrabold">
                Nama function
            </label>
            <div className="bg-editor mt-2 flex items-center overflow-x-auto rounded-2xl px-4 py-3 font-mono text-[16px] text-[#E6E9F5] shadow-[0_4px_0_#070C22]">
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
                    className="focus-visible:outline-focus h-11 w-28 max-w-full shrink-0 rounded-lg border-2 border-[#C99BFF] bg-[#1B2550] px-2 text-center text-[16px] font-bold text-[#E6E9F5] focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-100"
                />
                <span>("Hi")</span>
            </div>
            <p className="text-muted mt-2 text-sm font-semibold">Huruf kecil, tanpa tanda kutip.</p>
        </div>
    );
}
