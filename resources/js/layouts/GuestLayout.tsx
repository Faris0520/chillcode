import { Link } from '@inertiajs/react';

interface GuestLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function GuestLayout({ children, title, description }: GuestLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-white px-4 py-10">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href="/"
                            className="flex min-h-[44px] items-center gap-1"
                        >
                            <span className="text-2xl font-black text-ink">Chill</span>
                            <span className="text-2xl font-black text-brand">Code</span>
                        </Link>

                        {(title || description) && (
                            <div className="space-y-2 text-center">
                                {title && <h1 className="text-xl font-bold text-ink">{title}</h1>}
                                {description && <p className="text-sm text-body">{description}</p>}
                            </div>
                        )}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}

