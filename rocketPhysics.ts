
/**
 * AeroSim Pro — Rocket Launch Physics Engine
 * 
 * Implements:
 *  - ISA atmosphere model (temperature, pressure, density vs altitude)
 *  - Cd(Mach) drag model with transonic drag rise
 *  - Thrust interpolation (sea-level → vacuum) based on ambient pressure
 *  - Euler trajectory integration with gravity turn
 *  - Staging logic (auto-separate on fuel depletion)
 *  - Tsiolkovsky Δv budget per stage
 */

import { RocketVehicle, RocketStage, TrajectoryPoint, LaunchSimState, LaunchPhase } from './types';

const G0 = 9.80665;        // m/s²
const RE = 6_371_000;      // Earth radius (m)
const P0 = 101_325;        // sea-level pressure (Pa)
const T0 = 288.15;         // sea-level temperature (K)
const RHO0 = 1.225;        // sea-level density (kg/m³)
const GAMMA = 1.4;         // ratio of specific heats
const R_AIR = 287.058;     // specific gas constant (J/(kg·K))
const V_ORBIT_LEO = 7_800; // approximate LEO orbital velocity (m/s)

/* ================================================================
   ATMOSPHERE MODEL — International Standard Atmosphere (ISA)
   ================================================================ */

export function atmosphere(altM: number) {
    // Clamp to 0-86km
    const h = Math.max(0, Math.min(altM, 86_000));

    let T: number, P: number;

    if (h < 11_000) {
        // Troposphere: lapse rate -6.5 K/km
        T = T0 - 0.0065 * h;
        P = P0 * Math.pow(T / T0, 5.2561);
    } else if (h < 20_000) {
        // Lower Stratosphere: isothermal 216.65 K
        T = 216.65;
        P = 22_632 * Math.exp(-G0 * (h - 11_000) / (R_AIR * 216.65));
    } else if (h < 32_000) {
        // Upper Stratosphere: lapse rate +1.0 K/km
        T = 216.65 + 0.001 * (h - 20_000);
        P = 5_474.9 * Math.pow(216.65 / T, 34.1632);
    } else if (h < 47_000) {
        T = 228.65 + 0.0028 * (h - 32_000);
        P = 868.02 * Math.pow(228.65 / T, 12.2009);
    } else {
        // Above 47km — exponential decay
        T = 270.65;
        P = 110.91 * Math.exp(-G0 * (h - 47_000) / (R_AIR * 270.65));
    }

    const rho = P / (R_AIR * T);
    const speedOfSound = Math.sqrt(GAMMA * R_AIR * T);

    return { T, P, rho, speedOfSound };
}

/* ================================================================
   DRAG MODEL — Cd as function of Mach number
   ================================================================ */

export function dragCoefficient(mach: number): number {
    // Subsonic base drag
    if (mach < 0.8) return 0.20;
    // Transonic drag rise
    if (mach < 1.1) return 0.20 + 0.45 * Math.pow((mach - 0.8) / 0.3, 2);
    // Supersonic
    if (mach < 2.0) return 0.65 - 0.20 * (mach - 1.1) / 0.9;
    // High supersonic
    if (mach < 5.0) return 0.45 - 0.10 * (mach - 2.0) / 3.0;
    // Hypersonic
    return 0.35;
}

/* ================================================================
   GRAVITY AT ALTITUDE
   ================================================================ */

function gravity(altM: number): number {
    return G0 * Math.pow(RE / (RE + altM), 2);
}

/* ================================================================
   REFERENCE AREA
   ================================================================ */

function referenceArea(diameterM: number): number {
    return Math.PI * Math.pow(diameterM / 2, 2);
}

/* ================================================================
   THRUST AT ALTITUDE — interpolate between SL and vacuum
   ================================================================ */

function thrustAtAlt(stage: RocketStage, ambientPressure: number): number {
    const e = stage.engine;
    const pressureRatio = Math.min(ambientPressure / P0, 1);
    // Linear interpolation: at sea level = thrustSL, at vacuum = thrustVac
    const thrustPerEngine = e.thrustVac - (e.thrustVac - e.thrustSL) * pressureRatio;
    return Math.max(0, thrustPerEngine) * stage.engineCount;
}

function ispAtAlt(stage: RocketStage, ambientPressure: number): number {
    const e = stage.engine;
    const pressureRatio = Math.min(ambientPressure / P0, 1);
    return e.ispVac - (e.ispVac - e.ispSL) * pressureRatio;
}

/* ================================================================
   DELTA-V PER STAGE — Tsiolkovsky
   ================================================================ */

export function deltaVForStage(stage: RocketStage, payloadAbove: number): number {
    const m0 = stage.dryMass + stage.fuelMass + stage.engineCount * stage.engine.engineMass + payloadAbove;
    const mf = m0 - stage.fuelMass;
    if (mf <= 0) return 0;
    return stage.engine.ispVac * G0 * Math.log(m0 / mf);
}

export function computeDeltaVBudget(vehicle: RocketVehicle): { perStage: number[]; total: number } {
    const perStage: number[] = [];
    // Start from last stage up — payload accumulates downward
    let payloadAbove = vehicle.payloadMass + vehicle.fairingMass;

    // But we compute top-down (last stage first)
    const stagesCopy = [...vehicle.stages].reverse();
    for (const stage of stagesCopy) {
        const dv = deltaVForStage(stage, payloadAbove);
        perStage.unshift(dv);
        payloadAbove += stage.dryMass + stage.fuelMass + stage.engineCount * stage.engine.engineMass;
    }

    return { perStage, total: perStage.reduce((a, b) => a + b, 0) };
}

/* ================================================================
   TOTAL VEHICLE MASS
   ================================================================ */

function vehicleMass(vehicle: RocketVehicle, fuelRemaining: number[]): number {
    let mass = vehicle.payloadMass + vehicle.fairingMass;
    for (let i = 0; i < vehicle.stages.length; i++) {
        const s = vehicle.stages[i];
        mass += s.dryMass + s.engineCount * s.engine.engineMass + fuelRemaining[i];
    }
    return mass;
}

/* ================================================================
   FULL TRAJECTORY SIMULATION
   ================================================================ */

export function simulateLaunch(vehicle: RocketVehicle): LaunchSimState {
    const dt = 0.25; // time step (s)
    const maxTime = 900; // 15 min max
    const trajectory: TrajectoryPoint[] = [];
    const stagingEvents: { time: number; altitude: number; stage: number }[] = [];

    // Fuel remaining per stage
    const fuelRemaining = vehicle.stages.map(s => s.fuelMass);
    let activeStage = 0;
    let alt = 0; // altitude (m)
    let vel = 0; // velocity (m/s)
    let downrange = 0;
    let phase: LaunchPhase = 'liftoff';
    let maxQ = 0;
    let maxQTime = 0;
    let gravityLoss = 0;
    let dragLoss = 0;
    let passedMaxQ = false;

    // Gravity turn parameters
    let pitchAngle = 90; // degrees from horizontal (90 = straight up)
    const TURN_START_VEL = 80; // m/s — start gravity turn
    const TURN_END_VEL = 1800;  // m/s — nearly horizontal by this speed

    for (let t = 0; t <= maxTime; t += dt) {
        const mass = vehicleMass(vehicle, fuelRemaining);
        const atm = atmosphere(alt);
        const g = gravity(alt);
        const mach = atm.speedOfSound > 0 ? vel / atm.speedOfSound : 0;
        const dynP = 0.5 * atm.rho * vel * vel;
        const Aref = referenceArea(vehicle.bodyDiameter);

        // Track Max-Q
        if (dynP > maxQ) {
            maxQ = dynP;
            maxQTime = t;
        } else if (dynP < maxQ * 0.8 && !passedMaxQ && t > 10) {
            passedMaxQ = true;
        }

        // Gravity turn — pitch angle decreases as velocity increases
        if (vel > TURN_START_VEL && vel < TURN_END_VEL) {
            const turnProgress = (vel - TURN_START_VEL) / (TURN_END_VEL - TURN_START_VEL);
            pitchAngle = 90 - turnProgress * 80; // 90° → 10°
        } else if (vel >= TURN_END_VEL) {
            pitchAngle = Math.max(3, pitchAngle - 0.001 * dt);
        }

        const pitchRad = (pitchAngle * Math.PI) / 180;

        // Thrust — active stage
        let thrust = 0;
        let fuelPct = 1;
        if (activeStage < vehicle.stages.length && fuelRemaining[activeStage] > 0) {
            const stage = vehicle.stages[activeStage];
            thrust = thrustAtAlt(stage, atm.P);
            const isp = ispAtAlt(stage, atm.P);
            const massFlowTotal = thrust / (isp * G0);
            const fuelUsed = massFlowTotal * dt;
            fuelRemaining[activeStage] = Math.max(0, fuelRemaining[activeStage] - fuelUsed);
            fuelPct = fuelRemaining[activeStage] / stage.fuelMass;
        } else if (activeStage < vehicle.stages.length && fuelRemaining[activeStage] <= 0) {
            // Stage separation
            stagingEvents.push({ time: t, altitude: alt, stage: activeStage });
            activeStage++;
            phase = 'staging';
            if (activeStage >= vehicle.stages.length) {
                phase = 'meco';
            }
        }

        // Drag force
        const drag = dragCoefficient(mach) * dynP * Aref;

        // Net acceleration along velocity vector
        const thrustAcc = thrust / mass;
        const dragAcc = vel > 0 ? drag / mass : 0;
        const gravAcc = g * Math.sin(pitchRad);

        const acc = thrustAcc - dragAcc - gravAcc;

        // Track losses
        gravityLoss += g * Math.sin(pitchRad) * dt;
        dragLoss += dragAcc * dt;

        // Integrate velocity and position
        vel = Math.max(0, vel + acc * dt);
        alt += vel * Math.sin(pitchRad) * dt;
        downrange += vel * Math.cos(pitchRad) * dt;

        // Determine phase
        if (t < 0.5) phase = 'liftoff';
        else if (!passedMaxQ && dynP > maxQ * 0.95) phase = 'max-q';
        else if (activeStage >= vehicle.stages.length) phase = 'meco';

        // G-force
        const gForce = (thrust - drag) / (mass * G0);

        // Record point (every 0.5s for performance)
        if (t % 0.5 < dt) {
            trajectory.push({
                t, alt, vel, acc: thrustAcc - dragAcc - gravAcc,
                mass, drag, mach, dynPressure: dynP,
                downrange, gForce: Math.abs(gForce),
                thrust, fuelPct,
                activeStage: Math.min(activeStage, vehicle.stages.length - 1),
                phase,
            });
        }

        // Check if we've reached orbit
        if (vel >= V_ORBIT_LEO && alt > 100_000) {
            phase = 'orbit';
            trajectory.push({
                t, alt, vel, acc: 0, mass, drag: 0, mach,
                dynPressure: 0, downrange, gForce: 0,
                thrust: 0, fuelPct,
                activeStage: Math.min(activeStage, vehicle.stages.length - 1),
                phase: 'orbit',
            });
            break;
        }

        // Check for failure (falling back down after engine cutoff)
        if (alt < -100 && t > 10) {
            phase = 'failed';
            break;
        }

        // If above 200km with no thrust, coast phase
        if (alt > 200_000 && thrust === 0) {
            phase = 'coast';
        }
    }

    // Delta-V budget
    const dvBudget = computeDeltaVBudget(vehicle);
    const orbitalVelocity = V_ORBIT_LEO;
    const orbitAchieved = dvBudget.total > (orbitalVelocity + gravityLoss + dragLoss) * 0.85;

    return {
        vehicle,
        trajectory,
        status: 'complete',
        elapsedTime: trajectory.length > 0 ? trajectory[trajectory.length - 1].t : 0,
        currentPoint: trajectory.length > 0 ? trajectory[trajectory.length - 1] : null,
        maxQ,
        maxQTime,
        stagingEvents,
        totalDeltaV: dvBudget.total,
        deltavPerStage: dvBudget.perStage,
        gravityLoss,
        dragLoss,
        orbitalVelocity,
        orbitAchieved,
    };
}
