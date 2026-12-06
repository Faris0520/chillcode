import { Mascot } from '@/components/Mascot';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type LearnLesson, type LearnSummary, type LearnUnit, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Languages, Lock, Star, Trophy } from 'lucide-react';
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

const unitThemes = [
    {
        banner: 'bg-brand',
        chip: 'bg-brand-dark/80',
        node: 'bg-brand text-white shadow-[0_5px_0_#6A0FD0]',
        ring: 'ring-4 ring-brand/25',
        bubble: 'bg-brand',
        tail: 'border-t-brand',
    },
    {
        banner: 'bg-[#2B6FEA]',
        chip: 'bg-[#1D4FB8]/80',
        node: 'bg-[#2B6FEA] text-white shadow-[0_5px_0_#1D4FB8]',
        ring: 'ring-4 ring-[#2B6FEA]/25',
        bubble: 'bg-[#2B6FEA]',
        tail: 'border-t-[#2B6FEA]',
    },
    {
        banner: 'bg-[#DB2777]',
        chip: 'bg-[#A8175A]/80',
        node: 'bg-[#DB2777] text-white shadow-[0_5px_0_#A8175A]',
        ring: 'ring-4 ring-[#DB2777]/25',
        bubble: 'bg-[#DB2777]',
        tail: 'border-t-[#DB2777]',
    },
    {
        banner: 'bg-[#C2410C]',
        chip: 'bg-[#9A330A]/80',
        node: 'bg-[#C2410C] text-white shadow-[0_5px_0_#9A330A]',
        ring: 'ring-4 ring-[#C2410C]/25',
        bubble: 'bg-[#C2410C]',
        tail: 'border-t-[#C2410C]',
    },
] as const;

const pathOffsets = [0, -56, 56];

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
                'border-line z-20 mt-3 w-64 max-w-full origin-top rounded-2xl border-2 bg-white p-4 text-center shadow-lg',
                'scale-[0.96] opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
                'data-[open=true]:scale-100 data-[open=true]:opacity-100',
                'data-[open=false]:pointer-events-none',
                'starting:scale-[0.96] starting:opacity-0',
                'motion-reduce:scale-100 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:scale-100',
            )}
        >
            {children}
        </div>
    );
}

function MeterFill({ pct, className }: { pct: number; className: string }) {
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');

        if (media.matches) {
            setShown(true);

            return;
        }

        let inner = 0;
        const outer = requestAnimationFrame(() => {
            inner = requestAnimationFrame(() => setShown(true));
        });

        return () => {
            cancelAnimationFrame(outer);

            if (inner !== 0) {
                cancelAnimationFrame(inner);
            }
        };
    }, []);

    return (
        <div
            className={cn(
                'h-full origin-left rounded-full transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                className,
            )}
            style={{
                width: `${pct}%`,
                transform: shown ? 'scaleX(1)' : 'scaleX(0)',
            }}
        />
    );
}

export default function Map({ units, summary }: LearnMapProps) {
    const { auth } = usePage<SharedData>().props;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const firstName = auth.user?.name?.trim().split(/\s+/)[0];
    const dailyPct = summary.daily.goal > 0 ? Math.min(100, Math.round((summary.daily.completed / summary.daily.goal) * 100)) : 0;
    const levelPct = summary.level.target_xp > 0 ? Math.min(100, Math.round((summary.level.current_xp / summary.level.target_xp) * 100)) : 0;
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

            <div className="space-y-5">
                <section className="border-line rounded-[26px] border-[1.5px] bg-white p-5 shadow-[0_2px_8px_rgba(17,26,58,0.03)]">
                    <div className="flex items-center gap-4">
                        <Mascot size={78} className="h-auto" />
                        <div className="min-w-0 flex-1">
                            <p className="text-muted text-sm font-bold">{firstName ? `Hai, ${firstName}!` : 'Hai!'}</p>
                            <h2 className="text-ink mt-0.5 text-[22px] leading-tight font-black tracking-tight">Santai 5 menit, yuk lanjut.</h2>
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3.5">
                        <div>
                            <div className="text-ink mb-1.5 flex items-center justify-between gap-1 text-[13px] font-black">
                                <span className="flex min-w-0 items-center gap-1.5">
                                    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-none stroke-[#C2410C] stroke-2" aria-hidden="true">
                                        <circle cx="10" cy="10" r="7" />
                                        <circle cx="10" cy="10" r="4" />
                                        <circle cx="10" cy="10" r="1.5" className="fill-[#C2410C]" />
                                    </svg>
                                    <span className="truncate">Target harian</span>
                                </span>
                                <span className="text-muted shrink-0 text-xs font-bold tabular-nums">
                                    {summary.daily.completed}/{summary.daily.goal}
                                </span>
                            </div>
                            <div
                                className="h-[13px] w-full overflow-hidden rounded-full bg-[#E8EDF5]"
                                role="meter"
                                aria-label="Target harian"
                                aria-valuemin={0}
                                aria-valuemax={summary.daily.goal}
                                aria-valuenow={summary.daily.completed}
                            >
                                <MeterFill pct={dailyPct} className="bg-flame" />
                            </div>
                        </div>

                        <div>
                            <div className="text-ink mb-1.5 flex items-center justify-between gap-1 text-[13px] font-black">
                                <span className="flex min-w-0 items-center gap-1.5">
                                    <span className="bg-ink flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-black text-white">
                                        {summary.level.level}
                                    </span>
                                    <span className="truncate">Level {summary.level.level}</span>
                                </span>
                                <span className="text-muted shrink-0 text-xs font-bold tabular-nums">
                                    {summary.level.current_xp}/{summary.level.target_xp} XP
                                </span>
                            </div>
                            <div
                                className="h-[13px] w-full overflow-hidden rounded-full bg-[#E8EDF5]"
                                role="meter"
                                aria-label="Progres level"
                                aria-valuemin={0}
                                aria-valuemax={summary.level.target_xp}
                                aria-valuenow={summary.level.current_xp}
                            >
                                <MeterFill pct={levelPct} className="bg-sun" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5">
                        {summary.active_lesson ? (
                            <Link
                                href={route('lessons.show', summary.active_lesson.id)}
                                className="bg-brand hover:bg-brand-hover focus-visible:outline-focus flex h-[54px] w-full items-center justify-center gap-2 rounded-[20px] px-4 text-center text-base font-black text-white shadow-[0_4px_0_var(--color-brand-dark)] transition-[transform,background-color,box-shadow] duration-100 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-1 motion-safe:active:shadow-none motion-safe:active:duration-160"
                            >
                                <span className="truncate">Lanjutkan: {summary.active_lesson.title}</span>
                                <ArrowRight className="h-5 w-5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                            </Link>
                        ) : (
                            <p className="bg-snow text-muted rounded-[20px] px-4 py-4 text-center text-sm font-black">
                                Semua pelajaran yang tersedia sudah selesai.
                            </p>
                        )}
                    </div>
                </section>

                {units.map((unit) => {
                    const theme = themeFor(unit.position);
                    const unitComplete = unit.lesson_count > 0 && unit.passed_count === unit.lesson_count;

                    return (
                        <div key={unit.id} className="space-y-2">
                            <section className={cn('rounded-[26px] p-6 text-white shadow-sm', theme.banner)}>
                                <span className="text-[11px] font-black tracking-wider text-white/85 uppercase">
                                    Unit {unit.position} · {unit.lesson_count} pelajaran
                                </span>
                                <h3 className="mt-1 text-[25px] leading-tight font-black">{unit.title}</h3>
                                {unit.description && <p className="mt-1 text-sm leading-snug font-semibold text-white/90">{unit.description}</p>}
                                {unit.translation_level && (
                                    <div
                                        className={cn(
                                            'mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-black text-white',
                                            theme.chip,
                                        )}
                                    >
                                        <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>{translationLabels[unit.translation_level]}</span>
                                    </div>
                                )}
                            </section>

                            {unit.lessons.length === 0 ? (
                                <p className="text-muted py-6 text-center text-sm font-bold">Belum ada materi pada unit ini.</p>
                            ) : (
                                <div className="relative flex flex-col items-center py-4">
                                    {unit.lessons.map((lesson, index) => {
                                        const offset = pathOffsets[index % pathOffsets.length];
                                        const isSelected = selectedId === lesson.id;
                                        const isCurrent = lesson.status === 'unlocked' && lesson.id === activeLessonId;
                                        const accuracyText =
                                            lesson.status === 'passed' && lesson.best_accuracy != null
                                                ? `Akurasi terbaik ${formatAccuracy(lesson.best_accuracy)}%`
                                                : null;

                                        return (
                                            <div key={lesson.id} data-lesson-stop className="relative my-3 flex w-full flex-col items-center">
                                                <div className="relative flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
                                                    {isCurrent && (
                                                        <div
                                                            className={cn(
                                                                'motion-safe:animate-settle absolute -top-8 z-10 rounded-full px-3.5 py-1 text-[11px] font-black text-white shadow-md',
                                                                theme.bubble,
                                                            )}
                                                        >
                                                            MULAI
                                                            <div
                                                                className={cn(
                                                                    'absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent',
                                                                    theme.tail,
                                                                )}
                                                            />
                                                        </div>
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
                                                            'focus-visible:outline-focus relative flex h-[60px] w-[72px] items-center justify-center rounded-[50%] transition-transform duration-100 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-1 motion-safe:active:duration-160',
                                                            lesson.status === 'locked'
                                                                ? 'bg-line text-muted cursor-not-allowed shadow-[0_5px_0_var(--color-line-strong)]'
                                                                : theme.node,
                                                            isCurrent && theme.ring,
                                                        )}
                                                    >
                                                        {lesson.status === 'passed' && <Check className="h-7 w-7 stroke-[4]" aria-hidden="true" />}
                                                        {lesson.status === 'unlocked' && (
                                                            <Star className="h-7 w-7 fill-white stroke-none" aria-hidden="true" />
                                                        )}
                                                        {lesson.status === 'locked' && <Lock className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />}
                                                    </button>
                                                </div>

                                                <LessonPopover open={isSelected && lesson.status !== 'locked'}>
                                                    <span className="text-muted text-xs font-extrabold">Pelajaran {lesson.position}</span>
                                                    <h4 className="text-ink mt-1 text-base font-black">{lesson.title}</h4>
                                                    {accuracyText && <p className="text-forest mt-1 text-xs font-bold">{accuracyText}</p>}
                                                    <Link
                                                        href={route('lessons.show', lesson.id)}
                                                        className="bg-brand hover:bg-brand-hover focus-visible:outline-focus mt-3 flex min-h-12 w-full items-center justify-center rounded-xl text-sm font-black text-white shadow-[0_3px_0_var(--color-brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-1 motion-safe:active:shadow-none"
                                                    >
                                                        {lesson.status === 'passed' ? 'Ulangi' : 'Mulai'}
                                                    </Link>
                                                </LessonPopover>
                                            </div>
                                        );
                                    })}

                                    <div className="mt-4 flex flex-col items-center">
                                        <div
                                            className={cn(
                                                'flex h-14 w-14 items-center justify-center rounded-2xl border-2 shadow-xs',
                                                unitComplete ? 'border-sun bg-[#FFF8DC] text-[#5C3B00]' : 'border-line text-muted bg-white',
                                            )}
                                        >
                                            <Trophy className="h-7 w-7 stroke-[2]" aria-hidden="true" />
                                        </div>
                                        <span className="text-muted mt-1.5 text-xs font-extrabold">
                                            {unitComplete ? 'Unit selesai' : 'Akhir unit'}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </>
    );
}

Map.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
