import { badgeVisuals } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { fireToast } from '@/components/Toast';
import AppLayout from '@/layouts/AppLayout';
import { errorMessage, http } from '@/lib/http';
import { cn } from '@/lib/utils';
import { type ReviewAnswerFeedback, type ReviewCard, type ReviewPageProps, type ReviewSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Award, BookOpen, Calendar, Check, Crown, Eye, RotateCcw, TrendingUp, X, Zap } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useState } from 'react';

type Step = 'idle' | 'playing' | 'summary';

const leitnerBoxMeta = [
    { box: 1, intervalLabel: '1 hr' },
    { box: 2, intervalLabel: '2 hr' },
    { box: 3, intervalLabel: '4 hr' },
    { box: 4, intervalLabel: '7 hr' },
    { box: 5, intervalLabel: '14 hr' },
] as const;

const REVIEW_SESSION_XP = 10;

function containsCode(example: string): boolean {
    return /[=()#]|["']/.test(example);
}

function formatDateId(isoDate: string | null): string | null {
    if (!isoDate) {
        return null;
    }

    const parts = isoDate.split('-').map(Number);

    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
        return isoDate;
    }

    const utcDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(utcDate);
}

function formatAccuracy(value: number): string {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value);
}

export default function Index({ due_count: initialDueCount, next_review: nextReview, summary: boxSummary, max_per_session: maxPerSession }: ReviewPageProps) {
    const [step, setStep] = useState<Step>('idle');
    const [dueCount, setDueCount] = useState(initialDueCount);
    const [sessionId, setSessionId] = useState<number | null>(null);
    const [cards, setCards] = useState<ReviewCard[]>([]);
    const [index, setIndex] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [feedback, setFeedback] = useState<ReviewAnswerFeedback | null>(null);
    const [sessionSummary, setSessionSummary] = useState<ReviewSummary | null>(null);
    const [starting, setStarting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [finishing, setFinishing] = useState(false);
    const [exitOpen, setExitOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setDueCount(initialDueCount);
    }, [initialDueCount]);

    const currentCard = cards[index] ?? null;
    const batchCount = Math.min(dueCount, maxPerSession);
    const estimatedMinutes = Math.max(1, Math.ceil(batchCount / 3));
    const potentialXp = batchCount > 0 ? REVIEW_SESSION_XP : 0;
    const formattedNextReview = formatDateId(nextReview);

    const startSession = useCallback(async () => {
        if (starting) {
            return;
        }

        setStarting(true);
        setError(null);

        try {
            const { data } = await http.post<{ session_id: number; cards: ReviewCard[] }>(route('review.start'));

            if (data.cards.length === 0) {
                setError('Tidak ada istilah untuk diulang hari ini.');
                return;
            }

            setSessionId(data.session_id);
            setCards(data.cards);
            setIndex(0);
            setRevealed(false);
            setFeedback(null);
            setSessionSummary(null);
            setStep('playing');
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setStarting(false);
        }
    }, [starting]);

    const submitAnswer = useCallback(
        async (remembered: boolean) => {
            if (sessionId === null || currentCard === null || feedback !== null || submitting) {
                return;
            }

            setSubmitting(true);
            setError(null);

            try {
                const { data } = await http.post<ReviewAnswerFeedback>(route('review.answer', sessionId), {
                    user_term_id: currentCard.user_term_id,
                    remembered,
                });

                setFeedback(data);
            } catch (caught) {
                setError(errorMessage(caught));
            } finally {
                setSubmitting(false);
            }
        },
        [sessionId, currentCard, feedback, submitting],
    );

    const goNext = useCallback(async () => {
        if (index + 1 < cards.length) {
            setIndex((current) => current + 1);
            setRevealed(false);
            setFeedback(null);
            setError(null);
            return;
        }

        if (sessionId === null || finishing) {
            return;
        }

        setFinishing(true);
        setError(null);

        try {
            const { data } = await http.post<ReviewSummary>(route('review.complete', sessionId));
            setSessionSummary(data);
            setDueCount(data.remaining_due);
            setStep('summary');

            for (const badge of data.new_badges) {
                fireToast('success', `Lencana baru: ${badge.name}`);
            }

            if (data.level_up !== null) {
                fireToast('success', `Level naik ke ${data.level_up}`);
            }

            router.reload({ only: ['auth', 'due_count', 'next_review', 'summary'] });
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setFinishing(false);
        }
    }, [index, cards.length, sessionId, finishing]);

    useEffect(() => {
        if (step !== 'playing' || exitOpen) {
            return;
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            const target = event.target;
            if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                return;
            }

            if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
                event.preventDefault();
                setRevealed(true);
                return;
            }

            if (revealed && feedback === null && !submitting) {
                if (event.key === '1') {
                    event.preventDefault();
                    void submitAnswer(false);
                } else if (event.key === '2') {
                    event.preventDefault();
                    void submitAnswer(true);
                }
                return;
            }

            if (feedback !== null && event.key === 'Enter' && !finishing) {
                event.preventDefault();
                void goNext();
            }
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [step, exitOpen, revealed, feedback, submitting, finishing, submitAnswer, goNext]);

    function exitSession() {
        setExitOpen(false);
        setStep('idle');
        setSessionId(null);
        setCards([]);
        setIndex(0);
        setRevealed(false);
        setFeedback(null);
        setError(null);
        router.reload({ only: ['auth', 'due_count', 'next_review', 'summary'] });
    }

    return (
        <>
            <Head title="Review - ChillCode" />

            <Modal
                open={exitOpen}
                onClose={() => setExitOpen(false)}
                title="Keluar dari sesi review?"
                description="Jawaban kartu yang sudah dikirim tetap tersimpan, tetapi sesi ini belum tercatat selesai."
                footer={
                    <div className="flex w-full flex-col gap-2.5">
                        <ChillButton type="button" variant="secondary" className="w-full" onClick={() => setExitOpen(false)}>
                            Lanjut review
                        </ChillButton>
                        <ChillButton type="button" variant="danger" className="w-full" onClick={exitSession}>
                            Keluar sesi
                        </ChillButton>
                    </div>
                }
            >
                <p className="text-body text-sm font-medium">Kamu dapat memulai sesi baru kapan saja dari halaman ini.</p>
            </Modal>

            {step === 'idle' && (
                <div className="space-y-6">
                    <header>
                        <h1 className="text-ink text-[28px] leading-tight font-black tracking-tight">Review</h1>
                        <p className="text-body mt-1 text-base font-medium">Ulangi istilah tepat sebelum lupa.</p>
                    </header>

                    {dueCount === 0 ? (
                        <ChillCard className="space-y-4 rounded-[26px] border-[1.5px] p-5 shadow-[0_4px_0_#ECEBF5]">
                            <div className="flex items-center gap-4">
                                <Mascot expression="happy" size={72} />
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-ink text-base leading-snug font-black">
                                        Tidak ada istilah untuk diulang hari ini
                                    </h2>
                                    {formattedNextReview ? (
                                        <p className="text-body mt-1 inline-flex items-center gap-1.5 text-sm font-medium">
                                            <Calendar className="text-muted h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>Review berikutnya: {formattedNextReview}</span>
                                        </p>
                                    ) : (
                                        <p className="text-body mt-1 text-sm leading-snug font-medium">
                                            Simpan istilah dari kamus atau selesaikan materi dulu.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5 pt-1">
                                <Link href={route('dictionary')} className="block">
                                    <ChillButton type="button" className="w-full rounded-[18px]">
                                        <BookOpen className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                        <span>Buka kamus istilah</span>
                                    </ChillButton>
                                </Link>
                            </div>
                        </ChillCard>
                    ) : (
                        <ChillCard className="space-y-4 rounded-[26px] border-[1.5px] p-5 shadow-[0_4px_0_#ECEBF5]">
                            <div className="flex items-center gap-4">
                                <Mascot expression="think" size={72} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <span className="text-brand text-[34px] leading-none font-black tabular-nums">{dueCount}</span>
                                        <span className="text-ink text-lg leading-tight font-black">istilah jatuh tempo</span>
                                    </div>
                                    <p className="text-body mt-1.5 text-sm leading-snug font-medium">
                                        {dueCount > maxPerSession
                                            ? `Mulai dengan ${batchCount} istilah pertama dalam satu sesi.`
                                            : 'Selesaikan semuanya dalam satu sesi.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="border-line bg-snow text-ink rounded-full border px-3 py-1 text-xs font-extrabold tabular-nums">
                                    {batchCount} kartu
                                </span>
                                <span className="border-line bg-snow text-ink rounded-full border px-3 py-1 text-xs font-extrabold tabular-nums">
                                    ±{estimatedMinutes} menit
                                </span>
                                <span className="bg-sun inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black text-[#5C3B00] tabular-nums">
                                    <Zap className="h-3.5 w-3.5 fill-[#5C3B00] text-[#5C3B00]" aria-hidden="true" />
                                    <span>+{potentialXp} XP</span>
                                </span>
                            </div>

                            {error && (
                                <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                                    {error}
                                </p>
                            )}

                            <ChillButton
                                type="button"
                                className="w-full rounded-[18px]"
                                loading={starting}
                                onClick={() => void startSession()}
                            >
                                Mulai review
                            </ChillButton>
                        </ChillCard>
                    )}

                    <section className="space-y-4" aria-labelledby="heading-leitner">
                        <div>
                            <h2 id="heading-leitner" className="text-ink text-xl leading-tight font-black">
                                Kotak Leitner
                            </h2>
                            <p className="text-body mt-1 text-sm leading-relaxed font-medium">
                                Benar naik satu kotak dan jarak review makin panjang. Salah balik ke kotak 1.
                            </p>
                        </div>

                        <div className="grid grid-cols-6 gap-1.5">
                            {leitnerBoxMeta.map(({ box, intervalLabel }) => {
                                const count = boxSummary.active_per_box?.[String(box)] ?? boxSummary.per_box[String(box)] ?? 0;
                                const visibleStacks = Math.min(count, 4);

                                return (
                                    <div key={box} className="flex min-w-0 flex-col items-center text-center">
                                        <span className="text-ink mb-2 text-sm leading-none font-black tabular-nums">{count}</span>
                                        <div
                                            className={cn(
                                                'flex h-14 w-full flex-col justify-end gap-1 rounded-[14px] p-1.5',
                                                count > 0
                                                    ? 'border-brand-light bg-brand-soft border-[1.5px]'
                                                    : 'border-line-strong border-[1.5px] border-dashed bg-white',
                                            )}
                                            aria-label={`Kotak ${box}, ${count} istilah, interval ${intervalLabel}`}
                                        >
                                            {Array.from({ length: visibleStacks }).map((_, stackIdx) => (
                                                <span key={stackIdx} className="bg-brand block h-1 w-full rounded-full" aria-hidden="true" />
                                            ))}
                                        </div>
                                        <span className="text-ink mt-2 text-xs leading-none font-black tabular-nums">{box}</span>
                                        <span className="text-muted mt-1 text-[10px] leading-none font-bold uppercase">{intervalLabel}</span>
                                    </div>
                                );
                            })}

                            <div className="flex min-w-0 flex-col items-center text-center">
                                <span className="text-ink mb-2 text-sm leading-none font-black tabular-nums">{boxSummary.mastered}</span>
                                <div
                                    className={cn(
                                        'flex h-14 w-full flex-col justify-end gap-1 rounded-[14px] p-1.5',
                                        boxSummary.mastered > 0
                                            ? 'border-[1.5px] border-[#D9A400] bg-[#FFF8DC]'
                                            : 'border-line-strong border-[1.5px] border-dashed bg-white',
                                    )}
                                    aria-label={`Kuasai, ${boxSummary.mastered} istilah`}
                                >
                                    {Array.from({ length: Math.min(boxSummary.mastered, 4) }).map((_, stackIdx) => (
                                        <span key={stackIdx} className="block h-1 w-full rounded-full bg-[#E5A000]" aria-hidden="true" />
                                    ))}
                                </div>
                                <Crown className="mt-1.5 h-3.5 w-3.5 fill-[#E5A000] text-[#E5A000]" aria-hidden="true" />
                                <span className="text-muted mt-0.5 text-[10px] leading-none font-bold uppercase">Kuasai</span>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {step === 'playing' && currentCard && (
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setExitOpen(true)}
                            aria-label="Keluar dari sesi review"
                            className="text-muted hover:bg-brand-soft hover:text-brand focus-visible:outline-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2"
                        >
                            <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-extrabold tabular-nums">
                                <span className="text-ink">
                                    Kartu {index + 1} dari {cards.length}
                                </span>
                                <span className="bg-brand-soft text-brand rounded-md px-2 py-0.5 text-[11px] font-black">
                                    Kotak {currentCard.box}
                                </span>
                            </div>
                            <ProgressBar value={index + 1} max={cards.length} className="h-2.5 bg-[#E8EDF5]" />
                        </div>
                    </div>

                    {error && (
                        <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                            {error}
                        </p>
                    )}

                    <ChillCard className="flex min-h-[280px] flex-col justify-between rounded-[24px] border-[1.5px] p-5 shadow-[0_4px_0_#ECEBF5]">
                        <div>
                            <p className="text-muted text-xs font-bold">{revealed ? 'Jawaban & penjelasan' : 'Istilah bahasa Inggris'}</p>
                            <h2 className="text-ink mt-2 font-mono text-2xl leading-tight font-bold break-words">
                                {currentCard.term}
                            </h2>
                        </div>

                        {!revealed ? (
                            <div className="mt-8 space-y-3">
                                <p className="text-muted text-sm font-medium">
                                    Coba ingat artinya terlebih dahulu sebelum membuka jawaban.
                                </p>
                                <ChillButton
                                    type="button"
                                    variant="secondary"
                                    className="w-full rounded-[18px]"
                                    onClick={() => setRevealed(true)}
                                >
                                    <Eye className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                    <span>Lihat jawaban</span>
                                </ChillButton>
                            </div>
                        ) : (
                            <div className="border-line mt-5 space-y-3 border-t pt-4">
                                <div>
                                    <p className="text-muted text-xs font-bold">Arti bahasa Indonesia</p>
                                    <p className="text-brand mt-0.5 text-xl leading-snug font-black">{currentCard.meaning}</p>
                                </div>

                                <div>
                                    <p className="text-muted text-xs font-bold">Definisi</p>
                                    <p className="text-body mt-0.5 text-sm leading-relaxed font-medium">{currentCard.definition}</p>
                                </div>

                                {currentCard.example && (
                                    <div>
                                        <p className="text-muted text-xs font-bold">Contoh</p>
                                        {containsCode(currentCard.example) ? (
                                            <CodeBlock className="mt-1.5">{currentCard.example}</CodeBlock>
                                        ) : (
                                            <p className="text-body mt-0.5 text-sm leading-relaxed font-medium">{currentCard.example}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </ChillCard>

                    {revealed && feedback === null && (
                        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Evaluasi ingatan">
                            <ChillButton
                                type="button"
                                variant="danger"
                                className="w-full rounded-[18px]"
                                disabled={submitting}
                                onClick={() => void submitAnswer(false)}
                            >
                                <RotateCcw className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                <span>Belum ingat</span>
                            </ChillButton>
                            <ChillButton
                                type="button"
                                variant="success"
                                className="w-full rounded-[18px]"
                                disabled={submitting}
                                onClick={() => void submitAnswer(true)}
                            >
                                <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                                <span>Ingat</span>
                            </ChillButton>
                        </div>
                    )}

                    {feedback && (
                        <div
                            className={cn(
                                'space-y-3 rounded-2xl border p-4',
                                feedback.remembered ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft',
                            )}
                            aria-live="polite"
                        >
                            <div>
                                <p className={cn('text-sm font-black', feedback.remembered ? 'text-forest' : 'text-cherry')}>
                                    {feedback.mastered
                                        ? 'Istilah dikuasai'
                                        : feedback.remembered
                                          ? `Naik ke Kotak ${feedback.box}`
                                          : 'Kembali ke Kotak 1'}
                                </p>
                                <p className="text-body mt-0.5 text-xs font-semibold">
                                    {feedback.mastered
                                        ? 'Kamu sudah menguasai istilah ini dan tidak perlu diulang rutin lagi.'
                                        : `Jadwal review berikutnya: ${formatDateId(feedback.next_review_at)}.`}
                                </p>
                            </div>
                            <ChillButton
                                type="button"
                                variant={feedback.remembered ? 'success' : 'danger'}
                                className="w-full rounded-[18px]"
                                loading={finishing}
                                onClick={() => void goNext()}
                            >
                                <span>{index + 1 < cards.length ? 'Kartu berikutnya' : 'Selesai'}</span>
                                <ArrowRight className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
                            </ChillButton>
                        </div>
                    )}
                </div>
            )}

            {step === 'summary' && sessionSummary && (
                <div className="space-y-5 text-center">
                    <div className="space-y-3 pt-2">
                        <Mascot expression="happy" size={92} className="mx-auto" />
                        <div className="space-y-1">
                            <h1 className="text-brand text-2xl leading-tight font-black tracking-tight">Sesi review selesai</h1>
                            <p className="text-body mx-auto max-w-xs text-sm leading-relaxed font-medium tabular-nums">
                                Kamu mengulang {sessionSummary.total_terms} istilah dan mengingat {sessionSummary.correct_count} di antaranya.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                        <div className="overflow-hidden rounded-2xl border-2 border-[#FFC800] bg-white">
                            <div className="bg-[#FFC800] px-2 py-1.5 text-xs font-extrabold text-[#5C3B00]">XP didapat</div>
                            <div className="text-ink flex items-center justify-center gap-1 py-3.5 text-xl font-black tabular-nums">
                                <Zap className="h-4 w-4 fill-[#FFC800] text-[#FFC800]" aria-hidden="true" />
                                <span>+{sessionSummary.xp}</span>
                            </div>
                        </div>

                        <div className="border-forest overflow-hidden rounded-2xl border-2 bg-white">
                            <div className="bg-forest px-2 py-1.5 text-xs font-extrabold text-white">Akurasi</div>
                            <div className="text-ink py-3.5 text-xl font-black tabular-nums">
                                {formatAccuracy(sessionSummary.accuracy)}%
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-2xl border-2 border-[#2B6FEA] bg-white">
                            <div className="bg-[#2B6FEA] px-2 py-1.5 text-xs font-extrabold text-white">Ingat</div>
                            <div className="text-ink py-3.5 text-xl font-black tabular-nums">
                                {sessionSummary.correct_count}/{sessionSummary.total_terms}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 text-left">
                        {sessionSummary.level_up !== null && (
                            <div className="border-brand-light bg-brand-soft flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm">
                                <TrendingUp className="text-brand h-5 w-5 shrink-0 stroke-[2.2]" aria-hidden="true" />
                                <p className="text-brand font-extrabold tabular-nums">Naik ke Level {sessionSummary.level_up}</p>
                            </div>
                        )}

                        {sessionSummary.new_badges.length > 0 && (
                            <ul className="space-y-3" aria-label="Lencana baru diperoleh">
                                {sessionSummary.new_badges.map((badge) => {
                                    const meta = badgeVisuals[badge.code];
                                    const BadgeIcon = meta?.icon ?? Award;

                                    return (
                                        <li
                                            key={badge.code}
                                            className="flex items-center gap-3.5 rounded-2xl border-2 border-[#F5B800] bg-[#FFFBEB] px-4 py-3.5 shadow-[0_3px_0_#E0A800]"
                                        >
                                            <span
                                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFC800] text-[#5C3B00] ring-2 ring-white/70 ring-inset"
                                                aria-hidden="true"
                                            >
                                                <BadgeIcon className="h-5 w-5 stroke-[2.3]" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-extrabold text-[#7A5200]">Lencana baru</p>
                                                <p className="text-ink mt-0.5 text-sm leading-snug font-black">
                                                    <span>{badge.name}</span>
                                                    {meta?.shortDescription && (
                                                        <span className="text-body font-semibold">
                                                            {' · '}
                                                            {meta.shortDescription}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {error && (
                        <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-col gap-2.5 pt-1">
                        {sessionSummary.remaining_due > 0 ? (
                            <ChillButton
                                type="button"
                                className="w-full rounded-[18px]"
                                loading={starting}
                                onClick={() => void startSession()}
                            >
                                <span>Lanjut review ({Math.min(sessionSummary.remaining_due, maxPerSession)} lagi)</span>
                            </ChillButton>
                        ) : (
                            <Link href={route('dashboard')} className="block">
                                <ChillButton type="button" className="w-full rounded-[18px]">
                                    Kembali ke dashboard
                                </ChillButton>
                            </Link>
                        )}
                        <Link href={route('dictionary')} className="block">
                            <ChillButton type="button" variant="secondary" className="w-full rounded-[18px]">
                                Buka kamus istilah
                            </ChillButton>
                        </Link>
                    </div>
                </div>
            )}
        </>
    );
}

Index.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
