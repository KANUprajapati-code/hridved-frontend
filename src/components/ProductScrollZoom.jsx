import { useEffect, useRef, useState } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const ProductScrollZoom = ({ src, alt, className = '', imgClassName = '' }) => {
    const wrapRef = useRef(null);
    const pinchStart = useRef(null);
    const [scale, setScale] = useState(1);
    const [origin, setOrigin] = useState({ x: 50, y: 50 });

    useEffect(() => {
        setScale(1);
        setOrigin({ x: 50, y: 50 });
    }, [src]);

    useEffect(() => {
        const node = wrapRef.current;
        if (!node) return undefined;

        const updateOrigin = (clientX, clientY) => {
            const rect = node.getBoundingClientRect();
            setOrigin({
                x: clamp(((clientX - rect.left) / rect.width) * 100, 0, 100),
                y: clamp(((clientY - rect.top) / rect.height) * 100, 0, 100),
            });
        };

        const onWheel = (event) => {
            event.preventDefault();
            event.stopPropagation();
            updateOrigin(event.clientX, event.clientY);
            setScale((prev) => clamp(prev + (event.deltaY < 0 ? 0.18 : -0.18), 1, 3));
        };

        const onTouchStart = (event) => {
            if (event.touches.length === 2) {
                const [a, b] = event.touches;
                const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                pinchStart.current = { distance, scale };
                updateOrigin((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
            }
        };

        const onTouchMove = (event) => {
            if (event.touches.length === 2 && pinchStart.current) {
                event.preventDefault();
                const [a, b] = event.touches;
                const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                const nextScale = clamp(pinchStart.current.scale * (distance / pinchStart.current.distance), 1, 3);
                updateOrigin((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
                setScale(nextScale);
            }
        };

        const onTouchEnd = () => {
            pinchStart.current = null;
        };

        node.addEventListener('wheel', onWheel, { passive: false });
        node.addEventListener('touchstart', onTouchStart, { passive: true });
        node.addEventListener('touchmove', onTouchMove, { passive: false });
        node.addEventListener('touchend', onTouchEnd);
        node.addEventListener('touchcancel', onTouchEnd);

        return () => {
            node.removeEventListener('wheel', onWheel);
            node.removeEventListener('touchstart', onTouchStart);
            node.removeEventListener('touchmove', onTouchMove);
            node.removeEventListener('touchend', onTouchEnd);
            node.removeEventListener('touchcancel', onTouchEnd);
        };
    }, [scale]);

    return (
        <div
            ref={wrapRef}
            data-lenis-prevent
            className={`relative overflow-hidden bg-white ${className}`}
            style={{ touchAction: scale > 1 ? 'none' : 'pan-y' }}
        >
            <img
                src={src}
                alt={alt}
                draggable={false}
                className={`w-full h-full object-contain select-none ${imgClassName}`}
                style={{
                    transform: `scale(${scale})`,
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                    transition: 'transform 80ms linear',
                }}
            />
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">
                {scale > 1 ? `${scale.toFixed(1)}x` : 'Scroll to zoom'}
            </span>
        </div>
    );
};

export default ProductScrollZoom;
