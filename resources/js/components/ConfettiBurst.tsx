import { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
    active: boolean;
    durationMs?: number;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    rotation: number;
    vr: number;
    shape: 'rect' | 'circle';
    opacity: number;
}

const COLORS = ['#6355D8', '#D99B16', '#187A56', '#256D85', '#D96B27', '#A59BF0'];

export function ConfettiBurst({ active, durationMs = 2600 }: ConfettiBurstProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!active) {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.scale(dpr, dpr);

        const particles: Particle[] = [];
        const origins = [
            { x: width * 0.32, y: height * 0.22 },
            { x: width * 0.68, y: height * 0.22 },
        ];

        for (let i = 0; i < 64; i += 1) {
            const origin = origins[i % origins.length];
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
            const speed = 3.5 + Math.random() * 6.5;

            particles.push({
                x: origin.x + (Math.random() - 0.5) * 24,
                y: origin.y + (Math.random() - 0.5) * 16,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                size: 5 + Math.random() * 5,
                color: COLORS[i % COLORS.length],
                rotation: Math.random() * Math.PI * 2,
                vr: (Math.random() - 0.5) * 0.24,
                shape: i % 3 === 0 ? 'circle' : 'rect',
                opacity: 1,
            });
        }

        const startTime = performance.now();
        let rafId = 0;

        function frame(now: number) {
            if (!ctx) return;
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);

            ctx.clearRect(0, 0, width, height);

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.16; // gentle gravity
                p.vx *= 0.99;
                p.rotation += p.vr;
                p.opacity = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

                if (p.opacity <= 0.01) continue;

                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;

                if (p.shape === 'circle') {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
                }

                ctx.restore();
            }

            if (progress < 1) {
                rafId = requestAnimationFrame(frame);
            } else {
                ctx.clearRect(0, 0, width, height);
            }
        }

        rafId = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(rafId);
            ctx.clearRect(0, 0, width, height);
        };
    }, [active, durationMs]);

    if (!active) {
        return null;
    }

    return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
