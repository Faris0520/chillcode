import { useEffect, useState } from 'react';

interface CountUpProps {
    to: number;
    durationMs?: number;
    delayMs?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
}

export function CountUp({ to, durationMs = 760, delayMs = 0, decimals = 0, prefix = '', suffix = '', className }: CountUpProps) {
    const [display, setDisplay] = useState<number>(to);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setDisplay(to);
            return;
        }

        setDisplay(0);
        let rafId = 0;

        const timeoutId = window.setTimeout(() => {
            const start = performance.now();

            function tick(now: number) {
                const elapsed = now - start;
                const t = Math.min(1, elapsed / durationMs);
                const eased = 1 - Math.pow(1 - t, 3);
                setDisplay(to * eased);

                if (t < 1) {
                    rafId = requestAnimationFrame(tick);
                } else {
                    setDisplay(to);
                }
            }

            rafId = requestAnimationFrame(tick);
        }, delayMs);

        return () => {
            window.clearTimeout(timeoutId);
            cancelAnimationFrame(rafId);
        };
    }, [to, durationMs, delayMs]);

    const formatted = new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(decimals === 0 ? Math.round(display) : Number(display.toFixed(decimals)));

    return (
        <span className={className}>
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}
