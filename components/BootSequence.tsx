import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
const BL = [{ t: 'AeroSim Pro v4.2', d: 0 }, { t: 'Initializing core systems...', d: 300 }, { t: 'Turbofan geometry database loaded', d: 700 }, { t: 'Sensor array calibrated', d: 1100 }, { t: 'Thermodynamic model online', d: 1500 }, { t: 'CFD solver initialized', d: 1800 }, { t: 'FADEC interface connected', d: 2100 }, { t: 'Telemetry feeds active', d: 2400 }, { t: 'All systems nominal', d: 2700 }, { t: 'Ready', d: 3100 }];

const BootSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [vl, setVl] = useState(0), [prog, setProg] = useState(0), [ph, setPh] = useState<'booting' | 'logo' | 'done'>('booting');
    useEffect(() => {
        const ts: ReturnType<typeof setTimeout>[] = [];
        BL.forEach((l, i) => ts.push(setTimeout(() => setVl(i + 1), l.d)));
        const pi = setInterval(() => setProg(p => { if (p >= 100) { clearInterval(pi); return 100; } return p + 2; }), 60);
        ts.push(pi as any); ts.push(setTimeout(() => setPh('logo'), 3400)); ts.push(setTimeout(() => { setPh('done'); setTimeout(onComplete, 600); }, 4400));
        return () => ts.forEach(t => clearTimeout(t));
    }, [onComplete]);
    return (<div className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-600 ${ph === 'done' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} style={{ background: '#000' }}>
        <div className={`relative transition-all duration-700 ${ph === 'logo' ? 'scale-105' : ''}`}>
            <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${ph === 'logo' ? 'opacity-100' : 'opacity-0'}`}>
                <div className="flex items-center gap-4 mb-8"><div className="w-12 h-12 rounded-2xl bg-white/[0.06] flex items-center justify-center"><Zap className="w-6 h-6 text-white/80" /></div>
                    <div><h1 className="text-3xl font-semibold tracking-tight text-white">AeroSim <span className="text-white/40">Pro</span></h1><p className="text-[11px] text-white/25 mt-0.5">Turbofan Dynamics Lab</p></div></div>
                <div className="w-48 h-[2px] bg-white/[0.06] rounded-full overflow-hidden"><div className="h-full bg-white/40 rounded-full" style={{ width: '100%' }} /></div></div>
            <div className={`w-[520px] transition-opacity duration-500 ${ph === 'booting' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-[#1c1c1e] rounded-2xl p-8 shadow-2xl">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/[0.06]"><div className="w-3 h-3 rounded-full bg-[#ff5f57]" /><div className="w-3 h-3 rounded-full bg-[#febc2e]" /><div className="w-3 h-3 rounded-full bg-[#28c840]" />
                        <span className="ml-3 text-[11px] text-white/25">System Initialization</span></div>
                    <div className="font-mono text-[12px] leading-[2]">{BL.slice(0, vl).map((l, i) => <div key={i} className="boot-line-appear"><span className={l.t === 'Ready' ? 'text-green-400 font-medium' : i === 0 ? 'text-white/70 font-medium' : 'text-white/30'}>{l.t}</span></div>)}
                        {vl < BL.length && <span className="inline-block w-2 h-4 bg-white/50 animate-pulse" />}</div>
                    <div className="mt-6 pt-4 border-t border-white/[0.06]"><div className="flex justify-between mb-2"><span className="text-[11px] text-white/25">Loading</span><span className="text-[11px] text-white/40 font-mono">{Math.min(prog, 100)}%</span></div>
                        <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden"><div className="h-full bg-white/40 rounded-full transition-all duration-100" style={{ width: `${Math.min(prog, 100)}%` }} /></div></div></div></div>
        </div>
    </div>);
};
export default BootSequence;
