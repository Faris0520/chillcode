import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface ProgressBarProps {
    value: number;
    max: number;
    className?: string;
    barClassName?: string;
    shimmer?: boolean;
    animateOnMount?: boolean;
    label?: string;
}

export function ProgressBar({
    value,
    max,
    className,
    barClassName,
    shimmer = false,
    animateOnMount = false,
    label,
}: ProgressBarProps) {
    const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
    const [mounted, setMounted] = useState(!animateOnMount);

    useEffect(() => {
        if (!animateOnMount) {
            setMounted(true);
            return;
        }

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            setMounted(true);
            return;
        }

        let inner = 0;
        const outer = requestAnimationFrame(() => {
            inner = requestAnimationFrame(() => setMounted(true));
        });

        return () => {
            cancelAnimationFrame(outer);
            if (inner !== 0) {
                cancelAnimationFrame(inner);
            }
        };
    }, [animateOnMount]);

    const displayPct = mounted ? pct : 0;

    return (
        <div
            role="progressbar"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-label={label ?? `${pct}% selesai`}
            className={cn(
                'h-3.5 w-full overflow-hidden rounded-full bg-[#E5E9F3] shadow-[inset_0_2px_4px_rgba(17,26,58,0.08)]',
                className,
            )}
        >
            <div
                className={cn(
                    'relative h-full rounded-full bg-brand transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    shimmer && displayPct > 0 && 'cc-shimmer-track',
                    barClassName,
                )}
                style={{ width: `${displayPct}%` }}
            >
                {/* Signature sculpted top specular gloss inside filled tube */}
                {displayPct > 4 && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[20%] right-1.5 left-1.5 h-[30%] rounded-full bg-white/30"
                    />
                )}
            </div>
        </div>
    );
}
