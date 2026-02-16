
import React, { useMemo } from 'react';
import { LaunchSimState, RocketVehicle, TrajectoryPoint } from '../types';
import { CheckCircle2, AlertTriangle, XCircle, Clock, ArrowUp, Gauge, Flame, Zap, BarChart3, Target, TrendingDown, Fuel } from 'lucide-react';

interface MissionSummaryProps {
    simState: LaunchSimState;
    vehicle: RocketVehicle;
    onDismiss: () => void;
}

interface Anomaly {
    severity: 'warning' | 'critical';
    time: number;
    title: string;
    detail: string;
}

function detectAnomalies(sim: LaunchSimState, vehicle: RocketVehicle): Anomaly[] {
    const anomalies: Anomaly[] = [];
    const t = sim.trajectory;

    // Max-Q anomaly
    if (sim.maxQ > 40000) {
        anomalies.push({
            severity: sim.maxQ > 50000 ? 'critical' : 'warning',
            time: sim.maxQTime,
            title: 'Excessive Max-Q',
            detail: `Peak ${(sim.maxQ / 1000).toFixed(1)} kPa exceeds structural envelope.`,
        });
    }

    // G-load anomaly
    let maxG = 0;
    let maxGTime = 0;
    for (const p of t) {
        if (p.gForce > maxG) { maxG = p.gForce; maxGTime = p.t; }
    }
    if (maxG > 6) {
        anomalies.push({ severity: 'critical', time: maxGTime, title: 'Extreme G-Load', detail: `Peak ${maxG.toFixed(1)}G exceeds 6G limit.` });
    } else if (maxG > 4) {
        anomalies.push({ severity: 'warning', time: maxGTime, title: 'High G-Load', detail: `Peak ${maxG.toFixed(1)}G above comfort threshold.` });
    }

    // Orbit check
    if (!sim.orbitAchieved) {
        const lp = t[t.length - 1];
        const eff = sim.totalDeltaV - sim.gravityLoss - sim.dragLoss;
        anomalies.push({
            severity: 'critical',
            time: lp?.t ?? 0,
            title: 'Orbit Not Achieved',
            detail: `Effective ${isFinite(eff) ? Math.round(eff).toLocaleString() : '—'} m/s vs ${Math.round(sim.orbitalVelocity).toLocaleString()} m/s required.`,
        });
    }

    // Low TWR
    if (t[0] && t[0].gForce < 1.1) {
        anomalies.push({ severity: 'warning', time: 0, title: 'Low Liftoff TWR', detail: `TWR ${t[0].gForce.toFixed(2)} barely above 1.0.` });
    }

    // High gravity losses
    if (sim.gravityLoss > sim.totalDeltaV * 0.2) {
        anomalies.push({
            severity: 'warning', time: 0, title: 'High Gravity Losses',
            detail: `${Math.round(sim.gravityLoss).toLocaleString()} m/s (${((sim.gravityLoss / sim.totalDeltaV) * 100).toFixed(0)}% of Δv).`,
        });
    }

    return anomalies;
}

function safeMax(arr: TrajectoryPoint[], key: keyof TrajectoryPoint): number {
    let m = -Infinity;
    for (const p of arr) {
        const v = p[key] as number;
        if (isFinite(v) && v > m) m = v;
    }
    return isFinite(m) ? m : 0;
}

const MissionSummary: React.FC<MissionSummaryProps> = ({ simState, vehicle, onDismiss }) => {
    const anomalies = useMemo(() => detectAnomalies(simState, vehicle), [simState, vehicle]);
    const t = simState.trajectory;
    const lp = t[t.length - 1];
    const maxG = safeMax(t, 'gForce');
    const maxVel = safeMax(t, 'vel');
    const maxAlt = safeMax(t, 'alt');
    const effectiveDV = simState.totalDeltaV - simState.gravityLoss - simState.dragLoss;
    const safeEff = isFinite(effectiveDV) ? Math.round(effectiveDV).toLocaleString() : '—';

    const stats = [
        { icon: Clock, label: 'Burn Time', value: `${Math.round(lp?.t ?? 0)}s` },
        { icon: ArrowUp, label: 'Max Altitude', value: `${(maxAlt / 1000).toFixed(0)} km` },
        { icon: Gauge, label: 'Max Velocity', value: `${Math.round(maxVel).toLocaleString()} m/s` },
        { icon: Flame, label: 'Max G', value: `${maxG.toFixed(1)} G` },
        { icon: Target, label: 'Total Δv', value: `${Math.round(simState.totalDeltaV).toLocaleString()} m/s` },
        { icon: TrendingDown, label: 'Gravity Loss', value: `${isFinite(simState.gravityLoss) ? Math.round(simState.gravityLoss).toLocaleString() : '—'} m/s` },
        { icon: Zap, label: 'Drag Loss', value: `${Math.round(simState.dragLoss).toLocaleString()} m/s` },
        { icon: BarChart3, label: 'Effective Δv', value: `${safeEff} m/s` },
    ];

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center" onClick={onDismiss}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
            <div
                className="relative bg-[#1c1c1e] rounded-2xl w-[600px] max-h-[80vh] overflow-y-auto shadow-2xl mission-summary-appear border border-white/[0.06]"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-white/[0.06] text-center">
                    <div className="flex items-center justify-center gap-2.5 mb-2">
                        {simState.orbitAchieved
                            ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                            : <XCircle className="w-5 h-5 text-red-400" />}
                        <span className={`text-lg font-semibold ${simState.orbitAchieved ? 'text-green-400' : 'text-red-400'}`}>
                            Mission {simState.orbitAchieved ? 'Success' : 'Failed'}
                        </span>
                    </div>
                    <span className="text-[12px] text-white/30">{vehicle.name} · {vehicle.operator}</span>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-4 gap-px mx-5 mt-4 rounded-xl overflow-hidden">
                    {stats.map(({ icon: Icon, label, value }) => (
                        <div key={label} className="p-3 bg-white/[0.03] text-center">
                            <Icon className="w-3.5 h-3.5 mx-auto mb-1 text-white/20" />
                            <span className="text-[10px] text-white/25 block">{label}</span>
                            <span className="text-[12px] font-mono font-medium text-white">{value}</span>
                        </div>
                    ))}
                </div>

                {/* Stage Performance */}
                <div className="mx-5 mt-4">
                    <span className="text-[11px] font-medium text-white/40 mb-2 block">Stage Performance</span>
                    <div className="space-y-1.5">
                        {simState.deltavPerStage.map((dv, i) => {
                            const pct = simState.totalDeltaV > 0 ? (dv / simState.totalDeltaV) * 100 : 0;
                            return (
                                <div key={i} className="flex items-center gap-3">
                                    <span className="text-[10px] font-medium text-white/30 w-6">S{i + 1}</span>
                                    <div className="flex-1 h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#86868b', opacity: 0.6 }} />
                                    </div>
                                    <span className="text-[11px] font-mono text-white/50 w-20 text-right">{Math.round(dv).toLocaleString()} m/s</span>
                                    <span className="text-[10px] text-white/20 w-10 text-right">{pct.toFixed(0)}%</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Anomalies */}
                {anomalies.length > 0 && (
                    <div className="mx-5 mt-4">
                        <span className="text-[11px] font-medium text-white/40 mb-2 flex items-center gap-1.5">
                            <AlertTriangle className="w-3 h-3 text-orange-400" />
                            Anomalies ({anomalies.length})
                        </span>
                        <div className="space-y-1.5">
                            {anomalies.map((a, i) => (
                                <div key={i} className={`p-3 rounded-xl ${a.severity === 'critical' ? 'bg-red-500/5' : 'bg-orange-500/5'}`}>
                                    <div className="flex items-center gap-2 mb-1">
                                        {a.severity === 'critical'
                                            ? <XCircle className="w-3 h-3 text-red-400 flex-shrink-0" />
                                            : <AlertTriangle className="w-3 h-3 text-orange-400 flex-shrink-0" />}
                                        <span className={`text-[11px] font-medium ${a.severity === 'critical' ? 'text-red-400' : 'text-orange-400'}`}>
                                            {a.title}
                                        </span>
                                        {a.time > 0 && <span className="text-[10px] font-mono text-white/20 ml-auto">T+{Math.round(a.time)}s</span>}
                                    </div>
                                    <p className="text-[10px] text-white/25 leading-relaxed">{a.detail}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {anomalies.length === 0 && (
                    <div className="mx-5 mt-4 p-3 rounded-xl bg-green-500/5 flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-[11px] font-medium text-green-400">All Systems Nominal</span>
                    </div>
                )}

                {/* Footer */}
                <div className="p-4 mt-4 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-[11px] text-white/15">{vehicle.name}</span>
                    <button
                        onClick={onDismiss}
                        className="px-4 py-1.5 rounded-full bg-white/[0.06] text-[11px] font-medium text-white/50 hover:text-white hover:bg-white/[0.1] transition-all"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MissionSummary;
