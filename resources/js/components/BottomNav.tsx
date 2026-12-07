import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, ChartColumn, House, Layers, UserRound } from 'lucide-react';

interface NavItemConfig {
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    href: string;
    routeMatch: string | string[];
    badge?: number;
}

export default function BottomNav() {
    const { auth } = usePage<SharedData>().props;
    const reviewDue = auth.user?.review_due;

    const items: NavItemConfig[] = [
        { label: 'Belajar', icon: House, href: route('learn'), routeMatch: 'learn' },
        { label: 'Kamus', icon: BookOpen, href: route('dictionary'), routeMatch: 'dictionary' },
        {
            label: 'Review',
            icon: Layers,
            href: route('review'),
            routeMatch: 'review',
            badge: reviewDue && reviewDue > 0 ? reviewDue : undefined,
        },
        { label: 'Dashboard', icon: ChartColumn, href: route('dashboard'), routeMatch: 'dashboard' },
        { label: 'Profil', icon: UserRound, href: route('profile'), routeMatch: 'profile' },
    ];

    return (
        <nav
            className="fixed right-0 bottom-0 left-0 z-30 border-t-2 border-[#E6E8F2] bg-white/92 pb-[max(0.45rem,env(safe-area-inset-bottom))] backdrop-blur-md"
            aria-label="Navigasi utama"
        >
            <div className="mx-auto grid h-[68px] max-w-[520px] grid-cols-5 items-center gap-1 px-2 sm:px-3">
                {items.map((item) => {
                    const isActive = route().current(item.routeMatch as string);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => {
                                if (!isActive) {
                                    soundManager.play('select');
                                }
                            }}
                            className={cn(
                                'focus-visible:outline-focus group relative flex min-h-[50px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 transition-[color,background-color,border-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:active:scale-95',
                                isActive
                                    ? 'bg-brand-soft text-brand-ink border-2 border-[#CFC9F6] shadow-[0_2px_0_#DCD7F9]'
                                    : 'text-muted hover:bg-snow hover:text-ink border-2 border-transparent',
                            )}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <span className="relative flex items-center justify-center">
                                <Icon
                                    className={cn(
                                        'h-5 w-5 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                                        isActive ? 'motion-safe:scale-110' : 'motion-safe:group-hover:-translate-y-0.5',
                                    )}
                                    strokeWidth={isActive ? 2.4 : 1.9}
                                    aria-hidden="true"
                                />
                                {item.badge != null && item.badge > 0 && (
                                    <span
                                        className="bg-cherry absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-black text-white tabular-nums ring-2 ring-white"
                                        aria-label={`${item.badge} menunggu review`}
                                    >
                                        {item.badge > 99 ? '99+' : item.badge}
                                    </span>
                                )}
                            </span>
                            <span className={cn('mt-0.5 text-[11px] leading-tight', isActive ? 'font-black' : 'font-bold')}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
