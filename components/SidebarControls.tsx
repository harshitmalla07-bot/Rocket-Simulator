import React, { useState, memo } from 'react';
import { EngineConfig, InletGeometry, NozzleMode, ControlLogic } from '../types';
import { Wind, Layers, Zap, Flame, Settings, Maximize2, Navigation, Cloud } from 'lucide-react';
type Tab = 'Inlet' | 'Compressor' | 'Combustor' | 'Turbine' | 'Exhaust' | 'Aero' | 'Systems';
const tabs: { t: string; i: any; id: Tab }[] = [{ t: 'Inlet', i: Wind, id: 'Inlet' }, { t: 'Compression', i: Layers, id: 'Compressor' }, { t: 'Combustion', i: Zap, id: 'Combustor' }, { t: 'Turbine', i: Flame, id: 'Turbine' }, { t: 'Exhaust', i: Maximize2, id: 'Exhaust' }, { t: 'Flight Aero', i: Navigation, id: 'Aero' }, { t: 'Systems', i: Settings, id: 'Systems' }];

const SidebarControls: React.FC<{ config: EngineConfig; onChange: (c: Partial<EngineConfig>) => void }> = memo(({ config: c, onChange: o }) => {
  const [tab, setTab] = useState<Tab>('Inlet');
  return (<div className="w-[300px] h-full border-r border-white/[0.06] bg-[#1c1c1e] flex overflow-hidden z-40">
    <div className="w-14 border-r border-white/[0.06] flex flex-col items-center py-2 gap-0.5">{tabs.map(t => (
      <button key={t.id} onClick={() => setTab(t.id)} title={t.t} className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all ${tab === t.id ? 'bg-white/[0.08] text-white' : 'text-white/25 hover:text-white/50 hover:bg-white/[0.04]'}`}>
        <t.i className="w-4 h-4" /></button>))}</div>
    <div className="flex-1 overflow-y-auto no-scrollbar p-5">
      <header className="mb-6"><h2 className="text-[12px] font-semibold text-white/80">{tab}</h2><p className="text-[10px] text-white/25 mt-0.5">Configuration</p></header>
      <div className="space-y-5">
        {tab === 'Inlet' && <><Ctl label="Inlet Geometry"><Sel v={c.inletGeometry} opts={['Axisymmetric', 'TwoDimensional', 'Pitot']} on={v => o({ inletGeometry: v as InletGeometry })} /></Ctl>
          <Ctl label="Duct Length" val={`${c.inletDuctLength}%`}><Sld v={c.inletDuctLength} mn={10} mx={100} on={v => o({ inletDuctLength: v })} /></Ctl>
          <Tog label="Boundary Bleed" on={c.boundaryLayerBleed} click={() => o({ boundaryLayerBleed: !c.boundaryLayerBleed })} /></>}
        {tab === 'Compressor' && <><Ctl label="Compressor Stages" val={c.compressorStages}><Sld v={c.compressorStages} mn={5} mx={22} on={v => o({ compressorStages: v })} /></Ctl>
          <Ctl label="Nominal Blade Pitch" val={`${c.bladePitch}°`}><Sld v={c.bladePitch} mn={5} mx={40} on={v => o({ bladePitch: v })} /></Ctl>
          <Tog label="Variable Stators" on={c.variableStatorVanes} click={() => o({ variableStatorVanes: !c.variableStatorVanes })} />
          <Ctl label="Tip Tolerance" val={`${c.tipClearance}mm`}><Sld v={c.tipClearance} mn={0.2} mx={1.5} step={0.1} on={v => o({ tipClearance: v })} /></Ctl></>}
        {tab === 'Combustor' && <><Ctl label="Liner Architecture"><Sel v={c.linerType} opts={['Annular', 'Can-Annular', 'Cannular']} on={v => o({ linerType: v as any })} /></Ctl>
          <Ctl label="Injection Manifold" val={c.injectorCount}><Sld v={c.injectorCount} mn={12} mx={32} on={v => o({ injectorCount: v })} /></Ctl>
          <Ctl label="Air Swirl Vector" val={`${c.airSwirlerIntensity}%`}><Sld v={c.airSwirlerIntensity} mn={20} mx={100} on={v => o({ airSwirlerIntensity: v })} /></Ctl></>}
        {tab === 'Turbine' && <><Tog label="HP Blade Cooling" on={c.hpBladeCooling} click={() => o({ hpBladeCooling: !c.hpBladeCooling })} />
          <Ctl label="LP Blade Material"><Sel v={c.lpBladeMaterial} opts={['Monocrystal', 'Polycrystal']} on={v => o({ lpBladeMaterial: v as any })} /></Ctl>
          <Tog label="Stator Vane Cooling" on={c.statorVaneCooling} click={() => o({ statorVaneCooling: !c.statorVaneCooling })} />
          <Ctl label="Disk Cooling Flow" val={`${c.diskCoolingFlow}%`}><Sld v={c.diskCoolingFlow} mn={5} mx={30} on={v => o({ diskCoolingFlow: v })} /></Ctl></>}
        {tab === 'Aero' && <><Ctl label="Flight Altitude" val={`${c.altitude.toLocaleString()} ft`}><Sld v={c.altitude} mn={0} mx={55000} step={500} on={v => o({ altitude: v })} /></Ctl>
          <Ctl label="Angle of Attack" val={`${c.angleOfAttack}°`}><Sld v={c.angleOfAttack} mn={-5} mx={20} step={0.5} on={v => o({ angleOfAttack: v })} /></Ctl>
          <div className="p-4 bg-white/[0.03] rounded-xl mt-2"><div className="flex items-center gap-2 mb-2"><Cloud className="w-3.5 h-3.5 text-white/30" /><span className="text-[10px] font-medium text-white/40">Flight Envelope</span></div>
            <p className="text-[11px] text-white/25 leading-relaxed">At current altitude, air density dictates core mass flow. High AoA increases flow distortion.</p></div></>}
        {tab === 'Exhaust' && <><Ctl label="Nozzle Mode"><Sel v={c.nozzleType} opts={['Convergent', 'Convergent-Divergent', 'Variable']} on={v => o({ nozzleType: v as NozzleMode })} /></Ctl>
          <Tog label="Afterburner Ignite" on={c.afterburnerActive} click={() => o({ afterburnerActive: !c.afterburnerActive })} />
          <Tog label="Thrust Reverser" on={c.thrustReverserDeployed} click={() => o({ thrustReverserDeployed: !c.thrustReverserDeployed })} /></>}
        {tab === 'Systems' && <><Ctl label="Control Logic"><Sel v={c.controlLogic} opts={['FADEC', 'Hydromechanical', 'Manual-Override']} on={v => o({ controlLogic: v as ControlLogic })} /></Ctl>
          <Ctl label="Labyrinth Seal"><Sel v={c.labyrinthSealType} opts={['Step', 'Straight']} on={v => o({ labyrinthSealType: v as any })} /></Ctl></>}
      </div></div>
  </div>);
});
const Ctl = ({ label, val, children }: { label: string; val?: any; children?: React.ReactNode }) => (
  <div className="space-y-2"><div className="flex justify-between items-center"><label className="text-[11px] font-medium text-white/50">{label}</label>
    {val !== undefined && <span className="text-[11px] font-mono font-medium text-white/70">{val}</span>}</div>{children}</div>);
const Sld = ({ v, mn, mx, step = 1, on }: { v: number; mn: number; mx: number; step?: number; on: (v: number) => void }) => (
  <div className="relative h-7 flex items-center"><input type="range" min={mn} max={mx} step={step} value={v} onChange={e => on(parseFloat(e.target.value))} className="w-full cursor-pointer" /></div>);
const Sel = ({ v, opts, on }: { v: string; opts: string[]; on: (v: string) => void }) => (
  <div className="grid grid-cols-1 gap-1">{opts.map(o => <button key={o} onClick={() => on(o)} className={`px-3 py-2 text-left text-[11px] font-medium rounded-lg transition-all ${v === o ? 'bg-white/[0.08] text-white' : 'text-white/30 hover:bg-white/[0.04] hover:text-white/50'}`}>{o}</button>)}</div>);
const Tog = ({ label, on, click }: { label: string; on: boolean; click: () => void }) => (
  <button onClick={click} className="w-full flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/[0.03] group transition-all">
    <span className="text-[11px] font-medium text-white/40 group-hover:text-white/60 transition-colors">{label}</span>
    <div className={`w-10 h-[22px] rounded-full p-[2px] transition-all duration-300 ${on ? 'bg-green-500' : 'bg-white/10'}`}>
      <div className={`w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform duration-300 ${on ? 'translate-x-[18px]' : 'translate-x-0'}`} /></div></button>);
export default SidebarControls;
