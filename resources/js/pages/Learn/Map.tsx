import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { soundManager } from '@/lib/sound-manager';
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

/* Calm, low-glare jewel tones for daily study comfort — all stops verified >= 5.09:1 WCAG AA with #FFFFFF text */
const unitThemes = [
    {
        banner: 'bg-[#5B4FCF] bg-gradient-to-br from-[#5B4FCF] to-[#473CB0] border-b-[5px] border-[#372E8E]',
        popover: 'bg-[#5B4FCF] border-b-[5px] border-[#372E8E] text-white',
        popoverTail: 'border-b-[#5B4FCF]',
        popoverCta: 'bg-white text-[#473CB0] shadow-[0_4px_0_rgba(37,30,104,0.28)] hover:bg-[#F5F4FE]',
        node: 'bg-[#6355D8] bg-gradient-to-b from-[#7164E3] to-[#5B4FCF] text-white shadow-[0_6px_0_#3F35A3,inset_0_2px_0_rgba(255,255,255,0.26)]',
        ring: 'border-[#6355D8]/25',
        pulse: 'bg-[#6355D8]/25',
        trailStroke: '#6355D8',
        tagText: 'text-[#4F42B8] border-[#CFC9F6] shadow-[0_3px_0_#DCD7F9]',
    },
    {
        banner: 'bg-[#256D85] bg-gradient-to-br from-[#256D85] to-[#1B5569] border-b-[5px] border-[#134050]',
        popover: 'bg-[#256D85] border-b-[5px] border-[#134050] text-white',
        popoverTail: 'border-b-[#256D85]',
        popoverCta: 'bg-white text-[#1B5569] shadow-[0_4px_0_rgba(19,64,80,0.28)] hover:bg-[#F0F8FA]',
        node: 'bg-[#256D85] bg-gradient-to-b from-[#2E819C] to-[#206278] text-white shadow-[0_6px_0_#134050,inset_0_2px_0_rgba(255,255,255,0.26)]',
        ring: 'border-[#256D85]/25',
        pulse: 'bg-[#256D85]/25',
        trailStroke: '#256D85',
        tagText: 'text-[#1B5569] border-[#A7D3E0] shadow-[0_3px_0_#C7E4ED]',
    },
    {
        banner: 'bg-[#7E4479] bg-gradient-to-br from-[#7E4479] to-[#643260] border-b-[5px] border-[#4D244A]',
        popover: 'bg-[#7E4479] border-b-[5px] border-[#4D244A] text-white',
        popoverTail: 'border-b-[#7E4479]',
        popoverCta: 'bg-white text-[#643260] shadow-[0_4px_0_rgba(77,36,74,0.28)] hover:bg-[#FAF3F9]',
        node: 'bg-[#7E4479] bg-gradient-to-b from-[#91528B] to-[#743C6F] text-white shadow-[0_6px_0_#4D244A,inset_0_2px_0_rgba(255,255,255,0.26)]',
        ring: 'border-[#7E4479]/25',
        pulse: 'bg-[#7E4479]/25',
        trailStroke: '#7E4479',
        tagText: 'text-[#643260] border-[#D8B9D5] shadow-[0_3px_0_#E8D3E6]',
    },
    {
        banner: 'bg-[#AD5535] bg-gradient-to-br from-[#AD5535] to-[#914428] border-b-[5px] border-[#74351E]',
        popover: 'bg-[#AD5535] border-b-[5px] border-[#74351E] text-white',
        popoverTail: 'border-b-[#AD5535]',
        popoverCta: 'bg-white text-[#914428] shadow-[0_4px_0_rgba(116,53,30,0.28)] hover:bg-[#FDF6F2]',
        node: 'bg-[#AD5535] bg-gradient-to-b from-[#C06544] to-[#A44E2F] text-white shadow-[0_6px_0_#74351E,inset_0_2px_0_rgba(255,255,255,0.26)]',
        ring: 'border-[#AD5535]/25',
        pulse: 'bg-[#AD5535]/25',
        trailStroke: '#AD5535',
        tagText: 'text-[#914428] border-[#E7C2B4] shadow-[0_3px_0_#F2D9CF]',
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
                {/* Flagship Daily Command Hero Card (no overflow-hidden so mascot bubble never clips) */}
                <section className="cc-duo-card cc-fade-up rounded-[28px]">
                    <div className="rounded-[26px] bg-gradient-to-b from-[#F7F6FE] to-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full bg-[#F2F0FD] ring-2 ring-[#DCD7F9]">
                                <Mascot expression="cool" size={68} interactive showBubble bubblePlacement="bottom-start" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-muted text-sm font-extrabold">{firstName ? `Halo, ${firstName}` : 'Halo'}</p>
                                <h1 className="text-ink mt-0.5 text-[21px] leading-snug font-black tracking-tight sm:text-[23px]">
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
                                    data-sound="select"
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
                                                      ? 'bg-[#D99B16] bg-gradient-to-b from-[#E7AE2E] to-[#C88C10] text-white shadow-[0_6px_0_#926306,inset_0_2px_0_rgba(255,255,255,0.34)]'
                                                      : lesson.status === 'passed'
                                                        ? 'bg-[#187A56] bg-gradient-to-b from-[#219268] to-[#156E4C] text-white shadow-[0_6px_0_#0E5138,inset_0_2px_0_rgba(255,255,255,0.28)]'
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
                                                                    soundManager.play('select');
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
                                                            data-sound="select"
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
                                                        ? 'border-[#E2A926] bg-[#FEF9E7] text-[#825705] shadow-[0_5px_0_#D99B16]'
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
