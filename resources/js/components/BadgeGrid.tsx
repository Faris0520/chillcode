import { cn } from '@/lib/utils';
import { type BadgeItem } from '@/types';
import { BookOpen, CalendarCheck, Crown, Flame, Lock, Target, Terminal, Trophy, Zap, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

export interface BadgeVisual {
    icon: LucideIcon;
    tileClass: string;
    shortDescription: string;
}

export const badgeVisuals: Record<string, BadgeVisual> = {
    hello_world: {
        icon: Terminal,
        tileClass: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
        shortDescription: 'Lulus pelajaran pertama',
    },
    perfect_run: {
        icon: Target,
        tileClass: 'bg-[#2B6FEA] text-white shadow-[0_3px_0_#1D4FB8]',
        shortDescription: 'Akurasi 100% di satu pelajaran',
    },
    on_fire: {
        icon: Flame,
        tileClass: 'bg-[#C2410C] text-white shadow-[0_3px_0_#9A330A]',
        shortDescription: 'Streak 3 hari berturut-turut',
    },
    week_warrior: {
        icon: CalendarCheck,
        tileClass: 'bg-[#D97706] text-white shadow-[0_3px_0_#B45309]',
        shortDescription: 'Streak 7 hari berturut-turut',
    },
    unit_clear: {
        icon: Trophy,
        tileClass: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
        shortDescription: 'Semua pelajaran dalam satu unit lulus',
    },
    pythonista: {
        icon: Crown,
        tileClass: 'bg-[#B45309] text-white shadow-[0_3px_0_#78350F]',
        shortDescription: 'Seluruh 12 pelajaran dari 4 unit lulus',
    },
    word_collector: {
        icon: BookOpen,
        tileClass: 'bg-forest text-white shadow-[0_3px_0_var(--color-forest-dark)]',
        shortDescription: 'Minimal 20 istilah di kamus pribadi',
    },
    xp_500: {
        icon: Zap,
        tileClass: 'bg-[#2B6FEA] text-white shadow-[0_3px_0_#1D4FB8]',
        shortDescription: 'Total XP mencapai 500',
    },
};

function formatEarnedDate(iso: string | null): string | null {
    if (!iso) {
        return null;
    }

    const parsed = new Date(iso);

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}

interface BadgeGridProps {
    badges: BadgeItem[];
    compact?: boolean;
}

export function BadgeGrid({ badges, compact = false }: BadgeGridProps) {
    const [selectedCode, setSelectedCode] = useState<string | null>(null);
    const selectedBadge = badges.find((badge) => badge.code === selectedCode) ?? null;

    if (badges.length === 0) {
        return (
            <p className="border-line text-muted rounded-2xl border bg-white px-4 py-5 text-center text-sm font-semibold">
                Belum ada lencana yang tersedia.
            </p>
        );
    }

    if (!compact) {
        return (
            <div className="grid grid-cols-2 gap-3">
                {badges.map((badge) => {
                    const visual = badgeVisuals[badge.code] ?? {
                        icon: Trophy,
                        tileClass: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
                    };
                    const Icon = visual.icon;
                    const earnedDate = formatEarnedDate(badge.earned_at);

                    return (
                        <article
                            key={badge.code}
                            className={cn(
                                'flex flex-col rounded-[20px] border p-3.5',
                                badge.earned ? 'border-line bg-white' : 'border-line bg-snow',
                            )}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <span
                                    className={cn(
                                        'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
                                        badge.earned ? visual.tileClass : 'bg-[#E3E2EE] text-[#7A809C]',
                                    )}
                                    aria-hidden="true"
                                >
                                    <Icon className="h-6 w-6 stroke-[2.2]" />
                                    {!badge.earned && (
                                        <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#4B5270] text-white">
                                            <Lock className="h-2.5 w-2.5 stroke-[2.5]" />
                                        </span>
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        'rounded-md px-2 py-0.5 text-[11px] font-bold',
                                        badge.earned ? 'bg-forest-soft text-forest' : 'bg-line text-muted',
                                    )}
                                >
                                    {badge.earned ? 'Diraih' : 'Terkunci'}
                                </span>
                            </div>

                            <h3 className={cn('mt-3 text-sm leading-snug font-black', badge.earned ? 'text-ink' : 'text-muted')}>
                                {badge.name}
                            </h3>

                            {badge.description && (
                                <p className={cn('mt-1 text-xs leading-relaxed font-semibold', badge.earned ? 'text-body' : 'text-muted')}>
                                    {badge.description}
                                </p>
                            )}

                            {badge.earned && earnedDate && (
                                <p className="text-muted mt-auto pt-2 text-[11px] font-bold">{earnedDate}</p>
                            )}
                        </article>
                    );
                })}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2.5">
                {badges.map((badge) => {
                    const visual = badgeVisuals[badge.code] ?? {
                        icon: Trophy,
                        tileClass: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
                    };
                    const Icon = visual.icon;
                    const isSelected = selectedCode === badge.code;

                    return (
                        <button
                            key={badge.code}
                            type="button"
                            onClick={() => setSelectedCode((current) => (current === badge.code ? null : badge.code))}
                            aria-expanded={isSelected}
                            aria-label={`${badge.name}, ${badge.earned ? 'diraih' : 'terkunci'}`}
                            className="focus-visible:outline-focus group flex flex-col items-center rounded-2xl p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <span
                                className={cn(
                                    'relative flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-150 group-active:translate-y-0.5',
                                    badge.earned ? visual.tileClass : 'bg-[#E6E5F0] text-[#7A809C]',
                                    isSelected && 'ring-brand ring-2 ring-offset-2',
                                )}
                            >
                                <Icon className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />
                            </span>
                        </button>
                    );
                })}
            </div>

            {selectedBadge && (
                <div className="border-line bg-snow flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-ink text-sm font-black">{selectedBadge.name}</p>
                            <span
                                className={cn(
                                    'rounded-md px-2 py-0.5 text-[11px] font-bold',
                                    selectedBadge.earned ? 'bg-forest-soft text-forest' : 'bg-line text-muted',
                                )}
                            >
                                {selectedBadge.earned ? 'Diraih' : 'Terkunci'}
                            </span>
                        </div>
                        {selectedBadge.description && (
                            <p className="text-body mt-1 text-xs leading-relaxed font-semibold">{selectedBadge.description}</p>
                        )}
                        {selectedBadge.earned && selectedBadge.earned_at && (
                            <p className="text-muted mt-1 text-[11px] font-bold">
                                Diraih pada {formatEarnedDate(selectedBadge.earned_at)}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
