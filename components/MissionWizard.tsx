import React, { useState, useMemo, useCallback } from 'react';
import { RocketVehicle, RocketEngine, PropellantType } from '../types';
import { ENGINE_CATALOG, ROCKET_PRESETS } from '../constants';
import { computeDeltaVBudget } from '../rocketPhysics';
import { Rocket, ChevronRight, ChevronLeft, Target, Zap, Fuel, DollarSign, Shield, ArrowUp, CheckCircle2, AlertTriangle, Sparkles, Weight, Gauge, Layers } from 'lucide-react';

type WizardStep = 'mission' | 'propulsion' | 'staging' | 'review';
interface MissionReqs { payloadMass: number; targetOrbit: number; maxBudget: number; reusablePreferred: boolean; prioritise: 'cost' | 'performance' | 'reliability'; }
const ORBIT_PRESETS = [{ label: 'LEO', km: 200 }, { label: 'SSO', km: 500 }, { label: 'MEO', km: 2000 }, { label: 'GTO', km: 35786 }];
const BUDGET_PRESETS = [{ label: '$10M', m: 10 }, { label: '$50M', m: 50 }, { label: '$100M', m: 100 }, { label: '$500M', m: 500 }, { label: '$2B', m: 2000 }];

function scoreProp(prop: PropellantType, p: 'cost' | 'performance' | 'reliability'): number {
    const s: Record<PropellantType, [number, number, number]> = { 'LOX/RP-1': [9, 6, 9], 'LOX/CH4': [8, 8, 8], 'LOX/LH2': [5, 10, 7], 'Solid': [7, 4, 10], 'HTPB/AP': [7, 4, 10], 'N2O4/UDMH': [3, 5, 8], 'LOX/Ethanol': [6, 3, 6], 'Hydrazine': [2, 3, 7] };
    const v = s[prop] || [5, 5, 5];
    return p === 'cost' ? v[0] : p === 'performance' ? v[1] : v[2];
}
function recEngines(r: MissionReqs) {
    const first = ENGINE_CATALOG.filter(e => e.thrustSL > 0 && e.costPerUnit <= r.maxBudget * 3e5)
        .sort((a, b) => (scoreProp(b.propellant, r.prioritise) + (b.throttleable ? 2 : 0) + (r.reusablePreferred && b.restartable ? 3 : 0)) - (scoreProp(a.propellant, r.prioritise) + (a.throttleable ? 2 : 0) + (r.reusablePreferred && a.restartable ? 3 : 0)));
    const upper = ENGINE_CATALOG.filter(e => e.ispVac > 300 && e.costPerUnit <= r.maxBudget * 1.5e5).sort((a, b) => b.ispVac - a.ispVac);
    return { firstStage: first.slice(0, 6), upperStage: upper.slice(0, 6) };
}
function recPresets(r: MissionReqs) {
    return Object.entries(ROCKET_PRESETS).map(([key, v]) => {
        let s = 0;
        if (v.payloadMass >= r.payloadMass) s += 30; else s -= (r.payloadMass - v.payloadMass) / 1000;
        if (v.launchCostUSD / 1e6 <= r.maxBudget) s += 20; else s -= 15;
        if (r.reusablePreferred && v.reusable) s += 15;
        s += v.successRate * 20;
        if (r.prioritise === 'cost') s += Math.max(0, 10 - v.launchCostUSD / 1e7);
        if (r.prioritise === 'performance') s += v.payloadMass / 10000;
        return { key, vehicle: v, score: s };
    }).sort((a, b) => b.score - a.score).slice(0, 5);
}
function buildVehicle(r: MissionReqs, e1: RocketEngine, e2: RocketEngine, n1: number, n2: number): RocketVehicle {
    const g0 = 9.80665, dv = r.targetOrbit > 1000 ? 12000 : 9400;
    const s2p = r.payloadMass + 1800, s2mr = Math.exp(dv * 0.4 / (e2.ispVac * g0));
    const s2d = Math.round(s2p * 0.08 * n2 + e2.engineMass * n2), s2f = Math.round((s2d + s2p) * (s2mr - 1));
    const s1p = s2d + s2f + s2p, isp1 = e1.ispSL > 0 ? (e1.ispSL + e1.ispVac) / 2 : e1.ispVac;
    const s1mr = Math.exp(dv * 0.6 / isp1 / g0), s1d = Math.round(s1p * 0.04 + e1.engineMass * n1), s1f = Math.round((s1d + s1p) * (s1mr - 1));
    const cost = (e1.costPerUnit * n1 + e2.costPerUnit * n2) * (r.reusablePreferred ? 0.3 : 1);
    const dia = (m: number) => Math.max(2.6, Math.min(9, Math.sqrt(m / 40000) * 3.7));
    return {
        name: 'Custom Design', preset: 'custom', operator: 'Custom', country: '🌍',
        description: `Auto-designed for ${(r.payloadMass / 1000).toFixed(1)}t to ${r.targetOrbit} km. ${n1}× ${e1.name} + ${n2}× ${e2.name}.`,
        bodyDiameter: dia(s1f), noseCone: 'Von Kármán', payloadMass: r.payloadMass, fairingMass: 1800,
        targetOrbit: r.targetOrbit, launchCostUSD: Math.round(cost + r.maxBudget * 3e5), reusable: r.reusablePreferred,
        firstFlight: 'TBD', successRate: 0.90,
        stages: [
            { name: `S1 — ${n1}× ${e1.name}`, engine: e1, engineCount: n1, dryMass: s1d, fuelMass: s1f, diameter: dia(s1f), length: Math.max(15, Math.min(70, s1f / 8000)), separationAlt: 0, hasGrid: r.reusablePreferred, hasLegs: r.reusablePreferred },
            { name: `S2 — ${n2}× ${e2.name}`, engine: e2, engineCount: n2, dryMass: s2d, fuelMass: s2f, diameter: Math.max(2, Math.min(9, Math.sqrt(s2f / 30000) * 3.7)), length: Math.max(5, Math.min(20, s2f / 5000)), separationAlt: 0 },
        ],
    };
}

const ProgressBar: React.FC<{ step: WizardStep }> = ({ step }) => {
    const steps: { key: WizardStep; label: string }[] = [{ key: 'mission', label: 'Mission' }, { key: 'propulsion', label: 'Propulsion' }, { key: 'staging', label: 'Staging' }, { key: 'review', label: 'Review' }];
    const ci = steps.findIndex(s => s.key === step);
    return (<div className="flex items-center gap-1 mb-3">{steps.map((s, i) => (<React.Fragment key={s.key}>
        <div className={`px-2 py-1 rounded-md text-[9px] font-medium transition-all ${i === ci ? 'bg-white/[0.1] text-white' : i < ci ? 'text-green-400' : 'text-white/20'}`}>{s.label}</div>
        {i < steps.length - 1 && <div className={`w-3 h-px ${i < ci ? 'bg-green-400/40' : 'bg-white/[0.06]'}`} />}
    </React.Fragment>))}</div>);
};
const EngineCard: React.FC<{ engine: RocketEngine; selected: boolean; onClick: () => void; label?: string }> = ({ engine, selected, onClick, label }) => (
    <button onClick={onClick} className={`w-full text-left p-2.5 rounded-xl transition-all ${selected ? 'bg-white/[0.08]' : 'bg-white/[0.02] hover:bg-white/[0.04]'}`}>
        <div className="flex items-center justify-between mb-1">
            <span className={`text-[11px] font-medium ${selected ? 'text-white' : 'text-white/70'}`}>{engine.name}</span>
            {label && <span className="text-[9px] font-medium text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">{label}</span>}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-white/25">
            <span className="text-white/40 font-mono">{engine.propellant}</span><span>Isp {engine.ispVac}s</span>
            <span>{(engine.thrustVac / 1e6).toFixed(2)} MN</span><span className="ml-auto text-green-400">${(engine.costPerUnit / 1e6).toFixed(1)}M</span>
        </div>
    </button>
);

const MissionWizard: React.FC<{ onComplete: (v: RocketVehicle) => void; onClose: () => void }> = ({ onComplete, onClose }) => {
    const [step, setStep] = useState<WizardStep>('mission');
    const [reqs, setReqs] = useState<MissionReqs>({ payloadMass: 5000, targetOrbit: 200, maxBudget: 100, reusablePreferred: true, prioritise: 'cost' });
    const [s1Engine, setS1Engine] = useState<RocketEngine | null>(null);
    const [s2Engine, setS2Engine] = useState<RocketEngine | null>(null);
    const [s1Count, setS1Count] = useState(9);
    const [s2Count, setS2Count] = useState(1);
    const recs = useMemo(() => recEngines(reqs), [reqs]);
    const presets = useMemo(() => recPresets(reqs), [reqs]);
    const vehicle = useMemo(() => s1Engine && s2Engine ? buildVehicle(reqs, s1Engine, s2Engine, s1Count, s2Count) : null, [reqs, s1Engine, s2Engine, s1Count, s2Count]);
    const dvBudget = useMemo(() => vehicle ? computeDeltaVBudget(vehicle) : null, [vehicle]);
    const goTo = useCallback((s: WizardStep) => {
        if (s === 'propulsion' && !s1Engine && recs.firstStage.length) setS1Engine(recs.firstStage[0]);
        if (s === 'propulsion' && !s2Engine && recs.upperStage.length) setS2Engine(recs.upperStage[0]);
        setStep(s);
    }, [s1Engine, s2Engine, recs]);
    const stepOrder: WizardStep[] = ['mission', 'propulsion', 'staging', 'review'];
    const si = stepOrder.indexOf(step);
    const setR = (u: Partial<MissionReqs>) => setReqs(r => ({ ...r, ...u }));

    return (<div className="flex flex-col h-full">
        <div className="px-4 pt-4 pb-3 border-b border-white/[0.06] flex-shrink-0">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-white/40" /><h2 className="text-[12px] font-semibold text-white">Mission Wizard</h2></div>
                <button onClick={onClose} className="text-[10px] text-white/30 hover:text-white transition-colors">Back</button>
            </div>
            <ProgressBar step={step} />
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3">
            {step === 'mission' && <div className="space-y-4">
                <div><label className="text-[11px] text-white/40 block mb-2">Payload Mass</label>
                    <div className="flex items-center gap-2"><input type="range" min={100} max={150000} step={100} value={reqs.payloadMass} onChange={e => setR({ payloadMass: +e.target.value })} className="flex-1 cursor-pointer" />
                        <span className="text-[11px] font-mono text-white/60 w-16 text-right">{(reqs.payloadMass / 1000).toFixed(1)}t</span></div></div>
                <div><label className="text-[11px] text-white/40 block mb-2">Target Orbit</label>
                    <div className="grid grid-cols-4 gap-1 mb-2">{ORBIT_PRESETS.map(o => (
                        <button key={o.label} onClick={() => setR({ targetOrbit: o.km })} className={`p-1.5 rounded-lg text-center transition-all ${reqs.targetOrbit === o.km ? 'bg-white/[0.1] text-white' : 'bg-white/[0.03] text-white/30 hover:text-white/50'}`}>
                            <span className="text-[10px] font-medium block">{o.label}</span><span className="text-[9px] text-white/20">{o.km > 999 ? `${(o.km / 1000).toFixed(0)}k` : o.km} km</span></button>))}</div>
                    <input type="range" min={150} max={36000} step={50} value={reqs.targetOrbit} onChange={e => setR({ targetOrbit: +e.target.value })} className="w-full cursor-pointer" />
                    <span className="text-[10px] text-white/20 mt-0.5 block text-right">{reqs.targetOrbit.toLocaleString()} km</span></div>
                <div><label className="text-[11px] text-white/40 block mb-2">Max Budget</label>
                    <div className="flex gap-1 mb-2">{BUDGET_PRESETS.map(b => (
                        <button key={b.label} onClick={() => setR({ maxBudget: b.m })} className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium transition-all ${reqs.maxBudget === b.m ? 'bg-white/[0.1] text-white' : 'bg-white/[0.03] text-white/30 hover:text-white/50'}`}>{b.label}</button>))}</div></div>
                <div className="flex items-center justify-between"><span className="text-[11px] text-white/40">Reusable Preferred</span>
                    <button onClick={() => setR({ reusablePreferred: !reqs.reusablePreferred })} className={`w-10 h-[22px] rounded-full p-[2px] transition-all ${reqs.reusablePreferred ? 'bg-green-500' : 'bg-white/10'}`}>
                        <div className={`w-[18px] h-[18px] rounded-full bg-white shadow transition-transform ${reqs.reusablePreferred ? 'translate-x-[18px]' : 'translate-x-0'}`} /></button></div>
                <div><label className="text-[11px] text-white/40 block mb-2">Optimise For</label>
                    <div className="grid grid-cols-3 gap-1">{([{ key: 'cost', label: 'Cost', icon: DollarSign }, { key: 'performance', label: 'Performance', icon: Gauge }, { key: 'reliability', label: 'Reliability', icon: Shield }] as const).map(p => {
                        const I = p.icon, a = reqs.prioritise === p.key;
                        return <button key={p.key} onClick={() => setR({ prioritise: p.key })} className={`p-2 rounded-xl text-center transition-all ${a ? 'bg-white/[0.1] text-white' : 'bg-white/[0.03] text-white/30 hover:text-white/50'}`}>
                            <I className="w-3.5 h-3.5 mx-auto mb-1" /><span className="text-[10px] font-medium">{p.label}</span></button>;
                    })}</div></div>
                {presets.length > 0 && <div><span className="text-[11px] text-white/40 block mb-2">Top Matches</span>
                    <div className="space-y-1">{presets.slice(0, 3).map(m => (
                        <button key={m.key} onClick={() => onComplete(m.vehicle)} className="w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] transition-all flex items-center gap-2">
                            <Rocket className="w-3 h-3 text-white/20 flex-shrink-0" /><div className="flex-1 min-w-0">
                                <span className="text-[11px] font-medium text-white block truncate">{m.vehicle.name}</span>
                                <span className="text-[10px] text-white/25">{m.vehicle.operator} · {(m.vehicle.payloadMass / 1000).toFixed(0)}t · ${(m.vehicle.launchCostUSD / 1e6).toFixed(0)}M</span></div>
                            <span className="text-[9px] font-mono text-white/20">{m.score.toFixed(0)}pt</span></button>))}</div>
                    <p className="text-[10px] text-white/15 mt-1.5 text-center">Click to use preset, or continue to build custom</p></div>}
            </div>}
            {step === 'propulsion' && <div className="space-y-4">
                <div><span className="text-[11px] text-white/40 block mb-2">First Stage Engine</span>
                    <div className="space-y-1">{recs.firstStage.map((e, i) => <EngineCard key={e.name} engine={e} selected={s1Engine?.name === e.name} onClick={() => setS1Engine(e)} label={i === 0 ? 'Best' : undefined} />)}</div></div>
                <div><span className="text-[11px] text-white/40 block mb-2">Upper Stage Engine</span>
                    <div className="space-y-1">{recs.upperStage.map((e, i) => <EngineCard key={e.name} engine={e} selected={s2Engine?.name === e.name} onClick={() => setS2Engine(e)} label={i === 0 ? 'Best' : undefined} />)}</div></div>
            </div>}
            {step === 'staging' && <div className="space-y-4">
                <div><span className="text-[11px] text-white/40 block mb-2">First Stage — Engine Count</span>
                    <div className="flex items-center gap-2"><input type="range" min={1} max={42} value={s1Count} onChange={e => setS1Count(+e.target.value)} className="flex-1 cursor-pointer" />
                        <span className="text-[12px] font-mono text-white w-8 text-right font-medium">{s1Count}×</span></div>
                    {s1Engine && <div className="flex gap-3 mt-1.5 text-[10px] text-white/25"><span>Thrust: <b className="text-white/60">{((s1Engine.thrustSL * s1Count) / 1e6).toFixed(1)} MN</b></span><span>Mass: <b className="text-white/60">{((s1Engine.engineMass * s1Count) / 1000).toFixed(1)}t</b></span></div>}</div>
                <div><span className="text-[11px] text-white/40 block mb-2">Upper Stage — Engine Count</span>
                    <div className="flex items-center gap-2"><input type="range" min={1} max={9} value={s2Count} onChange={e => setS2Count(+e.target.value)} className="flex-1 cursor-pointer" />
                        <span className="text-[12px] font-mono text-white w-8 text-right font-medium">{s2Count}×</span></div>
                    {s2Engine && <div className="flex gap-3 mt-1.5 text-[10px] text-white/25"><span>Thrust: <b className="text-white/60">{((s2Engine.thrustVac * s2Count) / 1e6).toFixed(2)} MN</b></span><span>Isp: <b className="text-white/60">{s2Engine.ispVac}s</b></span></div>}</div>
                {vehicle && dvBudget && <div className="mt-3 p-3 rounded-xl bg-white/[0.03]">
                    <span className="text-[11px] font-medium text-white/40 block mb-2">Live Δv Preview</span>
                    <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden flex mb-1.5">{dvBudget.perStage.map((dv, i) => <div key={i} className="h-full" style={{ width: `${Math.min((dv / 12200) * 100, 60)}%`, backgroundColor: ['#86868b', '#636366'][i] }} />)}</div>
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-medium text-white">{Math.round(dvBudget.total).toLocaleString()} m/s</span>
                        <span className={`text-[10px] font-medium flex items-center gap-1 ${dvBudget.total >= 8000 ? 'text-green-400' : 'text-red-400'}`}>
                            {dvBudget.total >= 8000 ? <><CheckCircle2 className="w-3 h-3" />Sufficient</> : <><AlertTriangle className="w-3 h-3" />Insufficient</>}</span></div></div>}
            </div>}
            {step === 'review' && vehicle && dvBudget && <div className="space-y-3">
                <div className="p-3 rounded-xl bg-white/[0.03]"><span className="text-[11px] font-medium text-white block mb-1">Your Custom Rocket</span><p className="text-[10px] text-white/30 leading-relaxed">{vehicle.description}</p></div>
                <div className="grid grid-cols-2 gap-1.5">{[{ l: 'Payload', v: `${(reqs.payloadMass / 1000).toFixed(1)}t` }, { l: 'Target Orbit', v: `${reqs.targetOrbit.toLocaleString()} km` }, { l: 'Total Δv', v: `${Math.round(dvBudget.total).toLocaleString()} m/s` }, { l: 'Est. Cost', v: `$${(vehicle.launchCostUSD / 1e6).toFixed(0)}M` }, { l: 'S1 Engine', v: `${s1Count}× ${s1Engine?.name}` }, { l: 'S2 Engine', v: `${s2Count}× ${s2Engine?.name}` }].map(s => (
                    <div key={s.l} className="p-2 rounded-lg bg-white/[0.03]"><span className="text-[9px] text-white/20 block">{s.l}</span><span className="text-[11px] font-mono font-medium text-white">{s.v}</span></div>))}</div>
                {vehicle.stages.map((st, i) => <div key={i} className="p-2.5 rounded-xl bg-white/[0.03]"><span className="text-[11px] font-medium text-white block mb-1">{st.name}</span>
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-white/25"><span>Dry: <b className="text-white/60">{(st.dryMass / 1000).toFixed(1)}t</b></span><span>Fuel: <b className="text-white/60">{(st.fuelMass / 1000).toFixed(0)}t</b></span><span>Δv: <b className="text-white/60">{Math.round(dvBudget.perStage[i]).toLocaleString()} m/s</b></span></div></div>)}
                <div className={`p-3 rounded-xl ${dvBudget.total >= 8000 ? 'bg-green-500/5' : 'bg-red-500/5'}`}>
                    <div className="flex items-center gap-2">{dvBudget.total >= 8000 ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
                        <span className={`text-[11px] font-medium ${dvBudget.total >= 8000 ? 'text-green-400' : 'text-red-400'}`}>{dvBudget.total >= 8000 ? 'Vehicle is orbit-capable' : 'Insufficient Δv for orbit'}</span></div>
                    {dvBudget.total < 8000 && <p className="text-[10px] text-red-400/60 mt-1">Need ~9,400 m/s for LEO. Add more engines or fuel.</p>}</div>
            </div>}
        </div>
        <div className="flex-shrink-0 px-4 py-3 border-t border-white/[0.06] bg-[#161618] flex items-center justify-between">
            {step !== 'mission' ? <button onClick={() => si > 0 && setStep(stepOrder[si - 1])} className="flex items-center gap-1 text-[11px] text-white/30 hover:text-white transition-colors"><ChevronLeft className="w-3 h-3" />Back</button> : <div />}
            {step === 'review' ? <button onClick={() => vehicle && onComplete(vehicle)} disabled={!vehicle} className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.08] text-white hover:bg-white/[0.12] text-[11px] font-medium transition-all disabled:opacity-30"><Rocket className="w-3 h-3" />Build & Load</button>
                : <button onClick={() => si < 3 && goTo(stepOrder[si + 1])} disabled={step === 'propulsion' && (!s1Engine || !s2Engine)} className="flex items-center gap-1 px-4 py-1.5 rounded-full bg-white/[0.08] text-white hover:bg-white/[0.12] text-[11px] font-medium transition-all disabled:opacity-30">Next<ChevronRight className="w-3 h-3" /></button>}
        </div>
    </div>);
};
export default MissionWizard;
