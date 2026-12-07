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
        <div className="text-body flex min-h-svh flex-col bg-white">
            <header className="border-line border-b bg-white">
                <div className="mx-auto flex h-14 max-w-md items-center justify-between gap-3 px-4">
                    <Link
                        href={route('home')}
                        className="focus-visible:outline-focus flex min-h-11 shrink-0 items-center rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2"
                    >
                        <img src="/images/chillcode-logo.png" alt="ChillCode" width={817} height={205} className="h-8 w-auto" />
                    </Link>
                    {headerLink && (
                        <Link
                            href={headerLink.href}
                            className="focus-visible:outline-focus text-brand decoration-brand-light hover:decoration-brand inline-flex min-h-11 items-center rounded-sm text-sm font-extrabold underline decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2"
                            prefetch
                        >
                            {headerLink.label}
                        </Link>
                    )}
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
                <div className="text-center">
                    <h1 className="text-ink text-2xl font-black text-balance">{title}</h1>
                    <p className="text-body mt-2 text-sm leading-relaxed font-semibold text-balance">{description}</p>
                </div>
                <div className="mt-8">{children}</div>
            </main>
        </div>
    );
}
