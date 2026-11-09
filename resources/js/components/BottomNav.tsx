import { Link, usePage } from '@inertiajs/react';
import { BookOpen, ChartColumn, House, Layers, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';

interface NavItemConfig {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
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
        { label: 'Review', icon: Layers, href: route('review'), routeMatch: 'review', badge: reviewDue && reviewDue > 0 ? reviewDue : undefined },
        { label: 'Dashboard', icon: ChartColumn, href: route('dashboard'), routeMatch: 'dashboard' },
        { label: 'Profil', icon: UserRound, href: route('profile'), routeMatch: 'profile' },
    ];

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#ECEBF5] bg-white pb-[max(0.35rem,env(safe-area-inset-bottom))]"
            aria-label="Navigasi utama"
        >
            <div className="mx-auto flex h-[64px] max-w-[430px] items-center justify-around px-2">
                {items.map((item) => {
                    const isActive = route().current(item.routeMatch as string);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn(
                                'relative flex min-h-[46px] min-w-[58px] flex-col items-center justify-center transition-all select-none',
                                isActive
                                    ? 'rounded-[18px] border-2 border-[#D8B4FE]/80 bg-[#F5EDFF] px-4 py-1 text-[#891BFA]'
                                    : 'px-2 py-1 text-[#5B6180] hover:text-[#111A3A]',
                            )}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <span className="relative">
                                <Icon className={cn('h-5 w-5', isActive ? 'stroke-[2.5]' : 'stroke-[1.8]')} />
                                {item.badge != null && item.badge > 0 && (
                                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C62828] px-1 text-[10px] font-bold leading-none text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </span>
                            <span className={cn('text-[11px] leading-tight mt-0.5', isActive ? 'font-black' : 'font-bold')}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
