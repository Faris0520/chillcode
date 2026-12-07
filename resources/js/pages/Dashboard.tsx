import { BadgeGrid } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CountUp } from '@/components/CountUp';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type DashboardProps, type UnitProgressItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ChevronRight, Flame, Lock, Zap } from 'lucide-react';
import { type ReactNode } from 'react';

const translationLabels: Record<UnitProgressItem['translation_level'], string> = {
    full: 'Terjemahan penuh',
    partial: 'Sebagian',
    minimal: 'Minimal',
};

const unitPalettes = [
    {
        badge: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
        passedBar: 'bg-brand',
        unlockedBar: 'bg-brand-soft border border-brand-light',
    },
    {
        badge: 'bg-[#2563EB] text-white shadow-[0_3px_0_#1E40AF]',
        passedBar: 'bg-[#2563EB]',
        unlockedBar: 'bg-[#EFF6FF] border border-[#93C5FD]',
    },
    {
        badge: 'bg-[#BE185D] text-white shadow-[0_3px_0_#831843]',
        passedBar: 'bg-[#BE185D]',
        unlockedBar: 'bg-[#FCE7F3] border border-[#F9A8D4]',
    },
    {
        badge: 'bg-[#C2410C] text-white shadow-[0_3px_0_#7C2D12]',
        passedBar: 'bg-[#C2410C]',
        unlockedBar: 'bg-[#FFF7ED] border border-[#FDBA74]',
    },
] as const;

const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

function dayLabel(isoDate: string, isToday: boolean): string {
    if (isToday) {
        return 'Kini';
    }

    const parts = isoDate.split('-').map(Number);

    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
        return isoDate.slice(5);
    }

    const utcDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));

    return dayNames[utcDate.getUTCDay()] ?? isoDate.slice(5);
}

function DailyGoalRing({ completed, goal }: { completed: number; goal: number }) {
    const safeGoal = Math.max(goal, 1);
    const ratio = Math.min(1, completed / safeGoal);
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - ratio);

    return (
        <div
            className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center"
            role="img"
            aria-label={`Target hari ini ${completed} dari ${safeGoal} pelajaran`}
        >
            <svg viewBox="0 0 74 74" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="37" cy="37" r={radius} fill="none" stroke="#E8ECF4" strokeWidth="7" />
                <circle
                    cx="37"
                    cy="37"
                    r={radius}
                    fill="none"
                    stroke={ratio >= 1 ? '#047857' : '#EA580C'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center tabular-nums">
                <span className="text-ink text-xl leading-none font-black">{completed}</span>
                <span className="text-muted text-xs leading-none font-bold">/{safeGoal}</span>
            </div>
        </div>
    );
}

export default function Dashboard({ progress, xp, streak, terms, badges, history }: DashboardProps) {
    const todayEntry = history[history.length - 1];
    const todayLessons = todayEntry?.lessons_passed ?? 0;
    const remainingToday = Math.max(0, streak.daily_goal - todayLessons);

    const weeklyXp = history.reduce((sum, item) => sum + item.xp, 0);
    const activeDays = history.filter((item) => item.activity > 0 || item.xp > 0).length;
    const avgXp = history.length > 0 ? Math.round(weeklyXp / history.length) : 0;

    const useXpScale = history.some((item) => item.xp > 0);
    const maxBarValue = Math.max(1, ...history.map((item) => (useXpScale ? item.xp : item.activity)));

    const remainingLessons = Math.max(0, progress.total - progress.passed);
    const masteredPct = terms.total > 0 ? Math.round((terms.mastered / terms.total) * 100) : 0;
    const leitnerBoxes = [1, 2, 3, 4, 5] as const;

    return (
        <>
            <Head title="Dashboard - ChillCode" />

            <div className="space-y-6">
                <header className="cc-fade-up">
                    <h1 className="text-ink text-2xl leading-tight font-black tracking-tight">Dashboard</h1>
                    <p className="text-body mt-1 text-sm font-medium tabular-nums">
                        Minggu ini <span className="text-ink font-black">{weeklyXp} XP</span> dari{' '}
                        <span className="text-ink font-black">{activeDays}</span> hari aktif.
                    </p>
                </header>

                {/* Primary Daily Goal & Next Lesson Focus Card */}
                <ChillCard className="cc-fade-up space-y-5 rounded-[26px] p-5" style={{ animationDelay: '50ms' }}>
                    <div className="flex items-center gap-4">
                        <DailyGoalRing completed={todayLessons} goal={streak.daily_goal} />
                        <div className="min-w-0 flex-1">
                            <p className="text-muted text-xs font-extrabold">Target hari ini</p>
                            <p className="text-ink mt-0.5 text-lg leading-snug font-black tabular-nums">
                                {streak.goal_reached_today || remainingToday === 0
                                    ? 'Target tercapai'
                                    : `${remainingToday} pelajaran lagi`}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-extrabold tabular-nums">
                                <span className="bg-flame-soft text-flame-ink inline-flex items-center gap-1 rounded-full px-2.5 py-0.5">
                                    <Flame className="fill-flame text-flame h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    {streak.effective} hari
                                </span>
                                <span className="bg-brand-soft text-brand-ink inline-flex items-center gap-1 rounded-full px-2.5 py-0.5">
                                    <Zap className="fill-sun text-sun h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    {xp.total} XP
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                            <span className="text-ink font-black">Level {xp.level}</span>
                            <span className="text-muted font-bold">
                                {xp.level_progress}/100 XP ke Level {xp.level + 1}
                            </span>
                        </div>
                        <ProgressBar value={xp.level_progress} max={100} animateOnMount shimmer barClassName="bg-sun" />
                    </div>

                    {progress.next_lesson ? (
                        <Link
                            href={route('lessons.show', progress.next_lesson.id)}
                            className="bg-brand hover:bg-brand-hover focus-visible:outline-focus cc-shimmer-track group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[18px] border border-brand-dark/20 px-4 py-3 text-left text-white shadow-[0_5px_0_var(--color-brand-dark),inset_0_2px_0_rgba(255,255,255,0.22)] transition-[transform,background-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-safe:active:translate-y-[4px] active:shadow-[0_1px_0_var(--color-brand-dark)]"
                        >
                            <span className="min-w-0 flex-1">
                                <span className="block text-[11px] font-bold text-white/85">Lanjutkan belajar</span>
                                <span className="mt-0.5 block truncate text-[15px] font-black">{progress.next_lesson.title}</span>
                            </span>
                            <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 transition-transform duration-150 motion-safe:group-hover:translate-x-0.5"
                                aria-hidden="true"
                            >
                                <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
                            </span>
                        </Link>
                    ) : (
                        <Link href={route('learn')} className="block">
                            <ChillButton type="button" size="lg" className="w-full">
                                Lihat peta belajar
                            </ChillButton>
                        </Link>
                    )}
                </ChillCard>

                {/* 7-Day Activity Chart */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '100ms' }} aria-labelledby="heading-activity">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-activity" className="text-ink text-lg font-black">
                            Aktivitas 7 hari
                        </h2>
                        <span className="text-muted text-xs font-bold tabular-nums">
                            {useXpScale ? `rata-rata ${avgXp} XP/hari` : `${activeDays} hari aktif`}
                        </span>
                    </div>

                    <ChillCard className="p-4">
                        <div className="grid h-44 grid-cols-7 items-end gap-2">
                            {history.map((day, idx) => {
                                const isToday = idx === history.length - 1;
                                const metricValue = useXpScale ? day.xp : day.activity;
                                const barHeightPct = metricValue > 0 ? Math.max(14, Math.round((metricValue / maxBarValue) * 100)) : 0;

                                return (
                                    <div key={day.date} className="flex h-full min-w-0 flex-col items-center justify-end">
                                        <div className="mb-1 flex flex-col items-center gap-0.5">
                                            {day.goal_reached && (
                                                <Flame className="fill-flame text-flame h-3.5 w-3.5" aria-hidden="true" />
                                            )}
                                            {metricValue > 0 && (
                                                <span
                                                    className={cn(
                                                        'text-[11px] leading-none font-black tabular-nums',
                                                        isToday ? 'text-brand-ink' : 'text-ink',
                                                    )}
                                                >
                                                    {metricValue}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex h-24 w-full items-end justify-center">
                                            {barHeightPct > 0 ? (
                                                <div
                                                    className={cn(
                                                        'w-7 max-w-full rounded-t-lg rounded-b-sm transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                                        isToday
                                                            ? 'bg-brand shadow-[0_3px_0_var(--color-brand-dark)]'
                                                            : 'bg-brand-light shadow-[0_2px_0_#A78BFA]',
                                                    )}
                                                    style={{ height: `${barHeightPct}%` }}
                                                    title={`${day.date}: ${day.lessons_passed} pelajaran, ${day.reviews_completed} review, ${day.xp} XP`}
                                                />
                                            ) : (
                                                <div
                                                    className="bg-line h-1.5 w-7 max-w-full rounded-full"
                                                    title={`${day.date}: belum ada aktivitas`}
                                                />
                                            )}
                                        </div>

                                        <span
                                            className={cn(
                                                'border-line mt-2.5 w-full border-t pt-2 text-center text-[11px] font-extrabold',
                                                isToday ? 'text-brand-ink' : 'text-muted',
                                            )}
                                        >
                                            {dayLabel(day.date, isToday)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </ChillCard>

                    <p className="text-muted flex items-center gap-1.5 text-xs font-semibold">
                        <Flame className="fill-flame text-flame h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Menandakan target harian tercapai</span>
                    </p>
                </section>

                {/* Learning Summary Grid */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '150ms' }} aria-labelledby="heading-summary">
                    <h2 id="heading-summary" className="text-ink text-lg font-black">
                        Ringkasan
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                        <ChillCard className="flex flex-col justify-between space-y-2.5 p-4">
                            <p className="text-muted text-xs font-extrabold">Pelajaran lulus</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                <CountUp to={progress.passed} durationMs={650} />
                                <span className="text-muted text-base font-bold">/{progress.total}</span>
                            </p>
                            <ProgressBar value={progress.passed} max={Math.max(progress.total, 1)} animateOnMount className="h-2" />
                            <p className="text-muted text-[11px] font-semibold">
                                {remainingLessons === 0 ? 'Semua pelajaran selesai' : `${remainingLessons} pelajaran tersisa`}
                            </p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 p-4">
                            <p className="text-muted text-xs font-extrabold">Istilah dikuasai</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                <CountUp to={masteredPct} durationMs={680} suffix="%" />
                            </p>
                            <ProgressBar
                                value={terms.mastered}
                                max={Math.max(terms.total, 1)}
                                animateOnMount
                                className="h-2"
                                barClassName="bg-sun"
                            />
                            <p className="text-muted text-[11px] font-semibold tabular-nums">
                                {terms.mastered} dari {terms.total} istilah
                            </p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 p-4">
                            <p className="text-muted text-xs font-extrabold">Streak terpanjang</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                <CountUp to={streak.longest} durationMs={650} />
                                <span className="text-muted ml-1 text-sm font-bold">hari</span>
                            </p>
                            <ProgressBar
                                value={streak.effective}
                                max={Math.max(streak.longest, 1)}
                                animateOnMount
                                className="h-2"
                                barClassName="bg-[#2563EB]"
                            />
                            <p className="text-muted text-[11px] font-semibold tabular-nums">Streak aktif: {streak.effective} hari</p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 p-4">
                            <p className="text-muted text-xs font-extrabold">Akurasi terbaik</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                {progress.average_accuracy !== null ? (
                                    <CountUp to={Math.round(progress.average_accuracy)} durationMs={680} suffix="%" />
                                ) : (
                                    '–'
                                )}
                            </p>
                            <ProgressBar
                                value={progress.average_accuracy ?? 0}
                                max={100}
                                animateOnMount
                                className="h-2"
                                barClassName="bg-forest"
                            />
                            <p className="text-muted text-[11px] font-semibold">
                                {progress.average_accuracy !== null ? 'Rata-rata pelajaran lulus' : 'Belum ada pelajaran lulus'}
                            </p>
                        </ChillCard>
                    </div>

                    <Link
                        href={route('review')}
                        className="cc-duo-card cc-duo-card-interactive focus-visible:outline-focus flex min-h-[64px] items-center justify-between gap-3 rounded-[22px] px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <span
                                className={cn(
                                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black tabular-nums',
                                    terms.due > 0 ? 'bg-brand text-white' : 'bg-forest-soft text-forest',
                                )}
                            >
                                {terms.due}
                            </span>
                            <span className="text-ink truncate text-sm font-extrabold">
                                {terms.due > 0 ? 'istilah menunggu review hari ini' : 'Semua review hari ini selesai'}
                            </span>
                        </div>
                        <ChevronRight className="text-brand-ink h-5 w-5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                    </Link>

                    <ChillCard className="p-4">
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="text-ink text-xs font-black">Sebaran kotak Leitner</p>
                            <span className="text-muted text-[11px] font-bold tabular-nums">{terms.total} istilah</span>
                        </div>
                        <div className="mt-3 grid grid-cols-5 gap-2">
                            {leitnerBoxes.map((box) => {
                                const count = terms.per_box[String(box)] ?? 0;

                                return (
                                    <div key={box} className="bg-snow flex flex-col items-center rounded-xl py-2.5 text-center">
                                        <span className="text-ink text-base leading-none font-black tabular-nums">{count}</span>
                                        <span className="text-muted mt-1 text-[11px] font-bold">Kotak {box}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </ChillCard>
                </section>

                {/* Unit Progress List */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '200ms' }} aria-labelledby="heading-units">
                    <h2 id="heading-units" className="text-ink text-lg font-black">
                        Progres per unit
                    </h2>

                    <div className="space-y-3">
                        {progress.per_unit.map((unit) => {
                            const palette = unitPalettes[(Math.max(unit.position, 1) - 1) % unitPalettes.length];
                            const isLocked = unit.total > 0 && unit.lesson_statuses.every((status) => status === 'locked');

                            return (
                                <ChillCard key={unit.id} className="flex items-center gap-3.5 p-4">
                                    <div
                                        className={cn(
                                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black',
                                            isLocked ? 'bg-snow text-muted border-line border' : palette.badge,
                                        )}
                                        aria-hidden="true"
                                    >
                                        {isLocked ? <Lock className="h-5 w-5 stroke-[2.2]" /> : unit.position}
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <p className="text-ink truncate text-sm font-black">{unit.title}</p>
                                            <span className="text-muted shrink-0 text-xs font-extrabold tabular-nums">
                                                {unit.passed}/{unit.total}
                                            </span>
                                        </div>

                                        {unit.total > 0 ? (
                                            <div className="flex gap-1.5" role="presentation">
                                                {unit.lesson_statuses.map((status, idx) => (
                                                    <span
                                                        key={`${unit.id}-${idx}`}
                                                        className={cn(
                                                            'h-2 flex-1 rounded-full',
                                                            status === 'passed' && palette.passedBar,
                                                            status === 'unlocked' && palette.unlockedBar,
                                                            status === 'locked' && 'bg-line',
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <ProgressBar value={0} max={1} className="h-2" />
                                        )}

                                        <p className="text-muted text-xs font-semibold">{translationLabels[unit.translation_level]}</p>
                                    </div>
                                </ChillCard>
                            );
                        })}
                    </div>
                </section>

                {/* Compact Badges Preview */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '240ms' }} aria-labelledby="heading-badges">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-badges" className="text-ink text-lg font-black">
                            Lencana
                        </h2>
                        <Link
                            href={route('profile')}
                            className="text-brand-ink focus-visible:outline-focus inline-flex min-h-9 items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-extrabold hover:bg-brand-soft focus-visible:outline-2"
                        >
                            <span className="tabular-nums">
                                {badges.count}/{badges.total}
                            </span>
                            <span>· Lihat semua</span>
                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                        </Link>
                    </div>

                    <BadgeGrid badges={badges.all} compact />
                </section>
            </div>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
