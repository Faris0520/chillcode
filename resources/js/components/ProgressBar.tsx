import { cn } from '@/lib/utils';

interface ProgressBarProps {
    value: number;
    max: number;
    className?: string;
    barClassName?: string;
}

export function ProgressBar({ value, max, className, barClassName }: ProgressBarProps) {
    const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

    return (
        <div
            role="progressbar"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-label={`${pct}% selesai`}
            className={cn('h-3 w-full overflow-hidden rounded-full bg-line', className)}
        >
            <div
                className={cn(
                    'h-full rounded-full bg-brand transition-[width] duration-300',
                    barClassName,
                )}
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}

