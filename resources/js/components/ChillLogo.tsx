import { cn } from '@/lib/utils';

interface ChillLogoProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    showWordmark?: boolean;
}

const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
} as const;

const textSizes = {
    sm: 'text-[17px]',
    md: 'text-[20px]',
    lg: 'text-[24px]',
} as const;

export function ChillLogo({ size = 'md', className, showWordmark = true }: ChillLogoProps) {
    return (
        <span className={cn('group inline-flex items-center gap-2 select-none', className)}>
            <svg
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className={cn(
                    iconSizes[size],
                    'shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110 motion-safe:group-active:scale-95',
                )}
            >
                {/* Ears */}
                <path d="M14 28C13 17 15 9 20 7.5C24 6.5 29 11 31 14H33C35 11 40 6.5 44 7.5C49 9 51 17 50 28Z" fill="#7C3AED" />
                <path d="M18 23C17.5 18 19 13.5 21 12.5C23 12 26 14.5 27.5 17.5L18 23Z" fill="#FFFFFF" />
                <path d="M46 23C46.5 18 45 13.5 43 12.5C41 12 38 14.5 36.5 17.5L46 23Z" fill="#FFFFFF" />

                {/* Head */}
                <ellipse cx="32" cy="36" rx="20" ry="21" fill="#7C3AED" />

                {/* Headphones */}
                <rect x="6" y="27" width="8.5" height="16" rx="4.25" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="49.5" y="27" width="8.5" height="16" rx="4.25" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />

                {/* White Face */}
                <path
                    d="M17 30C17 23.5 23.5 20 32 20C40.5 20 47 23.5 47 30V36.5C47 41.5 43 44.5 38 44C35 43.8 33.8 43 32 43C30.2 43 29 43.8 26 44C21 44.5 17 41.5 17 36.5V30Z"
                    fill="#FFFFFF"
                />

                {/* Hair bangs */}
                <path d="M22.5 21C24.5 24 25.5 27 25.5 28.5C27.5 27 29 25 29.8 23.5C30.2 26 31.5 28 32.5 29.5C34.2 27 36 24.5 37.5 21C35.2 19.8 28.5 19.5 22.5 21Z" fill="#7C3AED" />

                {/* Smiling Eyes */}
                <path d="M23 34.5C24.2 31.5 27.3 31.5 28.5 34.5" stroke="#111A3A" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M35.5 34.5C36.7 31.5 39.8 31.5 41 34.5" stroke="#111A3A" strokeWidth="2.3" strokeLinecap="round" />

                {/* </> Mark */}
                <path d="M25.5 48.5L22.5 51L25.5 53.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M33.2 47.5L30.8 54.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M38.5 48.5L41.5 51L38.5 53.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            {showWordmark && (
                <span className={cn('font-black tracking-tight leading-none', textSizes[size])}>
                    <span className="text-ink">Chill</span>
                    <span className="text-brand transition-colors duration-200 group-hover:text-brand-hover">Code</span>
                </span>
            )}
        </span>
    );
}
