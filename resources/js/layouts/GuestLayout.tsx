import { ChillLogo } from '@/components/ChillLogo';
import { Mascot } from '@/components/Mascot';
import { Link } from '@inertiajs/react';

interface GuestLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function GuestLayout({ children, title, description }: GuestLayoutProps) {
    return (
        <div className="bg-canvas flex min-h-svh flex-col items-center justify-center px-4 py-10">
            <div className="cc-duo-card cc-fade-up w-full max-w-sm rounded-[28px] p-6 sm:p-7">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <Link
                            href="/"
                            className="focus-visible:outline-focus flex min-h-11 items-center rounded-xl px-2 focus-visible:outline-3 focus-visible:outline-offset-2"
                            aria-label="ChillCode"
                        >
                            <ChillLogo size="md" />
                        </Link>

                        <Mascot expression="cool" size={62} alt="" />

                        {(title || description) && (
                            <div className="space-y-1.5">
                                {title && <h1 className="text-ink text-xl font-black">{title}</h1>}
                                {description && <p className="text-body text-sm leading-relaxed font-medium">{description}</p>}
                            </div>
                        )}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
