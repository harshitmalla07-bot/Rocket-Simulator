
import React, { useMemo } from 'react';
import { EngineConfig, PerformanceMetrics } from '../types';

interface EngineVisualizerProps {
  config: EngineConfig;
  metrics: PerformanceMetrics;
  isSimulating: boolean;
  viewMode: 'engine' | 'aero';
  mousePos: { x: number; y: number };
}

const EngineVisualizer: React.FC<EngineVisualizerProps> = ({ config, metrics, isSimulating, viewMode, mousePos }) => {
  const spinDuration = useMemo(() => {
    if (!isSimulating) return '0s';
    return `${Math.max(0.08, 2.5 - (config.compressorStages / 6))}s`;
  }, [isSimulating, config.compressorStages]);

  const flowSpeed = useMemo(() => {
    if (!isSimulating) return '0s';
    return `${Math.max(0.2, 1.8 - (metrics.machNumber * 1.2))}s`;
  }, [isSimulating, metrics.machNumber]);

  // Nacelle outer profile (top and bottom)
  const nacelleTopOuter = "M 80,170 C 120,100 200,62 300,55 L 500,50 L 750,55 L 900,70 L 960,100 L 980,130";
  const nacelleBotOuter = "M 80,330 C 120,400 200,438 300,445 L 500,450 L 750,445 L 900,430 L 960,400 L 980,370";

  // Core casing (inner)
  const coreTopInner = "M 250,190 C 280,178 330,172 380,170 L 700,168 L 820,172 L 880,185 L 920,200";
  const coreBotInner = "M 250,310 C 280,322 330,328 380,330 L 700,332 L 820,328 L 880,315 L 920,300";

  // Number of compressor stages clamped
  const compStages = Math.min(config.compressorStages, 22);

  // Generate compressor blades
  const compressorBlades = useMemo(() => {
    const blades = [];
    const startX = 310;
    const endX = 580;
    const span = endX - startX;
    for (let i = 0; i < compStages; i++) {
      const x = startX + (i / compStages) * span;
      // Blade height decreases as air compresses
      const topY = 175 + (i / compStages) * 35;
      const botY = 325 - (i / compStages) * 35;
      const midTop = 245;
      const midBot = 255;
      blades.push({ x, topY, botY, midTop, midBot, stage: i });
    }
    return blades;
  }, [compStages]);

  // Turbine blades
  const turbineBlades = [
    { x: 740, topY: 195, botY: 305, label: 'HPT' },
    { x: 770, topY: 192, botY: 308, label: 'HPT2' },
    { x: 810, topY: 188, botY: 312, label: 'LPT1' },
    { x: 845, topY: 183, botY: 317, label: 'LPT2' },
    { x: 878, topY: 178, botY: 322, label: 'LPT3' },
  ];

  const afterburnerGlow = config.afterburnerActive && isSimulating;

  return (
    <div className="w-full h-full flex items-center justify-center select-none relative overflow-hidden">
      <style>{`
        .spin-fan { animation: engine-spin ${spinDuration} linear infinite; transform-origin: center; }
        .flow-anim { animation: flow-particle ${flowSpeed} linear infinite; }
        .combust-glow { animation: combustion-glow 1.5s ease-in-out infinite; }
        .exhaust-flicker { animation: exhaust-flicker 0.3s ease-in-out infinite; }
        .scene-3d { transition: transform 0.15s ease-out; }
      `}</style>

      <div
        className="scene-3d w-full h-full flex items-center justify-center"
        style={{
          transform: `perspective(1800px) rotateY(${mousePos.x * 8}deg) rotateX(${mousePos.y * -5}deg)`
        }}
      >
        <svg
          viewBox="0 0 1100 500"
          className="w-full h-auto max-w-6xl"
          preserveAspectRatio="xMidYMid meet"
          style={{ filter: 'drop-shadow(0 40px 80px rgba(0,0,0,0.6))' }}
        >
          <defs>
            {/* Nacelle gradient — brushed metal */}
            <linearGradient id="nacelle-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="15%" stopColor="#475569" />
              <stop offset="40%" stopColor="#1e293b" />
              <stop offset="60%" stopColor="#0f172a" />
              <stop offset="85%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>

            {/* Core casing gradient */}
            <linearGradient id="core-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Combustion gradient */}
            <radialGradient id="combust-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="25%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="85%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
            </radialGradient>

            {/* Afterburner flame gradient */}
            <linearGradient id="afterburner-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="30%" stopColor="#f97316" />
              <stop offset="60%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </linearGradient>

            {/* Fan blade gradient */}
            <linearGradient id="blade-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>

            {/* Turbine blade gradient — hot metals */}
            <linearGradient id="turbine-blade-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>

            {/* Bypass duct fill */}
            <linearGradient id="bypass-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.03" />
              <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
            </linearGradient>

            {/* Exhaust plume gradient */}
            <linearGradient id="plume-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>

            {/* Intake highlight */}
            <radialGradient id="intake-highlight" cx="0%" cy="50%" r="80%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>

            {/* Specular filter */}
            <filter id="metalSheen">
              <feGaussianBlur stdDeviation="0.5" in="SourceAlpha" result="blur" />
              <feSpecularLighting surfaceScale="3" specularConstant="1.2" specularExponent="30" lightingColor="#ffffff" in="blur" result="spec">
                <fePointLight x={500 + mousePos.x * 200} y={-200} z="600" />
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="spec" />
              <feComposite in="SourceGraphic" in2="spec" operator="arithmetic" k1="0" k2="1" k3="0.4" k4="0" />
            </filter>

            {/* Soft glow for combustion */}
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ==================== BACKGROUND GRID ==================== */}
          <g opacity="0.04" stroke="#94a3b8" strokeWidth="0.5">
            {[...Array(18)].map((_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 30} x2="1100" y2={i * 30} />
            ))}
            {[...Array(37)].map((_, i) => (
              <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="500" />
            ))}
          </g>

          {/* ==================== BYPASS DUCT AREA ==================== */}
          <path
            d={`M 160,100 C 200,68 280,55 380,52 L 900,65 L 920,100 L 920,200 L 250,190 L 160,170 Z`}
            fill="url(#bypass-grad)"
            opacity={viewMode === 'aero' ? 0.15 : 0.5}
          />
          <path
            d={`M 160,400 C 200,432 280,445 380,448 L 900,435 L 920,400 L 920,300 L 250,310 L 160,330 Z`}
            fill="url(#bypass-grad)"
            opacity={viewMode === 'aero' ? 0.15 : 0.5}
          />

          {/* ==================== NACELLE (OUTER SHELL) ==================== */}
          <g opacity={viewMode === 'aero' ? 0.3 : 1}>
            {/* Top nacelle */}
            <path
              d={nacelleTopOuter}
              fill="none" stroke="url(#nacelle-grad)" strokeWidth="4"
              filter="url(#metalSheen)"
            />
            {/* Bottom nacelle */}
            <path
              d={nacelleBotOuter}
              fill="none" stroke="url(#nacelle-grad)" strokeWidth="4"
              filter="url(#metalSheen)"
            />

            {/* Intake lip — circular ring at front */}
            <ellipse cx="80" cy="250" rx="14" ry="82" fill="none" stroke="#64748b" strokeWidth="5" filter="url(#metalSheen)" />
            <ellipse cx="80" cy="250" rx="8" ry="76" fill="url(#intake-highlight)" stroke="none" />

            {/* Exhaust nozzle ring */}
            <ellipse cx="980" cy="250" rx="6" ry="122" fill="none" stroke="#475569" strokeWidth="3" />
          </g>

          {/* ==================== CORE CASING ==================== */}
          <g opacity={viewMode === 'aero' ? 0.2 : 0.9}>
            <path d={coreTopInner} fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="4 2" />
            <path d={coreBotInner} fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="4 2" />
          </g>

          {/* ==================== CENTRAL SHAFT ==================== */}
          <rect x="100" y="247" width="870" height="6" rx="3" fill="#1e293b" opacity={viewMode === 'aero' ? 0.15 : 0.7} />
          <rect x="100" y="248" width="870" height="2" rx="1" fill="#475569" opacity={viewMode === 'aero' ? 0.1 : 0.5} />

          {/* ==================== FAN SECTION ==================== */}
          <g opacity={viewMode === 'aero' ? 0.25 : 1}>
            {/* Spinner cone */}
            <path d="M 95,250 L 140,230 L 140,270 Z" fill="#334155" filter="url(#metalSheen)" />
            <ellipse cx="140" cy="250" rx="5" ry="22" fill="#1e293b" stroke="#475569" strokeWidth="1" />

            {/* Fan blades — large, curved airfoil shapes */}
            <g className={isSimulating ? 'spin-fan' : ''} style={{ transformOrigin: '150px 250px' }}>
              {[...Array(22)].map((_, i) => {
                const angle = (i / 22) * 360;
                return (
                  <g key={`fan-${i}`} transform={`rotate(${angle} 150 250)`}>
                    {/* Top blade */}
                    <path
                      d="M 148,248 L 145,240 Q 143,200 138,170 Q 136,155 142,155 Q 150,157 152,172 Q 155,200 153,240 L 152,248 Z"
                      fill="url(#blade-grad)"
                      stroke="#64748b"
                      strokeWidth="0.3"
                      opacity="0.92"
                    />
                  </g>
                );
              })}
              {/* Hub ring */}
              <circle cx="150" cy="250" r="18" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              <circle cx="150" cy="250" r="8" fill="#475569" />
              <circle cx="150" cy="250" r="3" fill="#94a3b8" />
            </g>
          </g>

          {/* ==================== COMPRESSOR SECTION ==================== */}
          <g opacity={viewMode === 'aero' ? 0.2 : 1}>
            {/* Section background — darker core interior */}
            <rect x="300" y="192" width="290" height="116" rx="2" fill="#020617" opacity="0.6" />

            {/* LPC / HPC blades */}
            {compressorBlades.map((blade, i) => {
              const isRotor = i % 2 === 0;
              return (
                <g key={`comp-${i}`}>
                  {/* Stator or rotor blade pairs (top and bottom) */}
                  <line
                    x1={blade.x} y1={blade.topY}
                    x2={blade.x + (isRotor ? 2 : -1)} y2={blade.midTop}
                    stroke={isRotor ? '#64748b' : '#475569'}
                    strokeWidth={isRotor ? 1.8 : 1.2}
                    opacity="0.85"
                  />
                  <line
                    x1={blade.x + (isRotor ? 2 : -1)} y1={blade.midBot}
                    x2={blade.x} y2={blade.botY}
                    stroke={isRotor ? '#64748b' : '#475569'}
                    strokeWidth={isRotor ? 1.8 : 1.2}
                    opacity="0.85"
                  />
                  {/* Tiny disk line for rotor stages */}
                  {isRotor && (
                    <line x1={blade.x} y1={blade.midTop} x2={blade.x} y2={blade.midBot}
                      stroke="#1e293b" strokeWidth="3" opacity="0.6"
                    />
                  )}
                </g>
              );
            })}

            {/* Section label */}
            <text x="390" y="215" fill="#38bdf8" fontSize="7" fontFamily="monospace" opacity="0.4" letterSpacing="2">
              COMPRESSOR
            </text>
          </g>

          {/* ==================== COMBUSTION CHAMBER ==================== */}
          <g opacity={viewMode === 'aero' ? 0.2 : 1}>
            {/* Combustion annular chamber outline */}
            <path
              d="M 600,172 L 730,168 L 730,332 L 600,328 Z"
              fill="#0a0000"
              stroke="#7f1d1d"
              strokeWidth="1.5"
              opacity="0.9"
            />

            {/* Fuel injector dots */}
            {[...Array(Math.min(config.injectorCount, 20))].map((_, i) => {
              const y = 178 + (i / Math.min(config.injectorCount, 20)) * 144;
              return (
                <circle key={`inj-${i}`} cx="605" cy={y} r="1.5"
                  fill={isSimulating ? '#f97316' : '#451a03'}
                  opacity={isSimulating ? 0.8 : 0.4}
                />
              );
            })}

            {/* Flame zone — when simulating */}
            {isSimulating && (
              <g className="combust-glow">
                <ellipse cx="665" cy="250" rx="45" ry="55"
                  fill="url(#combust-grad)"
                  opacity="0.7"
                  filter="url(#softGlow)"
                />
              </g>
            )}

            {/* Section label */}
            <text x="640" y="355" fill="#f97316" fontSize="7" fontFamily="monospace" opacity="0.4" letterSpacing="2" textAnchor="middle">
              COMBUSTOR
            </text>

            {/* Inner liner walls */}
            <line x1="610" y1="180" x2="610" y2="320" stroke="#7f1d1d" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.5" />
            <line x1="720" y1="178" x2="720" y2="322" stroke="#7f1d1d" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.5" />
          </g>

          {/* ==================== TURBINE SECTION ==================== */}
          <g opacity={viewMode === 'aero' ? 0.2 : 1}>
            {/* Section background */}
            <rect x="735" y="176" width="170" height="148" rx="2" fill="#0a0400" opacity="0.5" />

            {turbineBlades.map((tb, i) => (
              <g key={`turb-${i}`}>
                {/* Turbine blade top */}
                <line x1={tb.x} y1={tb.topY} x2={tb.x + 1} y2={245}
                  stroke={i < 2 ? '#fbbf24' : '#d97706'}
                  strokeWidth={i < 2 ? 2 : 1.5}
                  opacity="0.85"
                />
                {/* Turbine blade bottom */}
                <line x1={tb.x + 1} y1={255} x2={tb.x} y2={tb.botY}
                  stroke={i < 2 ? '#fbbf24' : '#d97706'}
                  strokeWidth={i < 2 ? 2 : 1.5}
                  opacity="0.85"
                />
                {/* Disk */}
                <line x1={tb.x} y1={245} x2={tb.x} y2={255}
                  stroke="#78350f" strokeWidth="4" opacity="0.7"
                />
              </g>
            ))}

            {/* Heat glow overlay */}
            {isSimulating && (
              <rect x="735" y="195" width="170" height="110" rx="4"
                fill="#f97316" opacity="0.04"
              />
            )}

            {/* Section label */}
            <text x="820" y="345" fill="#fbbf24" fontSize="7" fontFamily="monospace" opacity="0.4" letterSpacing="2" textAnchor="middle">
              TURBINE
            </text>
          </g>

          {/* ==================== EXHAUST / NOZZLE ==================== */}
          <g opacity={viewMode === 'aero' ? 0.3 : 1}>
            {/* Converging nozzle walls */}
            <path d="M 910,185 L 980,130 L 985,130" fill="none" stroke="#475569" strokeWidth="2" />
            <path d="M 910,315 L 980,370 L 985,370" fill="none" stroke="#475569" strokeWidth="2" />

            {/* Diverging section (if C-D nozzle) */}
            {config.nozzleType !== 'Convergent' && (
              <>
                <path d="M 985,130 L 1040,110" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 2" />
                <path d="M 985,370 L 1040,390" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 2" />
              </>
            )}

            {/* Afterburner zone */}
            {afterburnerGlow && (
              <g className="exhaust-flicker">
                <rect x="920" y="185" width="60" height="130" rx="4"
                  fill="#f97316" opacity="0.12"
                />
                {/* Flameholders */}
                {[210, 235, 250, 265, 290].map((y, i) => (
                  <line key={`fh-${i}`} x1="925" y1={y} x2="975" y2={y}
                    stroke="#fbbf24" strokeWidth="1" opacity="0.5" strokeDasharray="2 4"
                  />
                ))}
              </g>
            )}
          </g>

          {/* ==================== EXHAUST PLUME ==================== */}
          {isSimulating && (
            <g>
              {/* Core exhaust */}
              <path
                d={`M 980,200 Q ${1030 + (afterburnerGlow ? 120 : 40)},250 980,300`}
                fill={afterburnerGlow ? 'url(#afterburner-grad)' : 'url(#plume-grad)'}
                opacity={afterburnerGlow ? 0.6 : 0.3}
                style={{ filter: afterburnerGlow ? 'blur(4px)' : 'blur(8px)' }}
              />

              {/* Afterburner shock diamonds */}
              {afterburnerGlow && (
                <g className="exhaust-flicker">
                  {[1010, 1040, 1065].map((x, i) => (
                    <path key={`dia-${i}`}
                      d={`M ${x},${235 + i * 2} L ${x + 12},250 L ${x},${265 - i * 2} L ${x - 12},250 Z`}
                      fill="#fef3c7" opacity={0.5 - i * 0.12}
                    />
                  ))}
                </g>
              )}

              {/* Bypass exhaust (cooler, wider) */}
              <path
                d={`M 980,130 Q 1020,135 1060,140`}
                fill="none" stroke="#38bdf8" strokeWidth="12" opacity="0.04"
                style={{ filter: 'blur(6px)' }}
              />
              <path
                d={`M 980,370 Q 1020,365 1060,360`}
                fill="none" stroke="#38bdf8" strokeWidth="12" opacity="0.04"
                style={{ filter: 'blur(6px)' }}
              />
            </g>
          )}

          {/* ==================== AIRFLOW PARTICLES ==================== */}
          {isSimulating && viewMode === 'engine' && (
            <g>
              {/* Bypass flow particles */}
              {[...Array(12)].map((_, i) => {
                const y = i < 6 ? 110 + i * 12 : 340 + (i - 6) * 12;
                return (
                  <circle key={`bp-${i}`} r="1.5"
                    fill="#38bdf8" opacity="0.25"
                    className="flow-anim"
                    style={{ animationDelay: `${i * 150}ms` }}
                  >
                    <animateMotion
                      dur={flowSpeed}
                      repeatCount="indefinite"
                      begin={`${i * 0.15}s`}
                      path={`M 100,${y} L 950,${y}`}
                    />
                  </circle>
                );
              })}

              {/* Core flow particles */}
              {[...Array(6)].map((_, i) => {
                const y = 225 + i * 10;
                return (
                  <circle key={`cf-${i}`} r="1"
                    fill="#94a3b8" opacity="0.2"
                    className="flow-anim"
                    style={{ animationDelay: `${i * 200}ms` }}
                  >
                    <animateMotion
                      dur={flowSpeed}
                      repeatCount="indefinite"
                      begin={`${i * 0.2}s`}
                      path={`M 160,${y} L 980,${y}`}
                    />
                  </circle>
                );
              })}
            </g>
          )}

          {/* ==================== CFD STREAMLINES (Aero Mode) ==================== */}
          {viewMode === 'aero' && (
            <g>
              {[...Array(20)].map((_, i) => {
                const y = 20 + i * 24;
                const inEngine = y > 100 && y < 400;
                const deflection = inEngine
                  ? (y < 250 ? -(250 - y) * 0.3 : (y - 250) * 0.3)
                  : 0;
                return (
                  <path
                    key={`stream-${i}`}
                    d={`M -50,${y} C 200,${y + deflection * 0.3} 500,${y + deflection} 1150,${y}`}
                    fill="none"
                    stroke={metrics.machNumber > 1.2 ? '#ef4444' : '#0ea5e9'}
                    strokeWidth="1"
                    strokeDasharray="80 200"
                    opacity="0.3"
                    style={{
                      animation: `streamline-flow ${flowSpeed} linear infinite`,
                      animationDelay: `${i * 80}ms`,
                    }}
                  />
                );
              })}
              <style>{`
                @keyframes streamline-flow {
                  from { stroke-dashoffset: 1400; }
                  to { stroke-dashoffset: 0; }
                }
              `}</style>
            </g>
          )}

          {/* ==================== SECTION LABELS & ANNOTATIONS ==================== */}
          <g opacity={viewMode === 'aero' ? 0.15 : 0.35} fontFamily="monospace" fontSize="6.5" fill="#94a3b8" letterSpacing="1.5">
            <text x="120" y="470" textAnchor="middle">FAN</text>
            <text x="430" y="470" textAnchor="middle">LPC / HPC</text>
            <text x="665" y="470" textAnchor="middle">BURNER</text>
            <text x="810" y="470" textAnchor="middle">HPT / LPT</text>
            <text x="950" y="470" textAnchor="middle">NOZZLE</text>
          </g>

          {/* Section divider lines */}
          <g opacity={viewMode === 'aero' ? 0.05 : 0.1} stroke="#94a3b8" strokeWidth="0.5" strokeDasharray="3 5">
            <line x1="230" y1="50" x2="230" y2="460" />
            <line x1="595" y1="50" x2="595" y2="460" />
            <line x1="735" y1="50" x2="735" y2="460" />
            <line x1="910" y1="50" x2="910" y2="460" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export default EngineVisualizer;
