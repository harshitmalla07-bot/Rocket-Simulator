
import React from 'react';
import { TrajectoryPoint } from '../types';
import { ArrowUp, Gauge, Flame, Timer, Compass, Activity, Weight, Wind, Fuel, Thermometer } from 'lucide-react';

interface LaunchMetricsProps {
    point: TrajectoryPoint | null;
    maxQ: number;
    elapsedTime: number;
}

const phaseColors: Record<string, string> = {
    'pre-launch': '#48484a',
    'liftoff': '#86868b',
    'max-q': '#ff9f0a',
    'staging': '#ffd60a',
    'coast': '#86868b',
    'meco': '#86868b',
    'orbit': '#30d158',
    'failed': '#ff453a',
};

interface CardProps {
    label: string;
    value: string;
    unit: string;
    icon: React.ElementType;
    alert?: boolean;
    bar?: { pct: number; color: string };
    sub?: string;
}

const Card: React.FC<CardProps> = ({ label, value, unit, icon: Icon, alert, bar, sub }) => (
    <div className={`relative bg-white/[0.03] rounded-xl p-3 flex flex-col gap-1 group hover:bg-white/[0.05] transition-all overflow-hidden ${alert ? 'ring-1 ring-orange-400/20' : ''}`}>
        {alert && <div className="absolute inset-0 bg-orange-500/[0.03] animate-pulse rounded-xl" />}
        <div className="flex items-center gap-1.5 relative z-10">
            <Icon className="w-3 h-3 text-white/20" />
            <span className="text-[9px] text-white/30">{label}</span>
        </div>
        <div className="flex items-baseline gap-1 relative z-10">
            <span className="text-lg font-semibold text-white tracking-tight tabular-nums leading-none">{value}</span>
            <span className="text-[9px] text-white/20">{unit}</span>
        </div>
        {bar && (
            <div className="h-[2px] bg-white/[0.04] rounded-full overflow-hidden mt-0.5">
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(bar.pct, 100)}%`, backgroundColor: bar.color, opacity: 0.6 }} />
            </div>
        )}
        {sub && <span className="text-[9px] text-white/15 relative z-10">{sub}</span>}
    </div>
);

const LaunchMetrics: React.FC<LaunchMetricsProps> = ({ point, maxQ, elapsedTime }) => {
    if (!point) {
        return (
            <div className="grid grid-cols-10 gap-1.5 h-full">
                {[...Array(10)].map((_, i) => (
                    <div key={i} className="bg-white/[0.03] rounded-xl p-3 flex items-center justify-center">
                        <span className="text-[11px] text-white/10">—</span>
                    </div>
                ))}
            </div>
        );
    }

    const isMaxQ = point.phase === 'max-q';
    const minutes = Math.floor(point.t / 60);
    const seconds = Math.round(point.t % 60);
    const missionTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    const fuelPctNum = point.fuelPct * 100;
    const phaseColor = phaseColors[point.phase] || '#48484a';

    return (
        <div className="grid grid-cols-10 gap-1.5 h-full">
            {/* Phase indicator */}
            <div className="bg-white/[0.03] rounded-xl p-3 flex flex-col items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full mb-1" style={{ backgroundColor: phaseColor }} />
                <span className="text-[9px] font-medium" style={{ color: phaseColor }}>
                    {point.phase === 'max-q' ? 'Max-Q' : point.phase.charAt(0).toUpperCase() + point.phase.slice(1)}
                </span>
                <span className="text-[9px] text-white/15 mt-0.5">T+{missionTime}</span>
            </div>

            <Card label="Altitude" value={(point.alt / 1000).toFixed(1)} unit="km" icon={ArrowUp}
                bar={{ pct: Math.min(point.alt / 2000, 100), color: '#86868b' }}
                sub={point.alt > 100_000 ? 'Space' : point.alt > 50_000 ? 'Mesosphere' : 'Atmosphere'} />

            <Card label="Velocity" value={Math.round(point.vel).toLocaleString()} unit="m/s" icon={Gauge}
                bar={{ pct: (point.vel / 7800) * 100, color: '#86868b' }}
                sub={`${((point.vel / 7800) * 100).toFixed(0)}% orbital`} />

            <Card label="Accel" value={point.gForce.toFixed(1)} unit="G" icon={Activity}
                alert={point.gForce > 4}
                bar={{ pct: (point.gForce / 6) * 100, color: point.gForce > 4 ? '#ff453a' : '#86868b' }}
                sub={point.gForce > 4 ? 'High-G' : 'Nominal'} />

            <Card label="Mach" value={point.mach.toFixed(1)} unit="Ma" icon={Wind}
                sub={point.mach > 5 ? 'Hypersonic' : point.mach > 1 ? 'Supersonic' : 'Subsonic'} />

            <Card label="Max-Q" value={(maxQ / 1000).toFixed(1)} unit="kPa" icon={Flame}
                alert={isMaxQ}
                bar={{ pct: (point.dynPressure / maxQ) * 100, color: isMaxQ ? '#ff453a' : '#86868b' }}
                sub={isMaxQ ? 'Peak Stress' : 'Nominal'} />

            <Card label="Fuel" value={fuelPctNum.toFixed(0)} unit="%" icon={Fuel}
                alert={fuelPctNum < 5}
                bar={{ pct: fuelPctNum, color: fuelPctNum < 10 ? '#ff453a' : fuelPctNum < 30 ? '#ff9f0a' : '#30d158' }}
                sub={`Stage ${point.activeStage + 1}`} />

            <Card label="Mass" value={(point.mass / 1000).toFixed(0)} unit="t" icon={Weight} />

            <Card label="Downrange" value={(point.downrange / 1000).toFixed(0)} unit="km" icon={Compass} />

            <Card label="Dyn-P" value={(point.dynPressure / 1000).toFixed(1)} unit="kPa" icon={Thermometer}
                bar={{ pct: (point.dynPressure / (maxQ || 1)) * 100, color: '#86868b' }} />
        </div>
    );
};

export default LaunchMetrics;
