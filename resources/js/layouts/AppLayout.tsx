import { usePage } from '@inertiajs/react';
import BottomNav from '@/components/BottomNav';
import { ToastContainer } from '@/components/Toast';
import { type SharedData } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;

    return (
        <div className="min-h-screen bg-[#F8F7FD]">
            <ToastContainer />

            {/* Sticky Header - Identical to Figma */}
            <header className="sticky top-0 z-20 border-b border-[#ECEBF5] bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-[64px] max-w-[430px] items-center justify-between px-4">
                    {/* ChillCode Official Logo - Sized prominently per user request */}
                    <a href={route('learn')} className="flex items-center">
                        <img
                            src="/images/chillcode-logo.png"
                            alt="ChillCode"
                            className="h-[42px] w-auto object-contain"
                        />
                    </a>

                    {/* Stats: Streak, XP, Level */}
                    <div className="flex items-center gap-4">
                        {/* Streak */}
                        <div className="flex items-center gap-1 font-black tabular-nums">
                            <span className="text-xl leading-none" role="img" aria-label="Streak">🔥</span>
                            <span className="text-[17px] font-black text-[#C2410C]">
                                {user?.current_streak ?? 4}
                            </span>
                        </div>

                        {/* XP */}
                        <div className="flex items-center gap-1 font-black tabular-nums">
                            <span className="text-xl leading-none text-[#FFC800]" role="img" aria-label="XP">⚡</span>
                            <span className="text-[17px] font-black text-[#891BFA]">
                                {user?.xp ?? 245}
                            </span>
                        </div>

                        {/* Level Badge */}
                        <div
                            className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] bg-[#0F172A] text-[15px] font-black text-white shadow-[0_2px_0_#050A1C]"
                            title={`Level ${user?.level ?? 3}`}
                        >
                            {user?.level ?? 3}
                        </div>
                    </div>
                </div>
            </header>

            {/* Content Container */}
            <main className="mx-auto max-w-[430px] px-4 pb-24 pt-4">
                {children}
            </main>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
