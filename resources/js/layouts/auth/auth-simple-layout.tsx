import { ChillLogo } from '@/components/ChillLogo';
import { Mascot } from '@/components/Mascot';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
    headerLink?: { href: string; label: string };
}

export default function AuthSimpleLayout({ children, title, description, headerLink }: AuthLayoutProps) {
    return (
        <div className="bg-canvas text-body flex min-h-svh flex-col">
            <header className="border-line/80 sticky top-0 z-20 border-b bg-white/85 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-md items-center justify-between gap-3 px-4">
                    <Link
                        href={route('home')}
                        className="focus-visible:outline-focus flex min-h-11 shrink-0 items-center rounded-xl py-1 focus-visible:outline-3 focus-visible:outline-offset-2"
                        aria-label="ChillCode"
                    >
                        <ChillLogo size="sm" />
                    </Link>
                    {headerLink && (
                        <Link
                            href={headerLink.href}
                            className="focus-visible:outline-focus text-brand-ink hover:bg-brand-soft inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-extrabold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2"
                            prefetch
                        >
                            {headerLink.label}
                        </Link>
                    )}
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
                <div className="cc-duo-card cc-fade-up rounded-[28px] p-6 sm:p-7">
                    <div className="flex flex-col items-center text-center">
                        <Mascot expression="cool" size={64} alt="" className="mb-3" />
                        <h1 className="text-ink text-2xl leading-tight font-black tracking-tight text-balance">{title}</h1>
                        {description && (
                            <p className="text-body mt-1.5 text-sm leading-relaxed font-medium text-balance">{description}</p>
                        )}
                    </div>
                    <div className="mt-6">{children}</div>
                </div>
            </main>
        </div>
    );
}
