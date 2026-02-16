import React, { useRef, useMemo } from 'react';
import { PerformanceMetrics } from '../types';
import { Zap, Wind, Thermometer, Cloudy, Gauge, Star } from 'lucide-react';
interface P { metrics: PerformanceMetrics }
const Spark = React.memo<{ data: number[]; color: string }>(({ data, color }) => {
  if (data.length < 2) return null;
  const mn = Math.min(...data), mx = Math.max(...data), r = mx - mn || 1, w = 120, h = 30;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - mn) / r) * (h - 4) - 2}`).join(' ');
  return <svg width={w} height={h} className="absolute bottom-2 right-2 opacity-20 group-hover:opacity-35 transition-opacity"><polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
});
const MetricsGrid: React.FC<P> = ({ metrics: m }) => {
  const hr = useRef<Record<string, number[]>>({ thrust: [], mach: [], egt: [], density: [], pr: [], eff: [] });
  const h = hr.current;
  const push = (k: string, v: number) => { if (h[k].length >= 20) h[k].shift(); h[k].push(v); };
  push('thrust', m.thrust); push('mach', m.machNumber); push('egt', m.egt); push('density', m.airDensity); push('pr', m.pressureRatio); push('eff', m.efficiency * 100);
  const data = [
    { l: 'Net Thrust', v: m.thrust, u: 'lbf', i: Zap, c: '#86868b', mx: 50000, f: (v: number) => Math.round(v).toLocaleString(), k: 'thrust' },
    { l: 'Air Velocity', v: m.machNumber, u: 'Mach', i: Wind, c: '#86868b', mx: 3.5, f: (v: number) => v.toFixed(3), k: 'mach' },
    { l: 'Exhaust Gas', v: m.egt, u: '°C', i: Thermometer, c: '#ff9f0a', mx: 2000, f: (v: number) => Math.round(v).toLocaleString(), k: 'egt' },
    { l: 'Air Density', v: m.airDensity, u: 'ρ', i: Cloudy, c: '#86868b', mx: 1.3, f: (v: number) => v.toFixed(4), k: 'density' },
    { l: 'Pressure Ratio', v: m.pressureRatio, u: 'P₂/P₁', i: Gauge, c: '#86868b', mx: 80, f: (v: number) => v.toFixed(1), k: 'pr' },
    { l: 'Efficiency', v: m.efficiency * 100, u: '%', i: Star, c: '#30d158', mx: 100, f: (v: number) => v.toFixed(1), k: 'eff' },
  ];
  return (<div className="grid grid-cols-6 gap-2.5 h-full">{data.map((d, i) => {
    const p = Math.min((Math.abs(d.v) / d.mx) * 100, 100); return (
      <div key={i} className="relative bg-white/[0.03] rounded-2xl p-4 flex flex-col justify-between group hover:bg-white/[0.05] transition-all duration-200 overflow-hidden cursor-default">
        <Spark data={[...h[d.k]]} color={d.c} />
        <div className="flex items-center gap-2 relative z-10"><d.i className="w-3.5 h-3.5 text-white/20" /><span className="text-[10px] font-medium text-white/35">{d.l}</span></div>
        <div className="flex items-baseline gap-1.5 mt-auto relative z-10"><span className="text-2xl font-semibold text-white tracking-tight tabular-nums">{d.f(d.v)}</span><span className="text-[10px] text-white/25">{d.u}</span></div>
        <div className="h-[3px] w-full bg-white/[0.04] rounded-full mt-2 overflow-hidden relative z-10"><div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${p}%`, backgroundColor: d.c, opacity: 0.6 }} /></div>
      </div>);
  })}</div>);
};
export default MetricsGrid;
