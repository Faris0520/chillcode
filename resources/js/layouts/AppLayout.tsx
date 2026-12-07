import BottomNav from '@/components/BottomNav';
import { ChillLogo } from '@/components/ChillLogo';
import { ToastContainer } from '@/components/Toast';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Flame, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface AppLayoutProps {
    children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;
    const streak = user?.current_streak ?? 0;
    const xp = user?.xp ?? 0;
    const level = user?.level ?? 1;

    const prevStreakRef = useRef(streak);
    const prevXpRef = useRef(xp);
    const [streakBump, setStreakBump] = useState(false);
    const [xpBump, setXpBump] = useState(false);

    useEffect(() => {
        if (streak !== prevStreakRef.current) {
            prevStreakRef.current = streak;
            setStreakBump(true);
            const timer = window.setTimeout(() => setStreakBump(false), 420);
            return () => window.clearTimeout(timer);
        }
    }, [streak]);

    useEffect(() => {
        if (xp !== prevXpRef.current) {
            prevXpRef.current = xp;
            setXpBump(true);
            const timer = window.setTimeout(() => setXpBump(false), 420);
            return () => window.clearTimeout(timer);
        }
    }, [xp]);

    return (
        <div className="bg-canvas min-h-dvh overflow-x-clip">
            <ToastContainer />

            {/* Sticky Frosted Header (Glassmorphism surface 1 of 2 max) */}
            <header className="sticky top-0 z-30 border-b-2 border-[#E6E8F2] bg-white/90 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-[520px] items-center justify-between gap-2 px-3.5 sm:px-5">
                    <Link
                        href={route('learn')}
                        className="focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center rounded-xl py-1 focus-visible:outline-3 focus-visible:outline-offset-2"
                        aria-label="Beranda ChillCode"
                    >
                        <ChillLogo size="sm" />
                    </Link>

                    {/* Sculpted Tactile Gamification Capsules */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <Link
                            href={route('dashboard')}
                            title={`Streak ${streak} hari`}
                            aria-label={`Streak ${streak} hari, lihat detail di Dashboard`}
                            className={cn(
                                'bg-flame-soft text-flame-ink focus-visible:outline-focus inline-flex min-h-9 items-center gap-1 rounded-xl border-2 border-[#F5D6BA] px-2.5 py-1 text-sm font-black tabular-nums shadow-[0_2px_0_#F5D6BA] transition-[transform,border-color,box-shadow] duration-150 hover:border-[#EAB991] active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2',
                                streakBump && 'cc-pill-bump',
                            )}
                        >
                            <Flame
                                className={cn('h-4 w-4 shrink-0', streak > 0 ? 'fill-flame text-flame' : 'text-flame-ink/70')}
                                strokeWidth={2.2}
                                aria-hidden="true"
                            />
                            <span>{streak}</span>
                        </Link>

                        <Link
                            href={route('dashboard')}
                            title={`${xp} XP`}
                            aria-label={`${xp} XP, lihat detail di Dashboard`}
                            className={cn(
                                'bg-brand-soft text-brand-ink focus-visible:outline-focus inline-flex min-h-9 items-center gap-1 rounded-xl border-2 border-[#DCD7F9] px-2.5 py-1 text-sm font-black tabular-nums shadow-[0_2px_0_#DCD7F9] transition-[transform,border-color,box-shadow] duration-150 hover:border-brand-light active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2',
                                xpBump && 'cc-pill-bump',
                            )}
                        >
                            <Zap className="fill-sun text-sun h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                            <span>{xp}</span>
                        </Link>

                        <Link
                            href={route('profile')}
                            title={`Level ${level}`}
                            aria-label={`Level ${level}, buka Profil`}
                            className="bg-ink hover:bg-ink/90 focus-visible:outline-focus flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-black text-white tabular-nums shadow-[0_3px_0_#050A1C] transition-[transform,box-shadow] duration-150 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            {level}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content Container with safe clearance above fixed BottomNav */}
            <main className="mx-auto max-w-[520px] px-4 pt-5 pb-28 sm:px-5">{children}</main>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
