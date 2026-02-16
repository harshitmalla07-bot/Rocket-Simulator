import React, { useState, useEffect, useRef } from 'react';
import { PerformanceMetrics, EngineConfig } from '../types';
const SI = ({ label, value }: { label: string; value: string }) => (<div className="flex items-center gap-1.5"><span className="text-white/15">{label}</span><span className="text-white/35 font-medium">{value}</span></div>);

const StatusBar: React.FC<{ metrics: PerformanceMetrics; config: EngineConfig; isSimulating: boolean; viewMode: string }> = ({ metrics, config, isSimulating, viewMode }) => {
    const [fps, setFps] = useState(60), [simTime, setSt] = useState(0), lt = useRef(performance.now()), fc = useRef(0);
    useEffect(() => { let r: number; const t = () => { fc.current++; const n = performance.now(); if (n - lt.current >= 1000) { setFps(fc.current); fc.current = 0; lt.current = n; } r = requestAnimationFrame(t); }; r = requestAnimationFrame(t); return () => cancelAnimationFrame(r); }, []);
    useEffect(() => { if (!isSimulating) return; const i = setInterval(() => setSt(t => t + 1), 1000); return () => clearInterval(i); }, [isSimulating]);
    const fmt = (s: number) => `${Math.floor(s / 3600).toString().padStart(2, '0')}:${Math.floor((s % 3600) / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
    return (<div className="fixed bottom-0 left-0 right-0 h-6 bg-black/90 border-t border-white/[0.06] z-50 flex items-center justify-between px-4 text-[10px] backdrop-blur-sm">
        <div className="flex items-center gap-5"><SI label="Mode" value={viewMode} /><SI label="Control" value={config.controlLogic} /><SI label="Alt" value={`FL${Math.round(config.altitude / 100).toString().padStart(3, '0')}`} /><SI label="Nozzle" value={config.nozzleType} /></div>
        <div className="flex items-center gap-5"><SI label="Health" value={`${(metrics.efficiency * 100).toFixed(0)}%`} /><SI label="Sim" value={fmt(simTime)} /><span className="text-white/15 font-medium">{fps} fps</span><span className="text-white/10">AeroSim Pro v4.2</span></div>
    </div>);
};
export default StatusBar;
