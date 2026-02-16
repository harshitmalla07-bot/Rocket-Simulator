
import React, { useRef, useEffect } from 'react';
import { TrajectoryPoint } from '../types';

interface TrajectoryChartProps {
    trajectory: TrajectoryPoint[];
    stagingEvents: { time: number; altitude: number; stage: number }[];
    maxQTime: number;
    playbackIdx: number;
}

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';

const TrajectoryChart: React.FC<TrajectoryChartProps> = ({ trajectory, stagingEvents, maxQTime, playbackIdx }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || trajectory.length < 2) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const W = rect.width, H = rect.height;
        const pad = { t: 30, r: 60, b: 35, l: 60 };
        const plotW = W - pad.l - pad.r;
        const plotH = H - pad.t - pad.b;

        const visible = trajectory.slice(0, playbackIdx + 1);
        const maxT = trajectory[trajectory.length - 1].t;

        // Safe max calculations using for-loops
        let maxAlt = 0, maxVel = 0;
        for (const p of trajectory) {
            if (isFinite(p.alt) && p.alt > maxAlt) maxAlt = p.alt;
            if (isFinite(p.vel) && p.vel > maxVel) maxVel = p.vel;
        }
        maxAlt *= 1.1;
        maxVel *= 1.1;
        if (maxAlt === 0) maxAlt = 1;
        if (maxVel === 0) maxVel = 1;

        const tx = (t: number) => pad.l + (t / maxT) * plotW;
        const altY = (a: number) => pad.t + plotH - (a / maxAlt) * plotH;
        const velY = (v: number) => pad.t + plotH - (v / maxVel) * plotH;

        ctx.clearRect(0, 0, W, H);

        // Grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = pad.t + (plotH / 5) * i;
            ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        }
        for (let i = 0; i <= 6; i++) {
            const x = pad.l + (plotW / 6) * i;
            ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH); ctx.stroke();
        }

        // Time axis labels
        ctx.font = `10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        for (let i = 0; i <= 6; i++) {
            ctx.fillText(`${Math.round((maxT / 6) * i)}s`, tx((maxT / 6) * i), pad.t + plotH + 18);
        }

        // Altitude axis labels (left)
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        for (let i = 0; i <= 5; i++) {
            ctx.fillText(`${Math.round((maxAlt / 5) * (5 - i) / 1000)}`, pad.l - 8, pad.t + (plotH / 5) * i + 3);
        }

        // Velocity axis labels (right)
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        for (let i = 0; i <= 5; i++) {
            ctx.fillText(`${Math.round((maxVel / 5) * (5 - i))}`, W - pad.r + 8, pad.t + (plotH / 5) * i + 3);
        }

        // Axis titles
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = `9px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.translate(14, pad.t + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Altitude (km)', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.font = `9px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.translate(W - 10, pad.t + plotH / 2);
        ctx.rotate(Math.PI / 2);
        ctx.fillText('Velocity (m/s)', 0, 0);
        ctx.restore();

        // Altitude area fill + line
        if (visible.length > 1) {
            ctx.beginPath();
            ctx.moveTo(tx(visible[0].t), altY(0));
            for (const p of visible) ctx.lineTo(tx(p.t), altY(isFinite(p.alt) ? p.alt : 0));
            ctx.lineTo(tx(visible[visible.length - 1].t), altY(0));
            ctx.closePath();
            const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
            grad.addColorStop(0, 'rgba(255,255,255,0.06)');
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.beginPath();
            visible.forEach((p, i) => {
                const y = altY(isFinite(p.alt) ? p.alt : 0);
                i === 0 ? ctx.moveTo(tx(p.t), y) : ctx.lineTo(tx(p.t), y);
            });
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }

        // Velocity curve (dashed)
        if (visible.length > 1) {
            ctx.beginPath();
            visible.forEach((p, i) => {
                const y = velY(isFinite(p.vel) ? p.vel : 0);
                i === 0 ? ctx.moveTo(tx(p.t), y) : ctx.lineTo(tx(p.t), y);
            });
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Staging events
        for (const ev of stagingEvents) {
            if (ev.time > (visible[visible.length - 1]?.t ?? 0)) continue;
            const x = tx(ev.time);
            ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH);
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.font = `9px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.fillText(`Sep S${ev.stage + 1}`, x, pad.t - 6);
        }

        // Max-Q marker
        if (maxQTime > 0 && maxQTime <= (visible[visible.length - 1]?.t ?? 0)) {
            const x = tx(maxQTime);
            ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH);
            ctx.strokeStyle = 'rgba(255,69,58,0.4)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(255,69,58,0.6)';
            ctx.font = `9px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.fillText('Max-Q', x, pad.t - 6);
        }

        // Current position indicator
        if (visible.length > 0) {
            const cp = visible[visible.length - 1];
            const cx = tx(cp.t);
            ctx.beginPath(); ctx.moveTo(cx, pad.t); ctx.lineTo(cx, pad.t + plotH);
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();

            const safeAlt = isFinite(cp.alt) ? cp.alt : 0;
            const safeVel = isFinite(cp.vel) ? cp.vel : 0;

            ctx.beginPath();
            ctx.arc(cx, altY(safeAlt), 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cx, velY(safeVel), 2.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fill();
        }

        // Title
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.font = `10px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.fillText('Trajectory', pad.l, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.textAlign = 'right';
        ctx.fillText(`T+ ${Math.round(visible[visible.length - 1]?.t ?? 0)}s`, W - pad.r, 14);
    }, [trajectory, playbackIdx, stagingEvents, maxQTime]);

    return <canvas ref={canvasRef} className="w-full h-full" style={{ imageRendering: 'auto' }} />;
};

export default React.memo(TrajectoryChart);
