
import React, { useMemo } from 'react';
import { RocketVehicle, CostBreakdown } from '../types';
import { PROPELLANT_COSTS } from '../constants';
import { DollarSign, BarChart3, TrendingDown, Shield, Wrench, Fuel } from 'lucide-react';

interface CostBudgetProps {
    vehicle: RocketVehicle;
}

function computeCosts(vehicle: RocketVehicle): CostBreakdown {
    let hardware = 0;
    let fuelCost = 0;
    for (const stage of vehicle.stages) {
        hardware += stage.engine.costPerUnit * stage.engineCount;
        const propCost = PROPELLANT_COSTS[stage.engine.propellant] ?? 1;
        fuelCost += stage.fuelMass * propCost;
    }
    if (vehicle.reusable) hardware *= 0.15;

    const operations = vehicle.launchCostUSD * 0.15;
    const insurance = vehicle.launchCostUSD * 0.05;
    const overhead = vehicle.launchCostUSD * 0.08;
    const total = hardware + fuelCost + operations + insurance + overhead;
    const costPerKg = vehicle.payloadMass > 0 ? total / vehicle.payloadMass : 0;

    return { hardware, fuel: fuelCost, operations, insurance, overhead, total, costPerKg };
}

function formatUSD(n: number): string {
    if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
    return `$${Math.round(n)}`;
}

const CostBar: React.FC<{ label: string; value: number; total: number; icon: React.ElementType }> = ({ label, value, total, icon: Icon }) => {
    const pct = total > 0 ? (value / total) * 100 : 0;
    return (
        <div className="flex items-center gap-3 py-1.5">
            <Icon className="w-3 h-3 flex-shrink-0 text-white/20" />
            <span className="text-[10px] text-white/30 w-20 flex-shrink-0">{label}</span>
            <div className="flex-1 h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700 bg-white/20" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] font-mono font-medium text-white/60 w-16 text-right">{formatUSD(value)}</span>
        </div>
    );
};

const CostBudget: React.FC<CostBudgetProps> = ({ vehicle }) => {
    const costs = useMemo(() => computeCosts(vehicle), [vehicle]);

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-white/25" />
                    <span className="text-[11px] font-medium text-white/40">Launch Cost Estimate</span>
                </div>
                <div className="text-right">
                    <span className="text-lg font-semibold text-white">{formatUSD(costs.total)}</span>
                    <span className="text-[10px] text-white/20 block">Total Launch Cost</span>
                </div>
            </div>

            <div className="flex-1">
                <CostBar label="Hardware" value={costs.hardware} total={costs.total} icon={Wrench} />
                <CostBar label="Propellant" value={costs.fuel} total={costs.total} icon={Fuel} />
                <CostBar label="Operations" value={costs.operations} total={costs.total} icon={BarChart3} />
                <CostBar label="Insurance" value={costs.insurance} total={costs.total} icon={Shield} />
                <CostBar label="Overhead" value={costs.overhead} total={costs.total} icon={TrendingDown} />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] mt-1">
                <div>
                    <span className="text-[10px] text-white/20 block">Cost per kg</span>
                    <span className="text-[13px] font-mono font-medium text-green-400">{formatUSD(costs.costPerKg)}/kg</span>
                </div>
                <div className="text-right">
                    <span className="text-[10px] text-white/20 block">Market Price</span>
                    <span className="text-[13px] font-mono font-medium text-white">{formatUSD(vehicle.launchCostUSD)}</span>
                </div>
                {vehicle.reusable && (
                    <div className="px-2 py-1 rounded-full bg-green-500/10">
                        <span className="text-[10px] font-medium text-green-400">♻ Reusable</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CostBudget;
