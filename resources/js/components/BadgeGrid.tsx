import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { type BadgeItem } from '@/types';
import { BookOpen, CalendarCheck, Check, Crown, Flame, Lock, Target, Terminal, Trophy, X, Zap, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface BadgeVisual {
    icon: LucideIcon;
    tileClass: string;
    softWellClass: string;
    shortDescription: string;
}

/* Calm, cohesive jewel tones — all white icon/text contrast verified WCAG AA */
export const badgeVisuals: Record<string, BadgeVisual> = {
    hello_world: {
        icon: Terminal,
        tileClass: 'bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark),inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-brand-soft text-brand-ink',
        shortDescription: 'Lulus pelajaran pertama',
    },
    perfect_run: {
        icon: Target,
        tileClass: 'bg-[#256D85] text-white shadow-[0_4px_0_#134050,inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-[#EEF7FA] text-[#1B5569]',
        shortDescription: 'Akurasi 100% di satu pelajaran',
    },
    on_fire: {
        icon: Flame,
        tileClass: 'bg-flame text-white shadow-[0_4px_0_#A84A12,inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-flame-soft text-flame-ink',
        shortDescription: 'Streak 3 hari berturut-turut',
    },
    week_warrior: {
        icon: CalendarCheck,
        tileClass: 'bg-[#D99B16] text-white shadow-[0_4px_0_#926306,inset_0_2px_0_rgba(255,255,255,0.28)]',
        softWellClass: 'bg-sun-soft text-sun-ink',
        shortDescription: 'Streak 7 hari berturut-turut',
    },
    unit_clear: {
        icon: Trophy,
        tileClass: 'bg-[#7E4479] text-white shadow-[0_4px_0_#4D244A,inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-[#F8F0F7] text-[#643260]',
        shortDescription: 'Semua pelajaran dalam satu unit lulus',
    },
    pythonista: {
        icon: Crown,
        tileClass: 'bg-[#AD5535] text-white shadow-[0_4px_0_#74351E,inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-[#FCF3EF] text-[#914428]',
        shortDescription: 'Seluruh 12 pelajaran dari 4 unit lulus',
    },
    word_collector: {
        icon: BookOpen,
        tileClass: 'bg-forest text-white shadow-[0_4px_0_var(--color-forest-dark),inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-forest-soft text-forest',
        shortDescription: 'Minimal 20 istilah di kamus pribadi',
    },
    xp_500: {
        icon: Zap,
        tileClass: 'bg-[#256D85] text-white shadow-[0_4px_0_#134050,inset_0_2px_0_rgba(255,255,255,0.25)]',
        softWellClass: 'bg-[#EEF7FA] text-[#1B5569]',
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

    useEffect(() => {
        if (!selectedCode) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setSelectedCode(null);
            }
        }

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedCode]);

    if (badges.length === 0) {
        return (
            <div className="cc-duo-card rounded-2xl px-4 py-6 text-center">
                <p className="text-ink text-sm font-black">Belum ada lencana yang tersedia</p>
                <p className="text-muted mt-1 text-xs font-semibold">Selesaikan pelajaran untuk mulai mengumpulkan lencana.</p>
            </div>
        );
    }

    const selectedDetailPanel = selectedBadge && (
        <div
            role="region"
            aria-label={`Detail lencana ${selectedBadge.name}`}
            className="cc-pop-in cc-duo-card border-brand-light flex items-start justify-between gap-3 rounded-2xl p-4 text-left"
        >
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="text-ink text-sm font-black">{selectedBadge.name}</p>
                    <span
                        className={cn(
                            'inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-extrabold',
                            selectedBadge.earned ? 'bg-forest-soft text-forest' : 'bg-snow text-muted border-line border',
                        )}
                    >
                        {selectedBadge.earned ? (
                            <>
                                <Check className="h-3 w-3 stroke-[2.8]" aria-hidden="true" />
                                <span>Diraih</span>
                            </>
                        ) : (
                            <>
                                <Lock className="h-3 w-3 stroke-[2.3]" aria-hidden="true" />
                                <span>Terkunci</span>
                            </>
                        )}
                    </span>
                </div>
                <p className="text-body mt-1.5 text-xs leading-relaxed font-semibold">
                    {selectedBadge.description ??
                        badgeVisuals[selectedBadge.code]?.shortDescription ??
                        'Selesaikan tantangan belajar untuk membuka lencana ini.'}
                </p>
                {selectedBadge.earned && selectedBadge.earned_at ? (
                    <p className="text-muted mt-1.5 text-[11px] font-bold">Diraih pada {formatEarnedDate(selectedBadge.earned_at)}</p>
                ) : (
                    <p className="text-brand-ink mt-1.5 text-[11px] font-bold">Cara membuka: penuhi syarat di atas saat belajar.</p>
                )}
            </div>
            <button
                type="button"
                onClick={() => setSelectedCode(null)}
                aria-label="Tutup detail lencana"
                className="text-muted hover:text-ink hover:bg-snow focus-visible:outline-focus flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2"
            >
                <X className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );

    if (!compact) {
        return (
            <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    {badges.map((badge) => {
                        const visual = badgeVisuals[badge.code] ?? {
                            icon: Trophy,
                            tileClass: 'bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)]',
                            softWellClass: 'bg-brand-soft text-brand-ink',
                            shortDescription: '',
                        };
                        const Icon = visual.icon;
                        const earnedDate = formatEarnedDate(badge.earned_at);
                        const isSelected = selectedCode === badge.code;

                        return (
                            <button
                                key={badge.code}
                                type="button"
                                aria-expanded={isSelected}
                                onClick={() => {
                                    soundManager.play('utility_pop');
                                    setSelectedCode((cur) => (cur === badge.code ? null : badge.code));
                                }}
                                className={cn(
                                    'focus-visible:outline-focus flex flex-col rounded-[22px] p-4 text-left transition-[transform,box-shadow,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-0.5',
                                    badge.earned
                                        ? 'cc-duo-card cc-duo-card-interactive bg-gradient-to-b from-white to-[#FAF9FE]'
                                        : 'border-[#D4D9E6] bg-snow/85 hover:bg-snow border-2 border-dashed',
                                    isSelected && 'ring-brand ring-2 ring-offset-2',
                                )}
                            >
                                <div className="flex w-full items-start justify-between gap-2">
                                    <span
                                        className={cn(
                                            'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
                                            badge.earned ? `${visual.tileClass} cc-metallic-shimmer` : 'bg-[#E4E7F1] text-[#7D859E]',
                                        )}
                                        aria-hidden="true"
                                    >
                                        <Icon className="h-6 w-6 stroke-[2.2]" />
                                        {!badge.earned && (
                                            <span className="bg-ink absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-white">
                                                <Lock className="h-2.5 w-2.5 stroke-[2.5]" />
                                            </span>
                                        )}
                                    </span>
                                    <span
                                        className={cn(
                                            'inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[11px] font-extrabold',
                                            badge.earned ? 'bg-forest-soft text-forest' : 'bg-line text-muted',
                                        )}
                                    >
                                        {badge.earned && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                                        <span>{badge.earned ? 'Diraih' : 'Terkunci'}</span>
                                    </span>
                                </div>

                                <h3 className={cn('mt-3 text-sm leading-snug font-black', badge.earned ? 'text-ink' : 'text-muted')}>
                                    {badge.name}
                                </h3>

                                <p className={cn('mt-1 line-clamp-2 text-xs leading-relaxed font-semibold', badge.earned ? 'text-body' : 'text-muted')}>
                                    {badge.description ?? visual.shortDescription}
                                </p>

                                {badge.earned && earnedDate && (
                                    <p className="text-muted mt-auto pt-2.5 text-[11px] font-bold">{earnedDate}</p>
                                )}
                            </button>
                        );
                    })}
                </div>

                {selectedDetailPanel}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2.5">
                {badges.map((badge) => {
                    const visual = badgeVisuals[badge.code] ?? {
                        icon: Trophy,
                        tileClass: 'bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)]',
                        softWellClass: 'bg-brand-soft text-brand-ink',
                        shortDescription: '',
                    };
                    const Icon = visual.icon;
                    const isSelected = selectedCode === badge.code;

                    return (
                        <button
                            key={badge.code}
                            type="button"
                            onClick={() => {
                                soundManager.play('utility_pop');
                                setSelectedCode((current) => (current === badge.code ? null : badge.code));
                            }}
                            aria-expanded={isSelected}
                            aria-label={`${badge.name}, ${badge.earned ? 'diraih' : 'terkunci'}`}
                            className="focus-visible:outline-focus group flex min-h-14 flex-col items-center justify-center rounded-2xl p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <span
                                className={cn(
                                    'relative flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-150 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-active:translate-y-0.5',
                                    badge.earned ? visual.tileClass : 'border-[#D4D9E6] border-2 border-dashed bg-[#ECEFF6] text-[#7D859E]',
                                    isSelected && 'ring-brand ring-2 ring-offset-2',
                                )}
                            >
                                <Icon className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />
                                {!badge.earned && (
                                    <span className="bg-ink absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white text-white">
                                        <Lock className="h-2.5 w-2.5 stroke-[2.5]" aria-hidden="true" />
                                    </span>
                                )}
                            </span>
                        </button>
                    );
                })}
            </div>

            {selectedDetailPanel}
        </div>
    );
}
