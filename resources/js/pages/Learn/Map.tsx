import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type LearnLesson, type LearnSummary, type LearnUnit, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Crown, Languages, Lock, Play, Target, Trophy, Zap } from 'lucide-react';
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

/* All banner colors and buttons verified >= 5.17:1 WCAG AA contrast with #FFFFFF text */
const unitThemes = [
    {
        banner: 'bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] border-b-[5px] border-[#4C1D95]',
        popover: 'bg-brand border-b-[5px] border-brand-dark text-white',
        popoverTail: 'border-b-brand',
        popoverCta: 'bg-white text-brand-ink shadow-[0_4px_0_rgba(46,16,101,0.28)] hover:bg-[#FAF8FF]',
        node: 'bg-gradient-to-b from-[#8B5CF6] to-[#7C3AED] text-white shadow-[0_6px_0_#5B21B6,inset_0_2px_0_rgba(255,255,255,0.28)]',
        ring: 'border-[#7C3AED]/25',
        pulse: 'bg-brand/30',
        trailStroke: '#7C3AED',
        tagText: 'text-brand-ink border-[#C4B5FD] shadow-[0_3px_0_#DDD6FE]',
    },
    {
        banner: 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border-b-[5px] border-[#1E3A8A]',
        popover: 'bg-[#2563EB] border-b-[5px] border-[#1E40AF] text-white',
        popoverTail: 'border-b-[#2563EB]',
        popoverCta: 'bg-white text-[#1D4ED8] shadow-[0_4px_0_rgba(30,58,138,0.28)] hover:bg-[#EFF6FF]',
        node: 'bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white shadow-[0_6px_0_#1E40AF,inset_0_2px_0_rgba(255,255,255,0.28)]',
        ring: 'border-[#2563EB]/25',
        pulse: 'bg-[#2563EB]/30',
        trailStroke: '#2563EB',
        tagText: 'text-[#1D4ED8] border-[#93C5FD] shadow-[0_3px_0_#BFDBFE]',
    },
    {
        banner: 'bg-gradient-to-br from-[#BE185D] to-[#9D174D] border-b-[5px] border-[#831843]',
        popover: 'bg-[#BE185D] border-b-[5px] border-[#831843] text-white',
        popoverTail: 'border-b-[#BE185D]',
        popoverCta: 'bg-white text-[#9D174D] shadow-[0_4px_0_rgba(131,24,67,0.28)] hover:bg-[#FDF2F8]',
        node: 'bg-gradient-to-b from-[#DB2777] to-[#BE185D] text-white shadow-[0_6px_0_#831843,inset_0_2px_0_rgba(255,255,255,0.28)]',
        ring: 'border-[#BE185D]/25',
        pulse: 'bg-[#BE185D]/30',
        trailStroke: '#BE185D',
        tagText: 'text-[#9D174D] border-[#F9A8D4] shadow-[0_3px_0_#FBCFE8]',
    },
    {
        banner: 'bg-gradient-to-br from-[#C2410C] to-[#9A3412] border-b-[5px] border-[#7C2D12]',
        popover: 'bg-[#C2410C] border-b-[5px] border-[#7C2D12] text-white',
        popoverTail: 'border-b-[#C2410C]',
        popoverCta: 'bg-white text-[#9A3412] shadow-[0_4px_0_rgba(124,45,18,0.28)] hover:bg-[#FFF7ED]',
        node: 'bg-gradient-to-b from-[#EA580C] to-[#C2410C] text-white shadow-[0_6px_0_#7C2D12,inset_0_2px_0_rgba(255,255,255,0.28)]',
        ring: 'border-[#C2410C]/25',
        pulse: 'bg-[#C2410C]/30',
        trailStroke: '#C2410C',
        tagText: 'text-[#9A3412] border-[#FDBA74] shadow-[0_3px_0_#FED7AA]',
    },
] as const;

const pathOffsets = [0, -52, 52];
const STOP_ROW_HEIGHT = 128;
const FIRST_NODE_Y = 54;
const SVG_WIDTH = 280;
const SVG_CENTER_X = SVG_WIDTH / 2;

function themeFor(position: number) {
    return unitThemes[(Math.max(position, 1) - 1) % unitThemes.length];
}

function formatAccuracy(value: number): string {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}

function LessonPopover({
    open,
    themeClass,
    tailClass,
    children,
}: {
    open: boolean;
    themeClass: string;
    tailClass: string;
    children: React.ReactNode;
}) {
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
                'relative z-20 mt-4 w-[min(19.5rem,calc(100vw-2rem))] origin-top rounded-3xl p-5 text-left shadow-[0_14px_34px_rgba(17,26,58,0.2)]',
                themeClass,
                'scale-[0.94] opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                'data-[open=true]:scale-100 data-[open=true]:opacity-100',
                'data-[open=false]:pointer-events-none',
                'starting:scale-[0.94] starting:opacity-0',
                'motion-reduce:scale-100 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:scale-100',
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'absolute -top-2.5 left-1/2 -translate-x-1/2 border-x-[10px] border-b-[10px] border-x-transparent',
                    tailClass,
                )}
            />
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

            <div className="space-y-7">
                {/* Flagship Daily Command Hero Card */}
                <section className="cc-duo-card cc-fade-up overflow-hidden rounded-[28px]">
                    <div className="bg-gradient-to-b from-[#FAF8FF] to-white px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-[24px] border-2 border-[#E9D5FF] bg-[#F5F3FF]">
                                <Mascot expression="cool" size={72} interactive showBubble />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="bg-brand-soft text-brand-ink inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-extrabold">
                                    {firstName ? `Halo, ${firstName}` : 'Halo'}
                                </span>
                                <h1 className="text-ink mt-1.5 text-[21px] leading-snug font-black tracking-tight sm:text-[23px]">
                                    Santai 5 menit, yuk lanjut
                                </h1>
                            </div>
                        </div>

                        {/* Glossy Duolingo-Tube Progress Meters */}
                        <div className="mt-5 grid grid-cols-1 gap-3 min-[350px]:grid-cols-2">
                            <div className="rounded-2xl border-2 border-[#ECEFF7] bg-white p-3">
                                <div className="text-ink mb-2 flex items-center justify-between gap-1 text-xs font-black">
                                    <span className="flex min-w-0 items-center gap-1.5">
                                        <span className="bg-flame-soft text-flame-ink flex h-5 w-5 shrink-0 items-center justify-center rounded-md">
                                            <Target className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                                        </span>
                                        <span className="truncate">Target harian</span>
                                    </span>
                                    <span className="text-muted shrink-0 font-extrabold tabular-nums">
                                        {summary.daily.completed}/{summary.daily.goal}
                                    </span>
                                </div>
                                <ProgressBar
                                    value={summary.daily.completed}
                                    max={Math.max(summary.daily.goal, 1)}
                                    animateOnMount
                                    shimmer
                                    className="h-3"
                                    barClassName="bg-flame"
                                    label={`Target harian ${summary.daily.completed} dari ${summary.daily.goal}`}
                                />
                            </div>

                            <div className="rounded-2xl border-2 border-[#ECEFF7] bg-white p-3">
                                <div className="text-ink mb-2 flex items-center justify-between gap-1 text-xs font-black">
                                    <span className="flex min-w-0 items-center gap-1.5">
                                        <span className="bg-ink flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-black text-white tabular-nums">
                                            {summary.level.level}
                                        </span>
                                        <span className="truncate">Level {summary.level.level}</span>
                                    </span>
                                    <span className="text-muted shrink-0 font-extrabold tabular-nums">
                                        {summary.level.current_xp}/{summary.level.target_xp} XP
                                    </span>
                                </div>
                                <ProgressBar
                                    value={summary.level.current_xp}
                                    max={Math.max(summary.level.target_xp, 1)}
                                    animateOnMount
                                    shimmer
                                    className="h-3"
                                    barClassName="bg-sun"
                                    label={`Progres level ${summary.level.current_xp} dari ${summary.level.target_xp} XP`}
                                />
                            </div>
                        </div>

                        {/* Sculpted 3D Two-Line Primary CTA */}
                        <div className="mt-4">
                            {summary.active_lesson ? (
                                <Link
                                    href={route('lessons.show', summary.active_lesson.id)}
                                    className="bg-brand hover:bg-brand-hover focus-visible:outline-focus cc-shimmer-track group flex min-h-[62px] w-full items-center justify-between gap-3 rounded-[18px] border border-brand-dark/20 px-4 py-3 text-left text-white shadow-[0_5px_0_var(--color-brand-dark),inset_0_2px_0_rgba(255,255,255,0.22)] transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[4px] active:shadow-[0_1px_0_var(--color-brand-dark)]"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[11px] leading-tight font-extrabold text-white/85">
                                            Lanjutkan belajar
                                        </span>
                                        <span className="mt-0.5 block truncate text-[15px] leading-snug font-black sm:text-base">
                                            {summary.active_lesson.title}
                                        </span>
                                    </span>
                                    <span
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:translate-x-0.5"
                                        aria-hidden="true"
                                    >
                                        <ArrowRight className="h-5 w-5" strokeWidth={2.6} />
                                    </span>
                                </Link>
                            ) : (
                                <div className="bg-forest-soft text-forest border-forest/25 rounded-2xl border-2 px-4 py-4 text-center text-sm font-black">
                                    Semua pelajaran yang tersedia sudah selesai
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Curriculum Units & Duolingo Winding Path */}
                {units.length === 0 ? (
                    <div className="cc-duo-card rounded-3xl p-6 text-center">
                        <p className="text-ink text-base font-black">Belum ada unit pelajaran</p>
                        <p className="text-muted mt-1 text-sm font-semibold">Unit materi akan muncul di sini setelah tersedia.</p>
                    </div>
                ) : (
                    units.map((unit, unitIdx) => {
                        const theme = themeFor(unit.position);
                        const unitComplete = unit.lesson_count > 0 && unit.passed_count === unit.lesson_count;
                        const totalNodes = unit.lessons.length;
                        const svgHeight = FIRST_NODE_Y + totalNodes * STOP_ROW_HEIGHT + 44;

                        // Build curved trail segments connecting each lesson stop to the next & down to the trophy
                        const trailPoints = [
                            ...unit.lessons.map((lesson, idx) => ({
                                x: SVG_CENTER_X + pathOffsets[idx % pathOffsets.length],
                                y: FIRST_NODE_Y + idx * STOP_ROW_HEIGHT,
                                passed: lesson.status === 'passed',
                            })),
                            {
                                x: SVG_CENTER_X,
                                y: FIRST_NODE_Y + totalNodes * STOP_ROW_HEIGHT + 8,
                                passed: unitComplete,
                            },
                        ];

                        return (
                            <div
                                key={unit.id}
                                className="cc-fade-up space-y-4"
                                style={{ animationDelay: `${Math.min(unitIdx + 1, 4) * 60}ms` }}
                            >
                                {/* Sculpted 3D Unit Chapter Banner */}
                                <section
                                    className={cn(
                                        'cc-unit-dots relative overflow-hidden rounded-[26px] p-5 text-white shadow-[0_8px_24px_rgba(17,26,58,0.12)] sm:p-6',
                                        theme.banner,
                                    )}
                                >
                                    {/* Crisp geometric light arcs in corner */}
                                    <svg
                                        viewBox="0 0 180 140"
                                        fill="none"
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -top-6 -right-6 h-36 w-44 opacity-20"
                                    >
                                        <circle cx="130" cy="36" r="68" stroke="white" strokeWidth="14" />
                                        <circle cx="130" cy="36" r="38" stroke="white" strokeWidth="8" />
                                    </svg>

                                    <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-extrabold text-white/90">
                                        <span>
                                            Unit {unit.position} · {unit.lesson_count} pelajaran
                                        </span>
                                        <span className="rounded-xl border border-white/20 bg-black/22 px-2.5 py-1 font-black tabular-nums">
                                            {unit.passed_count}/{unit.lesson_count} lulus
                                        </span>
                                    </div>
                                    <h2 className="relative z-10 mt-1.5 text-[22px] leading-tight font-black tracking-tight sm:text-2xl">
                                        {unit.title}
                                    </h2>
                                    {unit.description && (
                                        <p className="relative z-10 mt-1.5 max-w-[44ch] text-sm leading-relaxed font-semibold text-white/90">
                                            {unit.description}
                                        </p>
                                    )}
                                    {unit.translation_level && (
                                        <div className="relative z-10 mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/22 px-3 py-1.5 text-xs font-extrabold text-white">
                                            <Languages className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                                            <span>{translationLabels[unit.translation_level]}</span>
                                        </div>
                                    )}
                                </section>

                                {/* Winding Path with Curved SVG Trail & 3D Medallion Stops */}
                                {unit.lessons.length === 0 ? (
                                    <p className="text-muted py-6 text-center text-sm font-bold">Belum ada materi pada unit ini.</p>
                                ) : (
                                    <div className="relative flex flex-col items-center pt-5 pb-4">
                                        {/* Curved S-Path Road Behind Medallions */}
                                        <svg
                                            viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                                            fill="none"
                                            aria-hidden="true"
                                            className="pointer-events-none absolute top-5 left-1/2 w-[280px] -translate-x-1/2 overflow-visible"
                                            style={{ height: `${svgHeight}px` }}
                                        >
                                            {trailPoints.slice(0, -1).map((pt, idx) => {
                                                const next = trailPoints[idx + 1];
                                                const midY = (pt.y + next.y) / 2;
                                                const d = `M ${pt.x} ${pt.y} C ${pt.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;

                                                return (
                                                    <path
                                                        key={idx}
                                                        d={d}
                                                        stroke={pt.passed ? theme.trailStroke : '#D9DEEB'}
                                                        strokeWidth={pt.passed ? 7 : 6}
                                                        strokeLinecap="round"
                                                        strokeDasharray={pt.passed ? undefined : '10 10'}
                                                        strokeOpacity={pt.passed ? 0.45 : 0.9}
                                                    />
                                                );
                                            })}
                                        </svg>

                                        {unit.lessons.map((lesson, index) => {
                                            const offset = pathOffsets[index % pathOffsets.length];
                                            const isSelected = selectedId === lesson.id;
                                            const isCurrent = lesson.status === 'unlocked' && lesson.id === activeLessonId;
                                            const isPerfect = lesson.status === 'passed' && (lesson.best_accuracy ?? 0) >= 100;
                                            const accuracyText =
                                                lesson.status === 'passed' && lesson.best_accuracy != null
                                                    ? `Akurasi terbaik ${formatAccuracy(lesson.best_accuracy)}%`
                                                    : null;

                                            const nodeAppearance =
                                                lesson.status === 'locked'
                                                    ? 'bg-[#E5E8F2] text-muted cursor-not-allowed shadow-[0_6px_0_#CBD0E0,inset_0_2px_0_rgba(255,255,255,0.65)]'
                                                    : isPerfect
                                                      ? 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] text-white shadow-[0_6px_0_#92400E,inset_0_2px_0_rgba(255,255,255,0.38)]'
                                                      : lesson.status === 'passed'
                                                        ? 'bg-gradient-to-b from-[#10B981] to-[#047857] text-white shadow-[0_6px_0_#064E3B,inset_0_2px_0_rgba(255,255,255,0.3)]'
                                                        : theme.node;

                                            return (
                                                <div
                                                    key={lesson.id}
                                                    data-lesson-stop
                                                    className="relative flex w-full flex-col items-center"
                                                    style={{ minHeight: `${STOP_ROW_HEIGHT}px` }}
                                                >
                                                    <div
                                                        className="relative flex flex-col items-center pt-4"
                                                        style={{ transform: `translateX(${offset}px)` }}
                                                    >
                                                        {/* Iconic Floating White "Mulai" Tag */}
                                                        {isCurrent && (
                                                            <div
                                                                className={cn(
                                                                    'cc-tag-bob absolute -top-7 z-20 rounded-xl border-2 bg-white px-3.5 py-1 text-xs font-black tracking-wide',
                                                                    theme.tagText,
                                                                )}
                                                            >
                                                                Mulai
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-inherit bg-white"
                                                                />
                                                            </div>
                                                        )}

                                                        <div className="relative flex items-center justify-center">
                                                            {/* Active Pedestal Outer Ring + Soft Pulse */}
                                                            {isCurrent && (
                                                                <>
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className={cn(
                                                                            'pointer-events-none absolute -inset-2.5 rounded-[50%] border-[4px]',
                                                                            theme.ring,
                                                                        )}
                                                                    />
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className={cn(
                                                                            'cc-active-pulse-ring pointer-events-none absolute -inset-2.5 rounded-[50%]',
                                                                            theme.pulse,
                                                                        )}
                                                                    />
                                                                </>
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
                                                                    'focus-visible:outline-focus relative z-10 flex h-[68px] w-[78px] items-center justify-center rounded-[50%] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-[5px] enabled:active:shadow-[0_1px_0_rgba(0,0,0,0.2)]',
                                                                    nodeAppearance,
                                                                )}
                                                            >
                                                                {/* Sculpted glossy top crescent highlight */}
                                                                {lesson.status !== 'locked' && (
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none absolute top-1.5 h-3 w-9 rounded-full bg-white/25"
                                                                    />
                                                                )}

                                                                {isPerfect ? (
                                                                    <Crown className="relative z-10 h-7 w-7 fill-white stroke-white" aria-hidden="true" />
                                                                ) : lesson.status === 'passed' ? (
                                                                    <Check className="relative z-10 h-7 w-7 stroke-[3.8]" aria-hidden="true" />
                                                                ) : lesson.status === 'unlocked' ? (
                                                                    <Play className="relative z-10 ml-0.5 h-6 w-6 fill-white stroke-white" aria-hidden="true" />
                                                                ) : (
                                                                    <Lock className="relative z-10 h-5 w-5 stroke-[2.4]" aria-hidden="true" />
                                                                )}
                                                            </button>
                                                        </div>

                                                        <span className="bg-canvas/90 text-ink mt-3 max-w-[144px] truncate rounded-lg px-2 py-0.5 text-xs font-extrabold">
                                                            {lesson.position}. {lesson.title}
                                                        </span>
                                                    </div>

                                                    {/* Duolingo Colored Tactile Lesson Popover */}
                                                    <LessonPopover
                                                        open={isSelected && lesson.status !== 'locked'}
                                                        themeClass={theme.popover}
                                                        tailClass={theme.popoverTail}
                                                    >
                                                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white/85">
                                                            <span>Pelajaran {lesson.position}</span>
                                                            <span className="inline-flex items-center gap-1 rounded-lg bg-black/20 px-2 py-0.5">
                                                                <Zap className="fill-sun text-sun h-3 w-3" aria-hidden="true" />
                                                                <span>+XP</span>
                                                            </span>
                                                        </div>
                                                        <h3 className="mt-1.5 text-lg leading-snug font-black text-white">{lesson.title}</h3>
                                                        {accuracyText && (
                                                            <p className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-0.5 text-xs font-extrabold text-white tabular-nums">
                                                                <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                                                                <span>{accuracyText}</span>
                                                            </p>
                                                        )}
                                                        <Link
                                                            href={route('lessons.show', lesson.id)}
                                                            className={cn(
                                                                'focus-visible:outline-focus mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-black transition-[transform,background-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[3px] active:shadow-none',
                                                                theme.popoverCta,
                                                            )}
                                                        >
                                                            <span>{lesson.status === 'passed' ? 'Ulangi pelajaran' : 'Mulai pelajaran'}</span>
                                                            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
                                                        </Link>
                                                    </LessonPopover>
                                                </div>
                                            );
                                        })}

                                        {/* Unit Trophy Milestone Pedestal */}
                                        <div className="relative z-10 mt-2 flex flex-col items-center">
                                            <div
                                                className={cn(
                                                    'flex h-16 w-16 items-center justify-center rounded-3xl border-2 transition-transform duration-200',
                                                    unitComplete
                                                        ? 'border-[#F59E0B] bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] text-[#92400E] shadow-[0_5px_0_#D97706]'
                                                        : 'border-[#DCE0EE] bg-white text-muted shadow-[0_4px_0_#DCE0EE]',
                                                )}
                                            >
                                                <Trophy className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
                                            </div>
                                            <span
                                                className={cn(
                                                    'bg-canvas mt-2 rounded-lg px-2 py-0.5 text-xs font-extrabold',
                                                    unitComplete ? 'text-sun-ink' : 'text-muted',
                                                )}
                                            >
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
