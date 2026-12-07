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

    const sizeStyle = typeof size === 'number' ? { width: `${size}px`, height: `${size}px` } : { width: size, height: size };
    const isSmilingEyes = expression === 'happy' || expression === 'cheer' || expression === 'celebrate' || squishing;
    const isCelebrating = expression === 'celebrate';
    const isCheer = expression === 'cheer';
    const isEncourage = expression === 'encourage';
    const isThink = expression === 'think';

    const bodyMotionClass = squishing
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

    const svgElement = (
        <svg
            viewBox="0 0 160 164"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={sizeStyle}
            className={cn('shrink-0 overflow-visible select-none', !interactive && className)}
            role={alt ? 'img' : undefined}
            aria-label={alt || undefined}
            aria-hidden={alt === '' ? true : undefined}
        >
            {/* Soft ground shadow synced with float */}
            <ellipse
                cx="80"
                cy="152"
                rx="38"
                ry="6"
                fill="#111A3A"
                fillOpacity="0.1"
                className={animated && !isCelebrating ? 'cc-mascot-shadow' : undefined}
            />

            {/* Celebration / cheer sparkles */}
            {(isCelebrating || isCheer || squishing) && (
                <g aria-hidden="true">
                    <path
                        d="M22 26L25 18L28 26L36 29L28 32L25 40L22 32L14 29L22 26Z"
                        fill="#F59E0B"
                        className="cc-sparkle"
                    />
                    <path
                        d="M135 20L137.5 13L140 20L147 22.5L140 25L137.5 32L135 25L128 22.5L135 20Z"
                        fill="#7C3AED"
                        className="cc-sparkle"
                        style={{ animationDelay: '220ms' }}
                    />
                    <circle
                        cx="142"
                        cy="56"
                        r="4"
                        fill="#10B981"
                        className="cc-sparkle"
                        style={{ animationDelay: '420ms' }}
                    />
                </g>
            )}

            <g className={bodyMotionClass} style={{ transformOrigin: '80px 92px' }}>
                {/* Left & Right Cat Ears (outer violet hood) */}
                <path
                    d="M37 70C34 45 40 24 51 20C60 17 72 28 78 36H82C88 28 100 17 109 20C120 24 126 45 123 70Z"
                    fill="#7C3AED"
                />
                {/* Inner white ear cutouts */}
                <path d="M46 58C45 45 48 34 53 32C58 30 65 37 69 44L46 58Z" fill="#FFFFFF" />
                <path d="M114 58C115 45 112 34 107 32C102 30 95 37 91 44L114 58Z" fill="#FFFFFF" />

                {/* Main Rounded Head Silhouette */}
                <ellipse cx="80" cy="88" rx="48" ry="50" fill="#7C3AED" />
                {/* Subtle lower shading for depth */}
                <path
                    d="M36 96C42 122 60 138 80 138C100 138 118 122 124 96C116 112 99 124 80 124C61 124 44 112 36 96Z"
                    fill="#6D28D9"
                />

                {/* Left Headphone Cup */}
                <g>
                    <rect x="20" y="68" width="20" height="38" rx="10" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="3.5" />
                    <path d="M27 79C25.5 84 25.5 90 27 95" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Right Headphone Cup */}
                <g>
                    <rect x="120" y="68" width="20" height="38" rx="10" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="3.5" />
                    <path d="M133 79C134.5 84 134.5 90 133 95" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* White Face Cutout */}
                <path
                    d="M44 74C44 58 59 50 80 50C101 50 116 58 116 74V89C116 101 106 109 94 108C87 107 84 105 80 105C76 105 73 107 66 108C54 109 44 101 44 89V74Z"
                    fill="#FFFFFF"
                />

                {/* Cute Hair Bangs */}
                <path
                    d="M57 52C62 59 64 66 64 70C69 66 72 62 74 58C75 64 78 69 81 72C85 66 89 60 93 52C88 49 71 48 57 52Z"
                    fill="#7C3AED"
                />

                {/* Rosy Blush Cheeks */}
                <circle cx="54" cy="94" r="6" fill="#FBCFE8" />
                <circle cx="106" cy="94" r="6" fill="#FBCFE8" />

                {/* Eyes */}
                {isSmilingEyes ? (
                    <g stroke="#111A3A" strokeWidth="4.2" strokeLinecap="round">
                        <path d="M58 84C60.5 77 67.5 77 70 84" />
                        <path d="M90 84C92.5 77 99.5 77 102 84" />
                    </g>
                ) : isThink ? (
                    <g>
                        <g className={animated ? 'cc-mascot-eye' : undefined}>
                            <circle cx="64" cy="82" r="7.5" fill="#111A3A" />
                            <circle cx="66.5" cy="79" r="2.5" fill="#FFFFFF" />
                        </g>
                        <g className={animated ? 'cc-mascot-eye' : undefined}>
                            <circle cx="96" cy="80.5" r="7.5" fill="#111A3A" />
                            <circle cx="98.5" cy="77.5" r="2.5" fill="#FFFFFF" />
                        </g>
                    </g>
                ) : (
                    <g>
                        <g className={animated ? 'cc-mascot-eye' : undefined}>
                            <circle cx="64" cy="82" r="7.8" fill="#111A3A" />
                            <circle cx="66.8" cy="79.2" r="2.6" fill="#FFFFFF" />
                        </g>
                        <g className={animated ? 'cc-mascot-eye' : undefined}>
                            <circle cx="96" cy="82" r="7.8" fill="#111A3A" />
                            <circle cx="98.8" cy="79.2" r="2.6" fill="#FFFFFF" />
                        </g>
                    </g>
                )}

                {/* Signature </> Code Emblem on Collar/Chin */}
                <g
                    stroke="#FFFFFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={animated ? 'cc-mascot-code' : undefined}
                >
                    <path d="M64 117L57 123L64 129" />
                    <path d="M83 114L77 132" />
                    <path d="M96 117L103 123L96 129" />
                </g>
            </g>
        </svg>
    );

    if (!interactive) {
        return svgElement;
    }

    return (
        <div className={cn('relative inline-flex shrink-0 flex-col items-center', className)}>
            {bubbleText && (
                <div
                    role="status"
                    aria-live="polite"
                    className="cc-pop-in border-brand-light/80 text-ink pointer-events-none absolute -top-11 left-1/2 z-20 -translate-x-1/2 rounded-xl border bg-white px-3 py-1.5 text-xs font-extrabold whitespace-nowrap shadow-[0_6px_18px_rgba(17,26,58,0.12)]"
                >
                    {bubbleText}
                    <span
                        className="border-brand-light/80 absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b bg-white"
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
                {svgElement}
            </button>
        </div>
    );
}
