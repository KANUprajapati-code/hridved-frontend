import { useEffect, useRef } from 'react';

const DEFAULT_WAVES = [
    { color: 'rgba(212, 175, 55, 0.24)', amplitude: 14, frequency: 0.008, speed: 0.018, phase: 0 },
    { color: 'rgba(5, 56, 7, 0.14)', amplitude: 18, frequency: 0.0055, speed: 0.012, phase: 2.1 },
    { color: '#F5F2EB', amplitude: 11, frequency: 0.007, speed: 0.015, phase: 4.2, fillToBottom: true },
];

/**
 * Interactive Fluid Canvas Wave ("Wave.js" inspired multi-layer sine waves).
 * Reacts gently to scroll velocity and auto-pauses when scrolled out of view.
 */
const AyurvedicWave = ({
    height = 72,
    bgColor = 'transparent',
    waves = DEFAULT_WAVES,
    className = '',
    flip = false,
}) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let rafId = null;
        let isVisible = true;
        let width = canvas.parentElement?.clientWidth || 1200;
        let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        let time = 0;
        let scrollBoost = 0;

        const resize = () => {
            if (!canvas) return;
            width = canvas.parentElement?.clientWidth || 1200;
            dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        let lastScrollY = window.scrollY;
        const onScroll = () => {
            const delta = Math.abs(window.scrollY - lastScrollY);
            lastScrollY = window.scrollY;
            scrollBoost = Math.min(scrollBoost + delta * 0.035, 11);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        const resizeObserver = new ResizeObserver(resize);
        if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

        const draw = () => {
            if (!isVisible) {
                rafId = null;
                return;
            }

            ctx.clearRect(0, 0, width, height);
            scrollBoost *= 0.93;
            time += prefersReducedMotion ? 0 : 1 + scrollBoost * 0.14;

            waves.forEach((wave) => {
                ctx.beginPath();
                const baseY = height * 0.52;
                const dynamicAmp = wave.amplitude + Math.min(scrollBoost * 0.65, 8);

                for (let x = 0; x <= width; x += 8) {
                    const y =
                        baseY +
                        Math.sin(x * wave.frequency + time * wave.speed + wave.phase) * dynamicAmp +
                        Math.cos(x * wave.frequency * 0.5 - time * wave.speed * 0.7) * (dynamicAmp * 0.35);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }

                if (wave.fillToBottom) {
                    ctx.lineTo(width, height);
                    ctx.lineTo(0, height);
                    ctx.closePath();
                    ctx.fillStyle = wave.color;
                    ctx.fill();
                } else {
                    ctx.strokeStyle = wave.color;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
            });

            if (!prefersReducedMotion) {
                rafId = requestAnimationFrame(draw);
            }
        };

        const intersectionObserver = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                isVisible = Boolean(entry?.isIntersecting);
                if (isVisible && rafId === null && !prefersReducedMotion) {
                    rafId = requestAnimationFrame(draw);
                }
            },
            { rootMargin: '120px 0px' }
        );
        intersectionObserver.observe(canvas);

        draw();

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
        };
    }, [height, waves]);

    return (
        <div
            aria-hidden="true"
            className={`w-full overflow-hidden pointer-events-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
            style={{ backgroundColor: bgColor, height: `${height}px` }}
        >
            <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
    );
};

export default AyurvedicWave;
