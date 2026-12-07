import { cn } from '@/lib/utils';

interface ChillLogoProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const heightClasses = {
    sm: 'h-7 sm:h-8',
    md: 'h-8 sm:h-9',
    lg: 'h-10 sm:h-11',
} as const;

export function ChillLogo({ size = 'md', className }: ChillLogoProps) {
    return (
        <span
            className={cn(
                'group relative inline-flex items-center overflow-hidden rounded-lg select-none transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]',
                className,
            )}
        >
            <img
                src="/images/chillcode-logo.png"
                alt="ChillCode"
                width={817}
                height={205}
                decoding="async"
                className={cn(heightClasses[size], 'w-auto shrink-0 object-contain')}
            />
        </span>
    );
}
