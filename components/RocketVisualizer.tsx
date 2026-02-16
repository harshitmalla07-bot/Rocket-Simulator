
import React, { useMemo } from 'react';
import { RocketVehicle, TrajectoryPoint, LaunchSimState } from '../types';

interface RocketVisualizerProps {
    vehicle: RocketVehicle;
    simState: LaunchSimState | null;
    currentPoint: TrajectoryPoint | null;
    isRunning: boolean;
}

const RocketVisualizer: React.FC<RocketVisualizerProps> = ({ vehicle, simState, currentPoint, isRunning }) => {
    const totalLength = useMemo(() => vehicle.stages.reduce((a, s) => a + s.length, 0) + 8, [vehicle.stages]);
    const scaleFactor = 420 / totalLength;

    // Current stage being fired
    const activeStage = currentPoint?.activeStage ?? 0;
    const fuelPct = currentPoint?.fuelPct ?? 1;
    const hasThrust = currentPoint ? currentPoint.thrust > 0 : false;

    // Nose cone path based on type
    const noseHeight = 28;
    const bodyW = vehicle.bodyDiameter * scaleFactor * 1.8;
    const halfW = bodyW / 2;

    const nosePath = useMemo(() => {
        switch (vehicle.noseCone) {
            case 'Ogive':
                return `M0,${noseHeight} Q${halfW * 0.2},${noseHeight * 0.1} ${halfW},0 Q${halfW + halfW * 0.8},${noseHeight * 0.1} ${bodyW},${noseHeight}`;
            case 'Von Kármán':
                return `M0,${noseHeight} C${halfW * 0.1},${noseHeight * 0.3} ${halfW * 0.6},0 ${halfW},0 C${halfW * 1.4},0 ${bodyW - halfW * 0.1},${noseHeight * 0.3} ${bodyW},${noseHeight}`;
            case 'Conical':
                return `M0,${noseHeight} L${halfW},0 L${bodyW},${noseHeight}`;
            case 'Blunted-Cone':
                return `M0,${noseHeight} L${halfW * 0.3},${noseHeight * 0.15} Q${halfW},0 ${halfW + halfW * 0.7},${noseHeight * 0.15} L${bodyW},${noseHeight}`;
            case 'Bi-Conic':
                return `M0,${noseHeight} L${halfW * 0.4},${noseHeight * 0.5} L${halfW},0 L${halfW + halfW * 0.6},${noseHeight * 0.5} L${bodyW},${noseHeight}`;
            default:
                return `M0,${noseHeight} L${halfW},0 L${bodyW},${noseHeight}`;
        }
    }, [vehicle.noseCone, bodyW, halfW, noseHeight]);

    // Stage colors
    const stageColors = ['#1e293b', '#1a2332', '#162030', '#111827'];
    const stageAccents = ['#38bdf8', '#22d3ee', '#a78bfa', '#f472b6'];

    // Vertical layout — nosecone at top, exhaust at bottom
    let yOffset = noseHeight;

    return (
        <div className="w-full h-full flex items-center justify-center relative overflow-hidden select-none">
            {/* Background altitude indicator */}
            {currentPoint && (
                <div className="absolute top-8 right-8 text-right pointer-events-none">
                    <div className="text-[7px] text-slate-600 uppercase tracking-[0.3em] mb-1">Altitude</div>
                    <div className="text-4xl font-mono font-bold text-white tabular-nums">
                        {(currentPoint.alt / 1000).toFixed(1)}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">km ASL</div>

                    <div className="mt-4 text-[7px] text-slate-600 uppercase tracking-[0.3em] mb-1">Velocity</div>
                    <div className="text-2xl font-mono font-bold text-cyan-400 tabular-nums">
                        {Math.round(currentPoint.vel).toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">m/s</div>

                    <div className="mt-4 text-[7px] text-slate-600 uppercase tracking-[0.3em] mb-1">G-Force</div>
                    <div className="text-xl font-mono font-bold text-orange-400 tabular-nums">
                        {currentPoint.gForce.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">G</div>
                </div>
            )}

            {/* Rocket SVG */}
            <svg
                width={bodyW + 40}
                height={500}
                viewBox={`-20 -5 ${bodyW + 40} 510`}
                className="drop-shadow-[0_0_40px_rgba(14,165,233,0.1)]"
            >
                {/* Nose Cone */}
                <path d={nosePath} fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                <path d={nosePath} fill="url(#noseGrad)" opacity="0.4" />

                {/* Payload section */}
                <rect x={bodyW * 0.15} y={noseHeight - 3} width={bodyW * 0.7} height={6} rx="1" fill="#334155" opacity="0.3" />

                {/* Stages */}
                {vehicle.stages.map((stage, i) => {
                    const stageH = stage.length * scaleFactor;
                    const stageW = stage.diameter * scaleFactor * 1.8;
                    const stageX = (bodyW - stageW) / 2;
                    const stageY = yOffset;
                    yOffset += stageH + 3;

                    const isActive = i === activeStage;
                    const isSpent = i < activeStage;
                    const stageFuel = isActive ? fuelPct : (isSpent ? 0 : 1);

                    // Separation line if not last
                    const sepY = stageY + stageH;

                    return (
                        <g key={i}>
                            {/* Stage body */}
                            <rect x={stageX} y={stageY} width={stageW} height={stageH} rx={3}
                                fill={isSpent ? '#0a0a0a' : stageColors[i % stageColors.length]}
                                stroke={isActive ? stageAccents[i % stageAccents.length] : '#334155'}
                                strokeWidth={isActive ? 1.5 : 0.8}
                                opacity={isSpent ? 0.3 : 1}
                            />

                            {/* Fuel level fill */}
                            {!isSpent && (
                                <rect
                                    x={stageX + 2} y={stageY + stageH * (1 - stageFuel)}
                                    width={stageW - 4} height={stageH * stageFuel}
                                    rx={2}
                                    fill={stageAccents[i % stageAccents.length]}
                                    opacity="0.08"
                                >
                                    {isRunning && isActive && (
                                        <animate attributeName="opacity" values="0.06;0.12;0.06" dur="2s" repeatCount="indefinite" />
                                    )}
                                </rect>
                            )}

                            {/* Engine bells at bottom of stage */}
                            {(() => {
                                const bellCount = Math.min(stage.engineCount, 9); // Show max 9 bells
                                const bellW = Math.min(stageW / (bellCount + 1) * 0.6, 8);
                                const bellH = 8;
                                const bells = [];
                                for (let b = 0; b < bellCount; b++) {
                                    const bx = stageX + ((b + 1) / (bellCount + 1)) * stageW;
                                    bells.push(
                                        <g key={b}>
                                            {/* Nozzle bell */}
                                            <path
                                                d={`M${bx - bellW / 3},${sepY} L${bx - bellW / 2},${sepY + bellH} L${bx + bellW / 2},${sepY + bellH} L${bx + bellW / 3},${sepY}`}
                                                fill="#1e293b"
                                                stroke="#475569"
                                                strokeWidth="0.5"
                                            />
                                            {/* Exhaust flame */}
                                            {isActive && hasThrust && !isSpent && (
                                                <g>
                                                    <ellipse cx={bx} cy={sepY + bellH + 15} rx={bellW * 0.4} ry={14}
                                                        fill="#38bdf8" opacity="0.5"
                                                    >
                                                        <animate attributeName="ry" values="12;18;12" dur="0.15s" repeatCount="indefinite" />
                                                        <animate attributeName="opacity" values="0.4;0.7;0.4" dur="0.1s" repeatCount="indefinite" />
                                                    </ellipse>
                                                    <ellipse cx={bx} cy={sepY + bellH + 10} rx={bellW * 0.25} ry={8}
                                                        fill="#ffffff" opacity="0.8"
                                                    >
                                                        <animate attributeName="ry" values="6;10;6" dur="0.12s" repeatCount="indefinite" />
                                                    </ellipse>
                                                </g>
                                            )}
                                        </g>
                                    );
                                }
                                return bells;
                            })()}

                            {/* Label */}
                            <text x={stageX + stageW + 8} y={stageY + stageH / 2} fill="#64748b" fontSize="7" fontFamily="monospace" dominantBaseline="middle">
                                {stage.name}
                            </text>

                            {/* Fuel % */}
                            {!isSpent && (
                                <text x={stageX + stageW + 8} y={stageY + stageH / 2 + 10} fill={stageAccents[i % stageAccents.length]} fontSize="8" fontFamily="monospace" fontWeight="bold" dominantBaseline="middle">
                                    {Math.round(stageFuel * 100)}%
                                </text>
                            )}

                            {/* Sep line between stages */}
                            {i < vehicle.stages.length - 1 && (
                                <line x1={stageX} y1={sepY + 1} x2={stageX + stageW} y2={sepY + 1}
                                    stroke="#f97316" strokeWidth="0.5" strokeDasharray="4,3" opacity="0.4" />
                            )}

                            {/* Grid fins */}
                            {stage.hasGrid && (
                                <>
                                    <rect x={stageX - 10} y={stageY + 6} width={8} height={14} rx={1} fill="none" stroke="#475569" strokeWidth="0.8" />
                                    <rect x={stageX + stageW + 2} y={stageY + 6} width={8} height={14} rx={1} fill="none" stroke="#475569" strokeWidth="0.8" />
                                </>
                            )}

                            {/* Landing legs */}
                            {stage.hasLegs && (
                                <>
                                    <line x1={stageX - 2} y1={sepY - 8} x2={stageX - 12} y2={sepY + 10} stroke="#475569" strokeWidth="1" />
                                    <line x1={stageX + stageW + 2} y1={sepY - 8} x2={stageX + stageW + 12} y2={sepY + 10} stroke="#475569" strokeWidth="1" />
                                </>
                            )}
                        </g>
                    );
                })}

                {/* Defs */}
                <defs>
                    <linearGradient id="noseGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
                        <stop offset="50%" stopColor="#38bdf8" stopOpacity="0" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
                    </linearGradient>
                </defs>
            </svg>

            {/* Phase indicator */}
            {currentPoint && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                    <div className={`px-5 py-2 rounded-full text-[9px] font-bold uppercase tracking-[0.3em] border ${currentPoint.phase === 'orbit' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                            currentPoint.phase === 'max-q' ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' :
                                currentPoint.phase === 'staging' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                                    currentPoint.phase === 'meco' ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' :
                                        currentPoint.phase === 'failed' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                                            'bg-sky-500/10 border-sky-500/30 text-sky-400'
                        }`}>
                        {currentPoint.phase === 'max-q' ? 'MAX-Q' : currentPoint.phase.toUpperCase()}
                    </div>
                </div>
            )}

            {/* Vehicle name watermark */}
            <div className="absolute bottom-8 left-8 pointer-events-none">
                <div className="text-[8px] text-slate-700 uppercase tracking-[0.4em] font-bold">{vehicle.name}</div>
                <div className="text-[7px] text-slate-800 font-mono">{vehicle.stages.length}-STAGE · {vehicle.noseCone.toUpperCase()} FAIRING</div>
            </div>
        </div>
    );
};

export default React.memo(RocketVisualizer);
