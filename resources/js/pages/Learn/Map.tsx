import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type LearnLesson, type LearnSummary, type LearnUnit, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Languages, Lock, Play, Target, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface LearnMapProps {
    units: LearnUnit[];
    summary: LearnSummary;
}

const translationLabels: Record<NonNullable<LearnUnit['translation_level']>, string> = {
    full: 'Terjemahan penuh',
    partial: 'Terjemahan sebagian',
    minimal: 'Terjemahan minimal',
};

const statusLabels: Record<LearnLesson['status'], string> = {
    locked: 'Terkunci',
    unlocked: 'Terbuka',
    passed: 'Lulus',
};

/* All banner gradient stops verified >= 5.17:1 WCAG AA contrast with #FFFFFF text */
const unitThemes = [
    {
        banner: 'bg-gradient-to-br from-[#7C3AED] to-[#4F46E5]',
        node: 'bg-brand text-white shadow-[0_5px_0_#5B21B6]',
        pulse: 'bg-brand/35',
        bubble: 'bg-brand text-white',
        tail: 'border-t-brand',
    },
    {
        banner: 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8]',
        node: 'bg-[#2563EB] text-white shadow-[0_5px_0_#1E40AF]',
        pulse: 'bg-[#2563EB]/35',
        bubble: 'bg-[#2563EB] text-white',
        tail: 'border-t-[#2563EB]',
    },
    {
        banner: 'bg-gradient-to-br from-[#BE185D] to-[#9D174D]',
        node: 'bg-[#BE185D] text-white shadow-[0_5px_0_#831843]',
        pulse: 'bg-[#BE185D]/35',
        bubble: 'bg-[#BE185D] text-white',
        tail: 'border-t-[#BE185D]',
    },
    {
        banner: 'bg-gradient-to-br from-[#C2410C] to-[#9A3412]',
        node: 'bg-[#C2410C] text-white shadow-[0_5px_0_#7C2D12]',
        pulse: 'bg-[#C2410C]/35',
        bubble: 'bg-[#C2410C] text-white',
        tail: 'border-t-[#C2410C]',
    },
] as const;

const pathOffsets = [0, -48, 48];

function themeFor(position: number) {
    return unitThemes[(Math.max(position, 1) - 1) % unitThemes.length];
}

function formatAccuracy(value: number): string {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}

function LessonPopover({ open, children }: { open: boolean; children: React.ReactNode }) {
    const [present, setPresent] = useState(open);

    useEffect(() => {
        if (open) {
            setPresent(true);
        }
    }, [open]);

    if (!present) {
        return null;
    }

    return (
        <div
            data-open={open ? 'true' : 'false'}
            onTransitionEnd={(event) => {
                if (event.target !== event.currentTarget || event.propertyName !== 'opacity' || open) {
                    return;
                }

                setPresent(false);
            }}
            className={cn(
                'cc-surface z-20 mt-3 w-[min(18rem,calc(100vw-2.5rem))] origin-top rounded-2xl p-4 text-center shadow-[0_12px_32px_rgba(17,26,58,0.12)]',
                'scale-[0.95] opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                'data-[open=true]:scale-100 data-[open=true]:opacity-100',
                'data-[open=false]:pointer-events-none',
                'starting:scale-[0.95] starting:opacity-0',
                'motion-reduce:scale-100 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:scale-100',
            )}
        >
            {children}
        </div>
    );
}

export default function Map({ units, summary }: LearnMapProps) {
    const { auth } = usePage<SharedData>().props;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const firstName = auth.user?.name?.trim().split(/\s+/)[0];
    const activeLessonId = summary.active_lesson?.id ?? null;

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setSelectedId(null);
            }
        }

        function onPointerDown(event: PointerEvent) {
            const target = event.target;

            if (target instanceof Element && target.closest('[data-lesson-stop]')) {
                return;
            }

            setSelectedId(null);
        }

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('pointerdown', onPointerDown);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('pointerdown', onPointerDown);
        };
    }, []);

    return (
        <>
            <Head title="Belajar Python - ChillCode" />

            <div className="space-y-6">
                {/* Hero Greeting & Active Lesson Card */}
                <section className="cc-surface cc-fade-up rounded-[28px] p-5 sm:p-6">
                    <div className="flex items-center gap-4">
                        <Mascot expression="cool" size={82} interactive showBubble className="-my-1 shrink-0" />
                        <div className="min-w-0 flex-1">
                            <p className="text-muted text-sm font-bold">{firstName ? `Halo, ${firstName}` : 'Halo'}</p>
                            <h1 className="text-ink mt-0.5 text-[21px] leading-snug font-black tracking-tight sm:text-[23px]">
                                Santai 5 menit, yuk lanjut
                            </h1>
                        </div>
                    </div>

                    {/* Animated Progress Meters */}
                    <div className="mt-5 grid grid-cols-1 gap-3.5 min-[350px]:grid-cols-2">
                        <div className="bg-snow/80 rounded-2xl p-3">
                            <div className="text-ink mb-2 flex items-center justify-between gap-1 text-xs font-extrabold">
                                <span className="flex min-w-0 items-center gap-1.5">
                                    <Target className="text-flame-ink h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                                    <span className="truncate">Target harian</span>
                                </span>
                                <span className="text-muted shrink-0 font-bold tabular-nums">
                                    {summary.daily.completed}/{summary.daily.goal}
                                </span>
                            </div>
                            <ProgressBar
                                value={summary.daily.completed}
                                max={Math.max(summary.daily.goal, 1)}
                                animateOnMount
                                shimmer
                                className="h-2.5"
                                barClassName="bg-flame"
                                label={`Target harian ${summary.daily.completed} dari ${summary.daily.goal}`}
                            />
                        </div>

                        <div className="bg-snow/80 rounded-2xl p-3">
                            <div className="text-ink mb-2 flex items-center justify-between gap-1 text-xs font-extrabold">
                                <span className="flex min-w-0 items-center gap-1.5">
                                    <span className="bg-ink flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-black text-white tabular-nums">
                                        {summary.level.level}
                                    </span>
                                    <span className="truncate">Level {summary.level.level}</span>
                                </span>
                                <span className="text-muted shrink-0 font-bold tabular-nums">
                                    {summary.level.current_xp}/{summary.level.target_xp} XP
                                </span>
                            </div>
                            <ProgressBar
                                value={summary.level.current_xp}
                                max={Math.max(summary.level.target_xp, 1)}
                                animateOnMount
                                shimmer
                                className="h-2.5"
                                barClassName="bg-sun"
                                label={`Progres level ${summary.level.current_xp} dari ${summary.level.target_xp} XP`}
                            />
                        </div>
                    </div>

                    {/* Two-line Primary CTA (fixes awkward title truncation) */}
                    <div className="mt-5">
                        {summary.active_lesson ? (
                            <Link
                                href={route('lessons.show', summary.active_lesson.id)}
                                className="bg-brand hover:bg-brand-hover focus-visible:outline-focus cc-shimmer-track group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-white shadow-[0_4px_0_var(--color-brand-dark)] transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[3px] motion-safe:active:scale-[0.985] active:shadow-none"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[11px] leading-tight font-bold text-white/85">Lanjutkan belajar</span>
                                    <span className="mt-0.5 block truncate text-[15px] leading-snug font-black sm:text-base">
                                        {summary.active_lesson.title}
                                    </span>
                                </span>
                                <span
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                >
                                    <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
                                </span>
                            </Link>
                        ) : (
                            <div className="bg-forest-soft text-forest border-forest/20 rounded-2xl border px-4 py-4 text-center text-sm font-extrabold">
                                Semua pelajaran yang tersedia sudah selesai
                            </div>
                        )}
                    </div>
                </section>

                {/* Curriculum Units & Interactive Learning Path */}
                {units.length === 0 ? (
                    <div className="cc-surface rounded-2xl p-6 text-center">
                        <p className="text-ink text-base font-extrabold">Belum ada unit pelajaran</p>
                        <p className="text-muted mt-1 text-sm font-medium">Unit materi akan muncul di sini setelah tersedia.</p>
                    </div>
                ) : (
                    units.map((unit, unitIdx) => {
                        const theme = themeFor(unit.position);
                        const unitComplete = unit.lesson_count > 0 && unit.passed_count === unit.lesson_count;

                        return (
                            <div
                                key={unit.id}
                                className="cc-fade-up space-y-3"
                                style={{ animationDelay: `${Math.min(unitIdx + 1, 4) * 60}ms` }}
                            >
                                {/* Unit Hero Banner with verified contrast gradient & subtle dots */}
                                <section
                                    className={cn(
                                        'cc-unit-dots relative overflow-hidden rounded-[26px] p-5 text-white shadow-[0_8px_24px_rgba(17,26,58,0.12)] sm:p-6',
                                        theme.banner,
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                                        <span>
                                            Unit {unit.position} · {unit.lesson_count} pelajaran
                                        </span>
                                        <span className="rounded-lg bg-black/20 px-2 py-0.5 tabular-nums">
                                            {unit.passed_count}/{unit.lesson_count} lulus
                                        </span>
                                    </div>
                                    <h2 className="mt-1.5 text-[22px] leading-tight font-black tracking-tight sm:text-2xl">{unit.title}</h2>
                                    {unit.description && (
                                        <p className="mt-1.5 text-sm leading-relaxed font-semibold text-white/90">{unit.description}</p>
                                    )}
                                    {unit.translation_level && (
                                        <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/20 px-3 py-1.5 text-xs font-bold text-white">
                                            <Languages className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                                            <span>{translationLabels[unit.translation_level]}</span>
                                        </div>
                                    )}
                                </section>

                                {/* Winding Lesson Path */}
                                {unit.lessons.length === 0 ? (
                                    <p className="text-muted py-6 text-center text-sm font-bold">Belum ada materi pada unit ini.</p>
                                ) : (
                                    <div className="relative flex flex-col items-center py-5">
                                        {unit.lessons.map((lesson, index) => {
                                            const offset = pathOffsets[index % pathOffsets.length];
                                            const isSelected = selectedId === lesson.id;
                                            const isCurrent = lesson.status === 'unlocked' && lesson.id === activeLessonId;
                                            const accuracyText =
                                                lesson.status === 'passed' && lesson.best_accuracy != null
                                                    ? `Akurasi terbaik ${formatAccuracy(lesson.best_accuracy)}%`
                                                    : null;

                                            return (
                                                <div key={lesson.id} data-lesson-stop className="relative my-3.5 flex w-full flex-col items-center">
                                                    <div
                                                        className="relative flex flex-col items-center"
                                                        style={{ transform: `translateX(${offset}px)` }}
                                                    >
                                                        {isCurrent && (
                                                            <div
                                                                className={cn(
                                                                    'motion-safe:animate-settle absolute -top-9 z-10 rounded-xl px-3.5 py-1 text-xs font-black tracking-wide shadow-[0_4px_12px_rgba(17,26,58,0.16)]',
                                                                    theme.bubble,
                                                                )}
                                                            >
                                                                Mulai
                                                                <div
                                                                    className={cn(
                                                                        'absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent',
                                                                        theme.tail,
                                                                    )}
                                                                />
                                                            </div>
                                                        )}

                                                        <div className="relative flex items-center justify-center">
                                                            {isCurrent && (
                                                                <span
                                                                    className={cn(
                                                                        'cc-active-pulse-ring pointer-events-none absolute -inset-2 rounded-[50%]',
                                                                        theme.pulse,
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                            )}

                                                            <button
                                                                type="button"
                                                                disabled={lesson.status === 'locked'}
                                                                aria-expanded={lesson.status === 'locked' ? undefined : isSelected}
                                                                aria-label={`${lesson.title}, ${statusLabels[lesson.status]}${accuracyText ? `, ${accuracyText}` : ''}`}
                                                                onClick={() => {
                                                                    setSelectedId((current) => (current === lesson.id ? null : lesson.id));
                                                                }}
                                                                className={cn(
                                                                    'focus-visible:outline-focus relative flex h-[64px] w-[76px] items-center justify-center rounded-[50%] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-1 motion-safe:enabled:active:scale-95 enabled:active:shadow-none',
                                                                    lesson.status === 'locked'
                                                                        ? 'bg-line text-muted cursor-not-allowed shadow-[0_5px_0_var(--color-line-strong)]'
                                                                        : theme.node,
                                                                    lesson.status === 'passed' && 'ring-forest/30 ring-4',
                                                                )}
                                                            >
                                                                {lesson.status === 'passed' && (
                                                                    <Check className="h-7 w-7 stroke-[3.5]" aria-hidden="true" />
                                                                )}
                                                                {lesson.status === 'unlocked' && (
                                                                    <Play className="ml-0.5 h-6 w-6 fill-white stroke-white" aria-hidden="true" />
                                                                )}
                                                                {lesson.status === 'locked' && (
                                                                    <Lock className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
                                                                )}
                                                            </button>
                                                        </div>

                                                        <span className="text-muted mt-2.5 max-w-[136px] truncate text-xs font-bold">
                                                            {lesson.position}. {lesson.title}
                                                        </span>
                                                    </div>

                                                    <LessonPopover open={isSelected && lesson.status !== 'locked'}>
                                                        <span className="text-muted text-xs font-bold">Pelajaran {lesson.position}</span>
                                                        <h3 className="text-ink mt-1 text-base leading-snug font-black">{lesson.title}</h3>
                                                        {accuracyText && (
                                                            <p className="text-forest mt-1.5 text-xs font-extrabold tabular-nums">
                                                                {accuracyText}
                                                            </p>
                                                        )}
                                                        <Link
                                                            href={route('lessons.show', lesson.id)}
                                                            className="bg-brand hover:bg-brand-hover focus-visible:outline-focus mt-3.5 flex min-h-12 w-full items-center justify-center rounded-xl text-sm font-black text-white shadow-[0_4px_0_var(--color-brand-dark)] transition-[transform,background-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[3px] active:shadow-none"
                                                        >
                                                            {lesson.status === 'passed' ? 'Ulangi pelajaran' : 'Mulai pelajaran'}
                                                        </Link>
                                                    </LessonPopover>
                                                </div>
                                            );
                                        })}

                                        {/* Unit Milestone Trophy */}
                                        <div className="mt-4 flex flex-col items-center">
                                            <div
                                                className={cn(
                                                    'flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-transform duration-200',
                                                    unitComplete
                                                        ? 'border-sun bg-sun-soft text-sun-ink shadow-[0_4px_0_#D97706]'
                                                        : 'border-line text-muted bg-white shadow-[0_3px_0_var(--color-line)]',
                                                )}
                                            >
                                                <Trophy className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />
                                            </div>
                                            <span className={cn('mt-2 text-xs font-extrabold', unitComplete ? 'text-sun-ink' : 'text-muted')}>
                                                {unitComplete ? 'Unit selesai' : 'Akhir unit'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </>
    );
}

Map.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
