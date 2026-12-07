import { badgeVisuals } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CodeBlock } from '@/components/CodeBlock';
import { ConfettiBurst } from '@/components/ConfettiBurst';
import { CountUp } from '@/components/CountUp';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { SoundToggle } from '@/components/SoundToggle';
import { fireToast } from '@/components/Toast';
import AppLayout from '@/layouts/AppLayout';
import { errorMessage, http } from '@/lib/http';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { type ReviewAnswerFeedback, type ReviewCard, type ReviewPageProps, type ReviewSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Award, BookOpen, Calendar, Check, Crown, Eye, RotateCcw, TrendingUp, X, Zap } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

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

export default function Index({
    due_count: initialDueCount,
    next_review: nextReview,
    summary: boxSummary,
    max_per_session: maxPerSession,
}: ReviewPageProps) {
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
    const celebratedSessionRef = useRef<number | null>(null);
    const badgeSoundTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (badgeSoundTimerRef.current !== null) {
                window.clearTimeout(badgeSoundTimerRef.current);
            }
        };
    }, []);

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
        celebratedSessionRef.current = null;
        if (badgeSoundTimerRef.current !== null) {
            window.clearTimeout(badgeSoundTimerRef.current);
            badgeSoundTimerRef.current = null;
        }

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
                soundManager.play(data.remembered ? 'correct' : 'wrong');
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

            if (celebratedSessionRef.current !== sessionId) {
                celebratedSessionRef.current = sessionId;
                soundManager.play('lesson_complete');
                if (data.new_badges.length > 0) {
                    badgeSoundTimerRef.current = window.setTimeout(() => {
                        soundManager.play('badge_unlock');
                        badgeSoundTimerRef.current = null;
                    }, 420);
                }
            }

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
                soundManager.play('utility_pop');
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
        if (badgeSoundTimerRef.current !== null) {
            window.clearTimeout(badgeSoundTimerRef.current);
            badgeSoundTimerRef.current = null;
        }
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
                    <header className="cc-fade-up">
                        <h1 className="text-ink text-2xl leading-tight font-black tracking-tight">Review</h1>
                        <p className="text-body mt-1 text-sm font-medium">Ulangi istilah tepat sebelum lupa.</p>
                    </header>

                    {dueCount === 0 ? (
                        <ChillCard className="cc-fade-up space-y-5 rounded-[26px] p-5" style={{ animationDelay: '50ms' }}>
                            <div className="flex items-center gap-4">
                                <Mascot expression="happy" size={74} interactive showBubble bubblePlacement="top-start" />
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-ink text-base leading-snug font-black">
                                        Tidak ada istilah untuk diulang hari ini
                                    </h2>
                                    {formattedNextReview ? (
                                        <p className="text-body mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold">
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

                            <Link href={route('dictionary')} className="block">
                                <ChillButton type="button" size="lg" className="w-full">
                                    <BookOpen className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                    <span>Buka kamus istilah</span>
                                </ChillButton>
                            </Link>
                        </ChillCard>
                    ) : (
                        <ChillCard className="cc-fade-up space-y-5 rounded-[26px] p-5" style={{ animationDelay: '50ms' }}>
                            <div className="flex items-center gap-4">
                                <Mascot expression="think" size={74} interactive showBubble bubblePlacement="top-start" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <span className="text-brand text-[34px] leading-none font-black tabular-nums">
                                            <CountUp to={dueCount} durationMs={550} />
                                        </span>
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
                                <span className="border-line bg-snow text-ink rounded-xl border px-3 py-1 text-xs font-extrabold tabular-nums">
                                    {batchCount} kartu
                                </span>
                                <span className="border-line bg-snow text-ink rounded-xl border px-3 py-1 text-xs font-extrabold tabular-nums">
                                    ±{estimatedMinutes} menit
                                </span>
                                <span className="bg-sun-soft text-sun-ink inline-flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-black tabular-nums">
                                    <Zap className="fill-sun text-sun h-3.5 w-3.5" aria-hidden="true" />
                                    <span>+{potentialXp} XP</span>
                                </span>
                            </div>

                            {error && (
                                <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                                    {error}
                                </p>
                            )}

                            <ChillButton type="button" size="lg" shimmer className="w-full" loading={starting} onClick={() => void startSession()}>
                                Mulai review
                            </ChillButton>
                        </ChillCard>
                    )}

                    <section className="cc-fade-up space-y-4" style={{ animationDelay: '100ms' }} aria-labelledby="heading-leitner">
                        <div>
                            <h2 id="heading-leitner" className="text-ink text-lg leading-tight font-black">
                                Kotak Leitner
                            </h2>
                            <p className="text-body mt-1 text-sm leading-relaxed font-medium">
                                Benar naik satu kotak dan jarak review makin panjang. Salah kembali ke kotak 1.
                            </p>
                        </div>

                        <ChillCard className="p-4">
                            <div className="grid grid-cols-6 gap-1.5">
                                {leitnerBoxMeta.map(({ box, intervalLabel }) => {
                                    const count = boxSummary.active_per_box?.[String(box)] ?? boxSummary.per_box[String(box)] ?? 0;
                                    const visibleStacks = Math.min(count, 4);

                                    return (
                                        <div key={box} className="flex min-w-0 flex-col items-center text-center">
                                            <span className="text-ink mb-2 text-sm leading-none font-black tabular-nums">{count}</span>
                                            <div
                                                className={cn(
                                                    'flex h-14 w-full flex-col justify-end gap-1 rounded-xl p-1.5',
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
                                            <span className="text-muted mt-1 text-[10px] leading-none font-bold">{intervalLabel}</span>
                                        </div>
                                    );
                                })}

                                <div className="flex min-w-0 flex-col items-center text-center">
                                    <span className="text-ink mb-2 text-sm leading-none font-black tabular-nums">{boxSummary.mastered}</span>
                                    <div
                                        className={cn(
                                            'flex h-14 w-full flex-col justify-end gap-1 rounded-xl p-1.5',
                                            boxSummary.mastered > 0
                                                ? 'border-sun bg-sun-soft border-[1.5px]'
                                                : 'border-line-strong border-[1.5px] border-dashed bg-white',
                                        )}
                                        aria-label={`Kuasai, ${boxSummary.mastered} istilah`}
                                    >
                                        {Array.from({ length: Math.min(boxSummary.mastered, 4) }).map((_, stackIdx) => (
                                            <span key={stackIdx} className="bg-sun block h-1 w-full rounded-full" aria-hidden="true" />
                                        ))}
                                    </div>
                                    <Crown className="fill-sun text-sun mt-1.5 h-3.5 w-3.5" aria-hidden="true" />
                                    <span className="text-muted mt-0.5 text-[10px] leading-none font-bold">Kuasai</span>
                                </div>
                            </div>
                        </ChillCard>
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
                            className="text-muted hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2"
                        >
                            <X className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-extrabold tabular-nums">
                                <span className="text-ink">
                                    Kartu {index + 1} dari {cards.length}
                                </span>
                                <span className="bg-brand-soft text-brand-ink rounded-lg px-2 py-0.5 text-[11px] font-black">
                                    Kotak {currentCard.box}
                                </span>
                            </div>
                            <ProgressBar value={index + 1} max={cards.length} shimmer className="h-2.5" />
                        </div>
                        <SoundToggle />
                    </div>

                    {error && (
                        <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                            {error}
                        </p>
                    )}

                    <ChillCard key={`${currentCard.user_term_id}-${index}`} className="cc-fade-up flex min-h-[280px] flex-col justify-between rounded-[24px] p-5">
                        <div>
                            <p className="text-muted text-xs font-bold">{revealed ? 'Jawaban dan penjelasan' : 'Istilah bahasa Inggris'}</p>
                            <h2 className="text-ink mt-2 font-mono text-2xl leading-tight font-bold break-words">{currentCard.term}</h2>
                        </div>

                        {!revealed ? (
                            <div className="mt-8 space-y-3">
                                <p className="text-muted text-sm font-medium">
                                    Coba ingat artinya terlebih dahulu sebelum membuka jawaban.
                                </p>
                                <ChillButton
                                    type="button"
                                    variant="secondary"
                                    size="lg"
                                    className="w-full"
                                    onClick={() => {
                                        setRevealed(true);
                                        soundManager.play('utility_pop');
                                    }}
                                >
                                    <Eye className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                    <span>Lihat jawaban</span>
                                </ChillButton>
                            </div>
                        ) : (
                            <div className="cc-fade-up border-line mt-5 space-y-3 border-t pt-4">
                                <div>
                                    <p className="text-muted text-xs font-bold">Arti bahasa Indonesia</p>
                                    <p className="text-brand-ink mt-0.5 text-xl leading-snug font-black">{currentCard.meaning}</p>
                                </div>

                                <div>
                                    <p className="text-muted text-xs font-bold">Definisi</p>
                                    <p className="text-body mt-0.5 text-sm leading-relaxed font-medium">{currentCard.definition}</p>
                                </div>

                                {currentCard.example && (
                                    <div className="space-y-1.5">
                                        <p className="text-muted text-xs font-bold">Contoh</p>
                                        {containsCode(currentCard.example) ? (
                                            <CodeBlock compact>{currentCard.example}</CodeBlock>
                                        ) : (
                                            <p className="bg-snow text-body rounded-xl px-3 py-2 text-sm leading-relaxed font-medium">
                                                {currentCard.example}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </ChillCard>

                    {revealed && feedback === null && (
                        <div className="cc-fade-up grid grid-cols-2 gap-3" role="group" aria-label="Evaluasi ingatan">
                            <ChillButton
                                type="button"
                                variant="danger"
                                size="lg"
                                className="w-full"
                                disabled={submitting}
                                onClick={() => void submitAnswer(false)}
                            >
                                <RotateCcw className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                                <span>Belum ingat</span>
                            </ChillButton>
                            <ChillButton
                                type="button"
                                variant="success"
                                size="lg"
                                className="w-full"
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
                                'cc-drawer-up space-y-3 rounded-2xl border-2 p-4',
                                feedback.remembered ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft',
                            )}
                            aria-live="polite"
                        >
                            <div className="flex items-start gap-3">
                                <Mascot expression={feedback.remembered ? 'cheer' : 'encourage'} size={44} alt="" className="shrink-0" />
                                <div className="min-w-0 flex-1">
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
                            </div>
                            <ChillButton
                                type="button"
                                size="lg"
                                variant={feedback.remembered ? 'success' : 'danger'}
                                className="w-full"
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
                <div className="space-y-6 text-center">
                    <ConfettiBurst active />

                    <div className="cc-fade-up space-y-3 pt-2">
                        <Mascot expression="celebrate" size={102} interactive showBubble className="mx-auto" />
                        <div className="space-y-1">
                            <h1 className="text-brand text-2xl leading-tight font-black tracking-tight">Sesi review selesai</h1>
                            <p className="text-body mx-auto max-w-xs text-sm leading-relaxed font-medium tabular-nums">
                                Kamu mengulang {sessionSummary.total_terms} istilah dan mengingat {sessionSummary.correct_count} di antaranya.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                        <div className="cc-pop-in rounded-[20px] bg-[#E2A926] p-1 shadow-[0_4px_0_#A1700A]" style={{ animationDelay: '80ms' }}>
                            <div className="px-1.5 py-1.5 text-center text-[11px] font-black text-[#422802]">XP didapat</div>
                            <div className="text-ink flex items-center justify-center gap-1 rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                <Zap className="fill-sun text-sun h-4 w-4 shrink-0" aria-hidden="true" />
                                <CountUp to={sessionSummary.xp} delayMs={120} prefix="+" />
                            </div>
                        </div>

                        <div
                            className="cc-pop-in rounded-[20px] bg-forest p-1 shadow-[0_4px_0_var(--color-forest-dark)]"
                            style={{ animationDelay: '160ms' }}
                        >
                            <div className="px-1.5 py-1.5 text-center text-[11px] font-black text-white">Akurasi</div>
                            <div className="text-ink rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                <CountUp
                                    to={sessionSummary.accuracy}
                                    decimals={Number.isInteger(sessionSummary.accuracy) ? 0 : 1}
                                    delayMs={200}
                                    suffix="%"
                                />
                            </div>
                        </div>

                        <div className="cc-pop-in rounded-[20px] bg-[#256D85] p-1 shadow-[0_4px_0_#134050]" style={{ animationDelay: '240ms' }}>
                            <div className="px-1.5 py-1.5 text-center text-[11px] font-black text-white">Ingat</div>
                            <div className="text-ink rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                <CountUp to={sessionSummary.correct_count} delayMs={280} />
                                <span className="text-muted text-sm font-bold">/{sessionSummary.total_terms}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 text-left">
                        {sessionSummary.level_up !== null && (
                            <div className="cc-pop-in border-brand-light bg-brand-soft flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm">
                                <TrendingUp className="text-brand-ink h-5 w-5 shrink-0 stroke-[2.2]" aria-hidden="true" />
                                <p className="text-brand-ink font-extrabold tabular-nums">Naik ke Level {sessionSummary.level_up}</p>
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
                                            className="cc-pop-in cc-metallic-shimmer flex items-center gap-3.5 rounded-2xl border-2 border-[#E2A926] bg-[#FEF9E7] px-4 py-3.5 shadow-[0_4px_0_#C89012]"
                                        >
                                            <span
                                                className="bg-sun flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_3px_0_#926306]"
                                                aria-hidden="true"
                                            >
                                                <BadgeIcon className="h-5 w-5 stroke-[2.3]" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sun-ink text-xs font-extrabold">Lencana baru terbuka</p>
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
                            <ChillButton type="button" size="lg" shimmer className="w-full" loading={starting} onClick={() => void startSession()}>
                                <span>Lanjut review ({Math.min(sessionSummary.remaining_due, maxPerSession)} lagi)</span>
                            </ChillButton>
                        ) : (
                            <Link href={route('dashboard')} className="block">
                                <ChillButton type="button" size="lg" shimmer className="w-full">
                                    Kembali ke dashboard
                                </ChillButton>
                            </Link>
                        )}
                        <Link href={route('dictionary')} className="block">
                            <ChillButton type="button" variant="secondary" size="lg" className="w-full">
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
