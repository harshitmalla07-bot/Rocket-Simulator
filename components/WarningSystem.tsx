
import React, { useMemo } from 'react';
import { AlertTriangle, Thermometer, Gauge, Flame } from 'lucide-react';
import { PerformanceMetrics } from '../types';

type AlertLevel = 'caution' | 'warning';

interface Alert {
    id: string;
    level: AlertLevel;
    icon: any;
    message: string;
}

const WarningSystem: React.FC<{ metrics: PerformanceMetrics; isSimulating: boolean }> = ({ metrics, isSimulating }) => {
    const alerts = useMemo<Alert[]>(() => {
        if (!isSimulating) return [];
        const list: Alert[] = [];

        // EGT checks
        if (metrics.egt > 1600) {
            list.push({ id: 'egt-warn', level: 'warning', icon: Thermometer, message: `EGT CRITICAL — ${metrics.egt}°C exceeds structural limit` });
        } else if (metrics.egt > 1200) {
            list.push({ id: 'egt-caut', level: 'caution', icon: Thermometer, message: `EGT HIGH — ${metrics.egt}°C approaching red-line` });
        }

        // Efficiency
        if (metrics.efficiency < 0.25) {
            list.push({ id: 'eff-warn', level: 'warning', icon: Gauge, message: `EFFICIENCY CRITICAL — ${(metrics.efficiency * 100).toFixed(1)}% below minimum` });
        } else if (metrics.efficiency < 0.35) {
            list.push({ id: 'eff-caut', level: 'caution', icon: Gauge, message: `LOW EFFICIENCY — ${(metrics.efficiency * 100).toFixed(1)}% suboptimal` });
        }

        // SFC
        if (metrics.sfc > 0.15) {
            list.push({ id: 'sfc-caut', level: 'caution', icon: Flame, message: `HIGH FUEL BURN — SFC ${metrics.sfc.toFixed(4)} above nominal` });
        }

        // Thrust excessive
        if (metrics.thrust > 35000) {
            list.push({ id: 'thr-caut', level: 'caution', icon: AlertTriangle, message: `HIGH THRUST — ${metrics.thrust.toLocaleString()} LBF structural monitoring active` });
        }

        return list;
    }, [metrics, isSimulating]);

    if (alerts.length === 0) return null;

    return (
        <div className="absolute top-20 right-8 z-30 flex flex-col gap-2 max-w-sm pointer-events-none">
            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    className={`px-4 py-3 rounded-lg border backdrop-blur-xl flex items-center gap-3 shadow-2xl warning-slide-in ${alert.level === 'warning'
                            ? 'bg-red-500/10 border-red-500/30 text-red-400'
                            : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        }`}
                >
                    <alert.icon className={`w-4 h-4 flex-shrink-0 ${alert.level === 'warning' ? 'warning-flash' : ''}`} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em] leading-tight">{alert.message}</span>
                </div>
            ))}
        </div>
    );
};

export default WarningSystem;
