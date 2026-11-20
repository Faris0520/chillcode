import { Mascot } from '@/components/Mascot';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="text-body flex min-h-svh flex-col bg-white">
            <header className="border-line border-b bg-white">
                <div className="mx-auto flex h-14 max-w-md items-center px-4">
                    <Link
                        href={route('home')}
                        className="focus-visible:outline-focus flex min-h-11 items-center gap-2 rounded-lg transition-colors duration-150 ease-out focus-visible:outline-3 focus-visible:outline-offset-2"
                    >
                        <Mascot size={36} alt="" />
                        <span className="text-ink text-xl font-black">Chill</span>
                        <span className="text-brand text-xl font-black">Code</span>
                    </Link>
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
