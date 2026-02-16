
import React from 'react';
import { LaunchSimState } from '../types';
import { Target, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';

interface DeltaVBudgetProps {
    simState: LaunchSimState | null;
}

const LEO_DV = 9400;

const DeltaVBudget: React.FC<DeltaVBudgetProps> = ({ simState }) => {
    if (!simState) return null;

    const { deltavPerStage, totalDeltaV, gravityLoss, dragLoss, orbitalVelocity, orbitAchieved } = simState;
    const effectiveDV = totalDeltaV - gravityLoss - dragLoss;
    const stageColors = ['#86868b', '#a1a1a6', '#636366', '#48484a'];

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-white/25" />
                    <span className="text-[11px] font-medium text-white/40">Δv Analysis</span>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium ${orbitAchieved
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-red-500/10 text-red-400'
                    }`}>
                    {orbitAchieved ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {orbitAchieved ? 'Orbit Go' : 'No-Go'}
                </div>
            </div>

            {/* Stacked bar */}
            <div className="flex items-center gap-2 mb-2">
                <div className="flex-1 h-4 bg-white/[0.04] rounded-full overflow-hidden flex">
                    {deltavPerStage.map((dv, i) => (
                        <div key={i}
                            style={{
                                width: `${(dv / (LEO_DV * 1.3)) * 100}%`,
                                backgroundColor: stageColors[i % stageColors.length],
                                opacity: 0.6,
                            }}
                            className="h-full transition-all duration-700 relative group"
                            title={`S${i + 1}: ${Math.round(dv)} m/s`}
                        >
                            {(dv / LEO_DV) > 0.08 && (
                                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-medium text-white/60">
                                    S{i + 1}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
                <span className="text-[10px] text-white/15 whitespace-nowrap">{LEO_DV.toLocaleString()} m/s LEO</span>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-5 gap-2 flex-1">
                {deltavPerStage.map((dv, i) => (
                    <div key={i} className="bg-white/[0.03] rounded-xl p-2.5 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stageColors[i % stageColors.length] }} />
                            <span className="text-[10px] text-white/25">Stage {i + 1}</span>
                        </div>
                        <span className="text-[14px] font-semibold text-white mt-1 tabular-nums">
                            {Math.round(dv).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-white/15">m/s</span>
                    </div>
                ))}

                {/* Losses */}
                <div className="bg-white/[0.03] rounded-xl p-2.5 flex flex-col justify-between">
                    <span className="text-[10px] text-white/25">Losses</span>
                    <div className="mt-1">
                        <div className="flex justify-between">
                            <span className="text-[9px] text-white/20">Gravity</span>
                            <span className="text-[10px] font-mono text-red-400/60">−{isFinite(gravityLoss) ? Math.round(gravityLoss) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[9px] text-white/20">Drag</span>
                            <span className="text-[10px] font-mono text-red-400/60">−{Math.round(dragLoss)}</span>
                        </div>
                    </div>
                    <span className="text-[9px] text-white/15">m/s</span>
                </div>

                {/* Effective */}
                <div className="bg-white/[0.03] rounded-xl p-2.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-white/20" />
                        <span className="text-[10px] text-white/25">Effective</span>
                    </div>
                    <span className={`text-[14px] font-semibold mt-1 tabular-nums ${isFinite(effectiveDV) && effectiveDV >= orbitalVelocity ? 'text-green-400' : 'text-red-400'}`}>
                        {isFinite(effectiveDV) ? Math.round(effectiveDV).toLocaleString() : '—'}
                    </span>
                    <span className="text-[9px] text-white/15">m/s net</span>
                </div>
            </div>
        </div>
    );
};

export default DeltaVBudget;
