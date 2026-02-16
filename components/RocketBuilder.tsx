import React, { useState, useCallback, useMemo } from 'react';
import { RocketVehicle, RocketStage, NoseConeShape, RocketPreset, EngineConfig } from '../types';
import { ROCKET_PRESETS } from '../constants';
import { computeDeltaVBudget } from '../rocketPhysics';
import { Rocket, ChevronDown, ChevronUp, Target, CheckCircle2, AlertTriangle, Settings2, Link2, Sparkles } from 'lucide-react';
import MissionWizard from './MissionWizard';
const PL = Object.entries(ROCKET_PRESETS).map(([key, v]) => ({ key: key as RocketPreset, vehicle: v }));
const NC: NoseConeShape[] = ['Ogive', 'Von Kármán', 'Conical', 'Blunted-Cone', 'Bi-Conic'];
const LEO = 9400, SC = ['#86868b', '#a1a1a6', '#636366', '#48484a'];

const Sld: React.FC<{ label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }> = ({ label, value, min, max, step = 1, unit, onChange }) => (
    <div className="mb-3"><div className="flex justify-between mb-1.5"><span className="text-[11px] text-white/40">{label}</span>
        <span className="text-[11px] font-mono text-white/70">{value.toLocaleString()} <span className="text-white/30">{unit}</span></span></div>
        <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="w-full cursor-pointer" /></div>);

const StagePanel: React.FC<{ stage: RocketStage; idx: number; onUpdate: (s: RocketStage) => void }> = ({ stage, idx, onUpdate }) => {
    const [open, setOpen] = useState(false);
    return (<div className="rounded-xl bg-white/[0.03] mb-2 overflow-hidden">
        <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.02] transition-colors">
            <div className="flex items-center gap-2.5"><div className="w-5 h-5 rounded-md bg-white/[0.06] flex items-center justify-center"><span className="text-[9px] font-semibold text-white/60">S{idx + 1}</span></div>
                <div><span className="text-[11px] font-medium text-white block">{stage.name}</span><span className="text-[10px] text-white/25">{stage.engineCount}× {stage.engine.name}</span></div></div>
            {open ? <ChevronUp className="w-3 h-3 text-white/20" /> : <ChevronDown className="w-3 h-3 text-white/20" />}</button>
        {open && <div className="px-3 pb-3 pt-1 border-t border-white/[0.04]">
            <Sld label="Engines" value={stage.engineCount} min={1} max={40} unit="" onChange={v => onUpdate({ ...stage, engineCount: v })} />
            <Sld label="Propellant" value={stage.fuelMass} min={1000} max={5e6} step={1000} unit="kg" onChange={v => onUpdate({ ...stage, fuelMass: v })} />
            <Sld label="Dry Mass" value={stage.dryMass} min={500} max={3e5} step={500} unit="kg" onChange={v => onUpdate({ ...stage, dryMass: v })} />
            <div className="grid grid-cols-3 gap-1.5 mt-2">{[{ l: 'Thrust', v: `${(stage.engine.thrustVac * stage.engineCount / 1e6).toFixed(1)} MN` }, { l: 'Isp', v: `${stage.engine.ispVac}s` }, { l: 'Fuel', v: stage.engine.propellant }].map(d => (
                <div key={d.l} className="bg-white/[0.04] rounded-lg p-2"><span className="text-[9px] text-white/25 block">{d.l}</span><span className="text-[11px] font-mono font-medium text-white">{d.v}</span></div>))}</div></div>}
    </div>);
};
const RocketBuilder: React.FC<{ vehicle: RocketVehicle; onChange: (v: RocketVehicle) => void; engineConfig?: EngineConfig }> = ({ vehicle, onChange, engineConfig }) => {
    const [vm, setVm] = useState<'presets' | 'wizard' | 'configure'>('presets');
    const dv = useMemo(() => computeDeltaVBudget(vehicle), [vehicle]);
    const hp = useCallback((k: RocketPreset) => { onChange(k === 'custom' ? { ...vehicle, preset: 'custom' } : { ...ROCKET_PRESETS[k] }); setVm('configure'); }, [vehicle, onChange]);
    const su = useCallback((i: number, s: RocketStage) => { const st = [...vehicle.stages]; st[i] = s; onChange({ ...vehicle, stages: st, preset: 'custom' }); }, [vehicle, onChange]);
    return (<div className="w-[300px] h-full border-r border-white/[0.06] bg-[#1c1c1e] flex flex-col overflow-hidden z-40">
        <div className="px-4 pt-4 pb-3 border-b border-white/[0.06] flex-shrink-0">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2"><Rocket className="w-3.5 h-3.5 text-white/40" /><h2 className="text-[12px] font-semibold text-white">Vehicle Builder</h2></div>
                <div className="flex bg-white/[0.06] p-[2px] rounded-md">{([['presets', 'Presets'], ['wizard', 'Wizard'], ['configure', 'Config']] as const).map(([id, lbl]) => (
                    <button key={id} onClick={() => setVm(id as any)} className={`text-[9px] font-medium px-2 py-1 rounded transition-all flex items-center gap-0.5 ${vm === id ? 'bg-white/[0.1] text-white' : 'text-white/30 hover:text-white/60'}`}>
                        {id === 'wizard' && <Sparkles className="w-2 h-2" />}{lbl}</button>))}</div></div>
            {engineConfig && <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/[0.03] mb-2"><Link2 className="w-3 h-3 text-white/30" />
                <span className="text-[10px] text-white/40 font-medium">Engine Lab Linked</span>{engineConfig.afterburnerActive && <span className="text-[10px] text-orange-400 font-medium ml-auto">AB +60%</span>}</div>}
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white/[0.03]"><div><span className="text-[11px] font-semibold text-white block">{vehicle.name}</span><span className="text-[10px] text-white/30">{vehicle.operator} · {vehicle.country}</span></div>
                <div className="ml-auto text-right"><span className="text-[10px] text-white/20 block">{vehicle.firstFlight}</span>
                    <span className={`text-[10px] font-medium ${vehicle.successRate >= 0.95 ? 'text-green-400' : vehicle.successRate >= 0.85 ? 'text-yellow-400' : 'text-red-400'}`}>{(vehicle.successRate * 100).toFixed(0)}% success</span></div></div></div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
            {vm === 'wizard' ? <MissionWizard onComplete={v => { onChange(v); setVm('configure'); }} onClose={() => setVm('presets')} />
                : vm === 'presets' ? <div className="p-3 space-y-1.5">{PL.map(({ key: k, vehicle: v }) => (
                    <button key={k} onClick={() => hp(k)} className={`w-full text-left p-3 rounded-xl transition-all ${vehicle.preset === k ? 'bg-white/[0.08]' : 'bg-white/[0.02] hover:bg-white/[0.04]'}`}>
                        <div className="flex items-start justify-between mb-1"><div><span className={`text-[11px] font-semibold block ${vehicle.preset === k ? 'text-white' : 'text-white/80'}`}>{v.name}</span><span className="text-[10px] text-white/25">{v.operator} · {v.country}</span></div>
                            <div className="text-right flex-shrink-0 ml-2"><span className="text-[10px] font-mono font-medium text-green-400 block">${(v.launchCostUSD / 1e6).toFixed(0)}M</span><span className="text-[9px] text-white/20">{v.reusable ? '♻ reusable' : 'expendable'}</span></div></div>
                        <p className="text-[10px] text-white/20 leading-relaxed line-clamp-2">{v.description}</p>
                        <div className="flex items-center gap-3 mt-1.5"><span className="text-[9px] text-white/25">{v.stages.length}-stage</span><span className="text-[9px] text-white/25">{(v.payloadMass / 1000).toFixed(0)}t payload</span><span className="text-[9px] text-white/25">{v.bodyDiameter}m ⌀</span>
                            <span className={`text-[9px] font-medium ml-auto ${v.successRate >= 0.95 ? 'text-green-400' : 'text-yellow-400'}`}>{(v.successRate * 100).toFixed(0)}%</span></div></button>))}</div>
                    : <div className="px-4 py-3">
                        <Sld label="Payload Mass" value={vehicle.payloadMass} min={0} max={2e5} step={100} unit="kg" onChange={v => onChange({ ...vehicle, payloadMass: v, preset: 'custom' })} />
                        <Sld label="Target Orbit" value={vehicle.targetOrbit} min={150} max={2000} step={10} unit="km" onChange={v => onChange({ ...vehicle, targetOrbit: v })} />
                        <div className="mb-4"><span className="text-[11px] text-white/40 block mb-2">Nose Cone</span><div className="flex flex-wrap gap-1">{NC.map(n => (
                            <button key={n} onClick={() => onChange({ ...vehicle, noseCone: n, preset: 'custom' })} className={`px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all ${vehicle.noseCone === n ? 'bg-white/[0.1] text-white' : 'bg-white/[0.03] text-white/30 hover:text-white/50'}`}>{n}</button>))}</div></div>
                        <div className="flex items-center gap-2 mb-2"><Settings2 className="w-3.5 h-3.5 text-white/25" /><span className="text-[11px] font-medium text-white/50">Stages ({vehicle.stages.length})</span></div>
                        {vehicle.stages.map((s, i) => <StagePanel key={i} stage={s} idx={i} onUpdate={u => su(i, u)} />)}</div>}
        </div>
        <div className="flex-shrink-0 px-4 py-3 border-t border-white/[0.06] bg-[#161618]">
            <div className="flex items-center gap-2 mb-2"><Target className="w-3 h-3 text-white/25" /><span className="text-[10px] font-medium text-white/35">Δv Budget</span>
                <span className="text-[11px] font-mono font-medium text-white ml-auto">{Math.round(dv.total).toLocaleString()} m/s</span></div>
            <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden flex mb-2">{dv.perStage.map((d, i) => <div key={i} style={{ width: `${Math.min((d / (LEO * 1.3)) * 100, 100)}%`, backgroundColor: SC[i % 4] }} className="h-full transition-all duration-500" title={`Stage ${i + 1}: ${Math.round(d)} m/s`} />)}</div>
            <div className="flex items-center justify-between"><div className="flex gap-3">{dv.perStage.map((d, i) => <span key={i} className="text-[9px] font-mono text-white/25">S{i + 1}: {Math.round(d).toLocaleString()}</span>)}</div>
                <div className={`flex items-center gap-1 text-[10px] font-semibold ${dv.total >= LEO * 0.85 ? 'text-green-400' : 'text-red-400'}`}>{dv.total >= LEO * 0.85 ? <><CheckCircle2 className="w-3 h-3" />Go</> : <><AlertTriangle className="w-3 h-3" />No-Go</>}</div></div>
        </div>
    </div>);
};
export default RocketBuilder;
