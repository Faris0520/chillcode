import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

export type MascotExpression = 'happy' | 'cool' | 'think' | 'wave' | 'cheer' | 'encourage' | 'celebrate';

export interface MascotProps {
    expression?: MascotExpression;
    size?: number | string;
    className?: string;
    alt?: string;
    animated?: boolean;
    interactive?: boolean;
    showBubble?: boolean;
    width?: number;
    height?: number;
}

const cheerMessages = [
    'Yuk, 5 menit lagi',
    'Satu baris kode setiap hari',
    'Pelan-pelan pasti paham',
    'Ingatanmu makin kuat',
    'Fokus satu langkah dulu',
];

export function Mascot({
    expression = 'cool',
    size = 76,
    className = '',
    alt = 'Maskot ChillCode',
    animated = true,
    interactive = false,
    showBubble = false,
    width = 154,
    height = 162,
}: MascotProps) {
    const [squishing, setSquishing] = useState(false);
    const [bubbleText, setBubbleText] = useState<string | null>(null);
    const msgIdxRef = useRef(0);
    const squishTimerRef = useRef<number | null>(null);
    const bubbleTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (squishTimerRef.current !== null) {
                window.clearTimeout(squishTimerRef.current);
            }
            if (bubbleTimerRef.current !== null) {
                window.clearTimeout(bubbleTimerRef.current);
            }
        };
    }, []);

    function handleInteract() {
        setSquishing(false);
        requestAnimationFrame(() => setSquishing(true));

        if (squishTimerRef.current !== null) {
            window.clearTimeout(squishTimerRef.current);
        }
        squishTimerRef.current = window.setTimeout(() => setSquishing(false), 520);

        if (showBubble) {
            const next = cheerMessages[msgIdxRef.current % cheerMessages.length];
            msgIdxRef.current += 1;
            setBubbleText(next);

            if (bubbleTimerRef.current !== null) {
                window.clearTimeout(bubbleTimerRef.current);
            }
            bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), 2600);
        }
    }

    const sizePx = typeof size === 'number' ? `${size}px` : size;
    const isCelebrating = expression === 'celebrate';
    const isCheer = expression === 'cheer';
    const isEncourage = expression === 'encourage';

    const motionClass = squishing
        ? 'cc-mascot-squish'
        : isCelebrating
          ? 'cc-mascot-celebrate'
          : isCheer
            ? 'cc-cheer'
            : isEncourage
              ? 'cc-mascot-tilt'
              : animated
                ? 'cc-mascot-float'
                : '';

    const mascotArtwork = (
        <span className={cn('relative inline-flex shrink-0 items-center justify-center select-none', !interactive && className)}>
            {/* Celebration starburst halo behind the official mascot */}
            {isCelebrating && (
                <span
                    aria-hidden="true"
                    className="cc-sunburst-spin pointer-events-none absolute -inset-5 rounded-full opacity-90"
                    style={{
                        background:
                            'repeating-conic-gradient(from 0deg, rgba(245, 158, 11, 0.16) 0deg 18deg, transparent 18deg 36deg)',
                        maskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
                        WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
                    }}
                />
            )}

            {/* Sparkle accents around the official mascot on celebrate, cheer, or tap */}
            {(isCelebrating || isCheer || squishing) && (
                <svg
                    viewBox="0 0 140 140"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible"
                >
                    <path
                        d="M16 24L19 15L22 24L31 27L22 30L19 39L16 30L7 27L16 24Z"
                        fill="#F59E0B"
                        className="cc-sparkle"
                    />
                    <path
                        d="M118 16L120.5 9L123 16L130 18.5L123 21L120.5 28L118 21L111 18.5L118 16Z"
                        fill="#7C3AED"
                        className="cc-sparkle"
                        style={{ animationDelay: '220ms' }}
                    />
                    <circle cx="124" cy="54" r="4" fill="#10B981" className="cc-sparkle" style={{ animationDelay: '380ms' }} />
                    <circle cx="14" cy="68" r="3" fill="#2563EB" className="cc-sparkle" style={{ animationDelay: '520ms' }} />
                </svg>
            )}

            {/* Exact Official ChillCode Mascot PNG — unaltered artwork */}
            <img
                src="/images/chillcode-mascot.png"
                alt={alt}
                width={width}
                height={height}
                decoding="async"
                style={{ width: sizePx, height: 'auto' }}
                className={cn('relative z-10 shrink-0 object-contain drop-shadow-[0_6px_12px_rgba(124,58,237,0.14)]', motionClass)}
            />
        </span>
    );

    if (!interactive) {
        return mascotArtwork;
    }

    return (
        <div className={cn('relative inline-flex shrink-0 flex-col items-center', className)}>
            {bubbleText && (
                <div
                    role="status"
                    aria-live="polite"
                    className="cc-pop-in border-brand-light text-ink pointer-events-none absolute -top-12 left-1/2 z-30 -translate-x-1/2 rounded-2xl border-2 bg-white px-3.5 py-1.5 text-xs font-black whitespace-nowrap shadow-[0_6px_0_rgba(124,58,237,0.12),0_10px_24px_rgba(17,26,58,0.12)]"
                >
                    {bubbleText}
                    <span
                        className="border-brand-light absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 bg-white"
                        aria-hidden="true"
                    />
                </div>
            )}
            <button
                type="button"
                onClick={handleInteract}
                aria-label="Sapa maskot ChillCode"
                className="focus-visible:outline-focus group relative inline-flex cursor-pointer items-center justify-center rounded-2xl p-0.5 transition-transform duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-2"
            >
                {mascotArtwork}
            </button>
        </div>
    );
}
