
import React, { useRef, useEffect } from 'react';

interface StarfieldBgProps {
    altitude: number;
    mousePos: { x: number; y: number };
}

interface Star {
    x: number; y: number; z: number; size: number;
    twinkleSpeed: number; twinkleOffset: number;
}

const StarfieldBg: React.FC<StarfieldBgProps> = ({ altitude, mousePos }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animRef = useRef<number>(0);
    const starsRef = useRef<Star[] | null>(null);
    // Store props in refs so the animation loop can read them without re-creating
    const altRef = useRef(altitude);
    const mouseRef = useRef(mousePos);
    altRef.current = altitude;
    mouseRef.current = mousePos;

    // Generate stars once on mount
    if (!starsRef.current) {
        const stars: Star[] = [];
        for (let i = 0; i < 120; i++) {
            stars.push({
                x: Math.random(), y: Math.random(), z: Math.random(),
                size: Math.random() * 1.5 + 0.3,
                twinkleSpeed: Math.random() * 2 + 1,
                twinkleOffset: Math.random() * Math.PI * 2,
            });
        }
        starsRef.current = stars;
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const render = () => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            const alt = altRef.current;
            const mp = mouseRef.current;
            const altN = Math.min(alt / 55000, 1);
            const vis = 0.15 + altN * 0.85;
            const now = Date.now() / 1000;
            const px = mp.x * 8;
            const py = mp.y * 8;

            const stars = starsRef.current!;
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                const twinkle = Math.sin(now * s.twinkleSpeed + s.twinkleOffset) * 0.4 + 0.6;
                const alpha = twinkle * vis * (0.3 + s.z * 0.7);
                if (alpha < 0.03) continue;

                const sx = ((s.x * w + px * s.z) % w + w) % w;
                const sy = ((s.y * h + py * s.z) % h + h) % h;
                const r = s.size * (0.5 + s.z * 0.5);

                ctx.beginPath();
                ctx.arc(sx, sy, r, 0, 6.2832);
                ctx.fillStyle = `rgba(200,220,255,${alpha})`;
                ctx.fill();
            }

            animRef.current = requestAnimationFrame(render);
        };

        animRef.current = requestAnimationFrame(render);

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animRef.current);
        };
    }, []); // Empty deps — runs once; reads values from refs

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ opacity: 0.8 }}
        />
    );
};

export default React.memo(StarfieldBg);
