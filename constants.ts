
import { EngineConfig, RocketVehicle, RocketEngine } from './types';

export const INITIAL_CONFIG: EngineConfig = {
  inletGeometry: 'Axisymmetric',
  inletDuctLength: 45,
  boundaryLayerBleed: true,
  variableInletGuideVanes: 0,

  compressorStages: 12,
  bladePitch: 15,
  variableStatorVanes: true,
  rotorDiskMaterial: 'Nickel-Alloy',
  bleedValvePosition: 0,
  tipClearance: 0.5,

  injectorCount: 18,
  linerType: 'Annular',
  fuelManifoldPressure: 450,
  airSwirlerIntensity: 70,
  dilutionHoleRatio: 30,

  hpBladeCooling: true,
  lpBladeMaterial: 'Monocrystal',
  statorVaneCooling: true,
  diskCoolingFlow: 15,

  nozzleType: 'Convergent-Divergent',
  afterburnerActive: false,
  thrustReverserDeployed: false,
  flameHolderType: 'V-Gutter',

  controlLogic: 'FADEC',
  labyrinthSealType: 'Step',
  pistonStrokeLength: 85,

  altitude: 30000,
  angleOfAttack: 2,
};

export const PART_COLORS = {
  Intake: '#38bdf8',
  Compressor: '#94a3b8',
  Combustor: '#f87171',
  Turbine: '#fbbf24',
  Exhaust: '#818cf8',
  Afterburner: '#f43f5e',
  Systems: '#10b981'
};

/* ====================================================================
   ROCKET ENGINE DEFINITIONS — Comprehensive Library
   ==================================================================== */

// SpaceX Engines
const MERLIN_1D: RocketEngine = {
  name: 'Merlin 1D', propellant: 'LOX/RP-1',
  thrustSL: 845_000, thrustVac: 981_000, ispSL: 282, ispVac: 311,
  massFlow: 306, chamberPressure: 9.7, engineMass: 470, nozzleRatio: 16,
  throttleable: true, minThrottle: 0.57, restartable: true, costPerUnit: 1_000_000,
};

const MERLIN_1D_VAC: RocketEngine = {
  name: 'Merlin 1D Vac', propellant: 'LOX/RP-1',
  thrustSL: 0, thrustVac: 981_000, ispSL: 0, ispVac: 348,
  massFlow: 287, chamberPressure: 9.7, engineMass: 500, nozzleRatio: 165,
  throttleable: true, minThrottle: 0.60, restartable: true, costPerUnit: 1_200_000,
};

const RAPTOR_V2: RocketEngine = {
  name: 'Raptor V2', propellant: 'LOX/CH4',
  thrustSL: 2_256_000, thrustVac: 2_500_000, ispSL: 327, ispVac: 363,
  massFlow: 703, chamberPressure: 35.0, engineMass: 1_600, nozzleRatio: 40,
  throttleable: true, minThrottle: 0.40, restartable: true, costPerUnit: 250_000,
};

const RAPTOR_VAC: RocketEngine = {
  name: 'Raptor Vacuum', propellant: 'LOX/CH4',
  thrustSL: 0, thrustVac: 2_700_000, ispSL: 0, ispVac: 380,
  massFlow: 724, chamberPressure: 35.0, engineMass: 1_700, nozzleRatio: 80,
  throttleable: true, minThrottle: 0.40, restartable: true, costPerUnit: 300_000,
};

// NASA / Historic
const F1_ENGINE: RocketEngine = {
  name: 'F-1', propellant: 'LOX/RP-1',
  thrustSL: 6_770_000, thrustVac: 7_770_000, ispSL: 263, ispVac: 304,
  massFlow: 2_625, chamberPressure: 7.0, engineMass: 8_400, nozzleRatio: 16,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 30_000_000,
};

const J2_ENGINE: RocketEngine = {
  name: 'J-2', propellant: 'LOX/LH2',
  thrustSL: 0, thrustVac: 1_033_000, ispSL: 200, ispVac: 421,
  massFlow: 250, chamberPressure: 5.26, engineMass: 1_788, nozzleRatio: 27.5,
  throttleable: false, minThrottle: 1.0, restartable: true, costPerUnit: 15_000_000,
};

const RS25: RocketEngine = {
  name: 'RS-25', propellant: 'LOX/LH2',
  thrustSL: 1_860_000, thrustVac: 2_279_000, ispSL: 366, ispVac: 452,
  massFlow: 514, chamberPressure: 20.6, engineMass: 3_527, nozzleRatio: 69,
  throttleable: true, minThrottle: 0.67, restartable: false, costPerUnit: 40_000_000,
};

const RL10: RocketEngine = {
  name: 'RL-10C', propellant: 'LOX/LH2',
  thrustSL: 0, thrustVac: 110_000, ispSL: 0, ispVac: 453,
  massFlow: 24.8, chamberPressure: 4.4, engineMass: 277, nozzleRatio: 130,
  throttleable: false, minThrottle: 1.0, restartable: true, costPerUnit: 10_000_000,
};

// ULA Engines
const BE4: RocketEngine = {
  name: 'BE-4', propellant: 'LOX/CH4',
  thrustSL: 2_400_000, thrustVac: 2_670_000, ispSL: 310, ispVac: 340,
  massFlow: 800, chamberPressure: 13.4, engineMass: 2_500, nozzleRatio: 35,
  throttleable: true, minThrottle: 0.65, restartable: true, costPerUnit: 7_000_000,
};

// Aerojet Rocketdyne
const RS68A: RocketEngine = {
  name: 'RS-68A', propellant: 'LOX/LH2',
  thrustSL: 3_137_000, thrustVac: 3_560_000, ispSL: 357, ispVac: 412,
  massFlow: 881, chamberPressure: 10.3, engineMass: 6_696, nozzleRatio: 21.5,
  throttleable: true, minThrottle: 0.57, restartable: false, costPerUnit: 20_000_000,
};

const RD180: RocketEngine = {
  name: 'RD-180', propellant: 'LOX/RP-1',
  thrustSL: 3_830_000, thrustVac: 4_150_000, ispSL: 311, ispVac: 338,
  massFlow: 1_254, chamberPressure: 25.7, engineMass: 5_480, nozzleRatio: 36.87,
  throttleable: true, minThrottle: 0.47, restartable: false, costPerUnit: 10_000_000,
};

// European
const VULCAIN2: RocketEngine = {
  name: 'Vulcain 2', propellant: 'LOX/LH2',
  thrustSL: 960_000, thrustVac: 1_359_000, ispSL: 318, ispVac: 431,
  massFlow: 321, chamberPressure: 11.5, engineMass: 2_100, nozzleRatio: 58.5,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 12_000_000,
};

const VINCI: RocketEngine = {
  name: 'Vinci', propellant: 'LOX/LH2',
  thrustSL: 0, thrustVac: 180_000, ispSL: 0, ispVac: 457,
  massFlow: 40, chamberPressure: 6.1, engineMass: 550, nozzleRatio: 240,
  throttleable: false, minThrottle: 1.0, restartable: true, costPerUnit: 8_000_000,
};

const P241_SRB: RocketEngine = {
  name: 'EAP P241', propellant: 'HTPB/AP',
  thrustSL: 6_470_000, thrustVac: 7_080_000, ispSL: 262, ispVac: 286,
  massFlow: 2_517, chamberPressure: 6.0, engineMass: 38_000, nozzleRatio: 10.36,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 28_000_000,
};

// Russian
const RD107A: RocketEngine = {
  name: 'RD-107A', propellant: 'LOX/RP-1',
  thrustSL: 838_000, thrustVac: 1_021_000, ispSL: 263, ispVac: 320,
  massFlow: 325, chamberPressure: 5.85, engineMass: 1_190, nozzleRatio: 18.9,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 3_000_000,
};

const RD108A: RocketEngine = {
  name: 'RD-108A', propellant: 'LOX/RP-1',
  thrustSL: 792_000, thrustVac: 990_000, ispSL: 257, ispVac: 320,
  massFlow: 315, chamberPressure: 5.85, engineMass: 1_275, nozzleRatio: 18.9,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 3_500_000,
};

const RD0110: RocketEngine = {
  name: 'RD-0110', propellant: 'LOX/RP-1',
  thrustSL: 0, thrustVac: 298_000, ispSL: 0, ispVac: 326,
  massFlow: 93, chamberPressure: 6.8, engineMass: 408, nozzleRatio: 49.33,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 2_000_000,
};

// Rocket Lab
const RUTHERFORD: RocketEngine = {
  name: 'Rutherford', propellant: 'LOX/RP-1',
  thrustSL: 24_900, thrustVac: 25_800, ispSL: 303, ispVac: 343,
  massFlow: 8.4, chamberPressure: 1.2, engineMass: 35, nozzleRatio: 12,
  throttleable: true, minThrottle: 0.50, restartable: false, costPerUnit: 35_000,
};

const RUTHERFORD_VAC: RocketEngine = {
  name: 'Rutherford Vac', propellant: 'LOX/RP-1',
  thrustSL: 0, thrustVac: 25_800, ispSL: 0, ispVac: 343,
  massFlow: 7.7, chamberPressure: 1.2, engineMass: 40, nozzleRatio: 100,
  throttleable: true, minThrottle: 0.50, restartable: true, costPerUnit: 40_000,
};

// Blue Origin
const BE3U: RocketEngine = {
  name: 'BE-3U', propellant: 'LOX/LH2',
  thrustSL: 0, thrustVac: 710_000, ispSL: 0, ispVac: 446,
  massFlow: 162, chamberPressure: 9.7, engineMass: 830, nozzleRatio: 120,
  throttleable: true, minThrottle: 0.30, restartable: true, costPerUnit: 8_000_000,
};

// Chinese
const YF100: RocketEngine = {
  name: 'YF-100', propellant: 'LOX/RP-1',
  thrustSL: 1_200_000, thrustVac: 1_340_000, ispSL: 300, ispVac: 335,
  massFlow: 408, chamberPressure: 18.0, engineMass: 1_600, nozzleRatio: 26,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 4_000_000,
};

const YF77: RocketEngine = {
  name: 'YF-77', propellant: 'LOX/LH2',
  thrustSL: 510_000, thrustVac: 700_000, ispSL: 310, ispVac: 430,
  massFlow: 166, chamberPressure: 10.2, engineMass: 3_000, nozzleRatio: 49,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 5_000_000,
};

// Indian
const VIKAS: RocketEngine = {
  name: 'Vikas', propellant: 'N2O4/UDMH',
  thrustSL: 680_000, thrustVac: 766_000, ispSL: 255, ispVac: 293,
  massFlow: 266, chamberPressure: 5.85, engineMass: 900, nozzleRatio: 14,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 1_500_000,
};

const S139_SRB: RocketEngine = {
  name: 'S139 SRB', propellant: 'HTPB/AP',
  thrustSL: 4_860_000, thrustVac: 5_150_000, ispSL: 237, ispVac: 262,
  massFlow: 2_005, chamberPressure: 5.5, engineMass: 30_200, nozzleRatio: 8,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 2_200_000,
};

// SLS SRBs
const SRB_5SEG: RocketEngine = {
  name: 'SRB 5-Seg', propellant: 'HTPB/AP',
  thrustSL: 16_000_000, thrustVac: 17_600_000, ispSL: 245, ispVac: 269,
  massFlow: 6_653, chamberPressure: 6.2, engineMass: 86_000, nozzleRatio: 7.72,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 50_000_000,
};

const GEM63XL: RocketEngine = {
  name: 'GEM 63XL', propellant: 'HTPB/AP',
  thrustSL: 1_660_000, thrustVac: 1_810_000, ispSL: 245, ispVac: 267,
  massFlow: 691, chamberPressure: 6.7, engineMass: 4_900, nozzleRatio: 12,
  throttleable: false, minThrottle: 1.0, restartable: false, costPerUnit: 5_000_000,
};

/* ====================================================================
   PROPELLANT COSTS — USD per kg
   ==================================================================== */
export const PROPELLANT_COSTS: Record<string, number> = {
  'LOX/RP-1': 0.30,
  'LOX/LH2': 3.50,
  'LOX/CH4': 0.20,
  'Solid': 20.00,
  'HTPB/AP': 20.00,
  'N2O4/UDMH': 15.00,
  'LOX/Ethanol': 0.80,
  'Hydrazine': 30.00,
};

/* ====================================================================
   ROCKET VEHICLE PRESETS — 14 Vehicles
   ==================================================================== */

export const FALCON_9: RocketVehicle = {
  name: 'Falcon 9 Block 5',
  preset: 'falcon9',
  operator: 'SpaceX', country: '🇺🇸 USA',
  description: 'World\'s most-flown orbital rocket. Partially reusable with propulsive booster landing. Backbone of commercial launch market.',
  bodyDiameter: 3.7, noseCone: 'Ogive',
  payloadMass: 22_800, fairingMass: 1_900, targetOrbit: 200,
  launchCostUSD: 67_000_000, reusable: true, firstFlight: '2018', successRate: 0.99,
  stages: [
    { name: 'S1 — Booster', engine: MERLIN_1D, engineCount: 9, dryMass: 25_600, fuelMass: 411_000, diameter: 3.7, length: 42.6, separationAlt: 0, hasGrid: true, hasLegs: true },
    { name: 'S2 — Upper Stage', engine: MERLIN_1D_VAC, engineCount: 1, dryMass: 4_000, fuelMass: 107_500, diameter: 3.7, length: 13.8, separationAlt: 0 },
  ],
};

export const FALCON_HEAVY: RocketVehicle = {
  name: 'Falcon Heavy',
  preset: 'falconHeavy',
  operator: 'SpaceX', country: '🇺🇸 USA',
  description: 'World\'s most powerful operational rocket. Three Falcon 9 booster cores strapped together with a shared upper stage. Reusable side boosters.',
  bodyDiameter: 3.7, noseCone: 'Ogive',
  payloadMass: 63_800, fairingMass: 1_900, targetOrbit: 200,
  launchCostUSD: 97_000_000, reusable: true, firstFlight: '2018', successRate: 1.0,
  stages: [
    { name: 'S1 — Center Core + 2 Boosters', engine: MERLIN_1D, engineCount: 27, dryMass: 76_800, fuelMass: 1_233_000, diameter: 3.7, length: 42.6, separationAlt: 0, hasGrid: true, hasLegs: true },
    { name: 'S2 — Upper Stage', engine: MERLIN_1D_VAC, engineCount: 1, dryMass: 4_000, fuelMass: 107_500, diameter: 3.7, length: 13.8, separationAlt: 0 },
  ],
};

export const SATURN_V: RocketVehicle = {
  name: 'Saturn V',
  preset: 'saturnV',
  operator: 'NASA', country: '🇺🇸 USA',
  description: 'Legendary super-heavy lift vehicle that carried Apollo astronauts to the Moon. The largest rocket ever successfully flown (1967-1973).',
  bodyDiameter: 10.1, noseCone: 'Conical',
  payloadMass: 48_600, fairingMass: 4_200, targetOrbit: 185,
  launchCostUSD: 1_490_000_000, reusable: false, firstFlight: '1967', successRate: 0.92,
  stages: [
    { name: 'S-IC — First Stage', engine: F1_ENGINE, engineCount: 5, dryMass: 130_000, fuelMass: 2_160_000, diameter: 10.1, length: 42.1, separationAlt: 0 },
    { name: 'S-II — Second Stage', engine: J2_ENGINE, engineCount: 5, dryMass: 36_000, fuelMass: 451_000, diameter: 10.1, length: 24.9, separationAlt: 0 },
    { name: 'S-IVB — Third Stage', engine: J2_ENGINE, engineCount: 1, dryMass: 12_000, fuelMass: 107_000, diameter: 6.6, length: 17.9, separationAlt: 0 },
  ],
};

export const STARSHIP: RocketVehicle = {
  name: 'Starship + Super Heavy',
  preset: 'starship',
  operator: 'SpaceX', country: '🇺🇸 USA',
  description: 'Fully reusable super-heavy-lift system for Earth orbit, Moon, and Mars. In-orbit refueling capability. Designed for 100+ ton payloads.',
  bodyDiameter: 9.0, noseCone: 'Ogive',
  payloadMass: 100_000, fairingMass: 0, targetOrbit: 200,
  launchCostUSD: 10_000_000, reusable: true, firstFlight: '2023', successRate: 0.60,
  stages: [
    { name: 'Super Heavy Booster', engine: RAPTOR_V2, engineCount: 33, dryMass: 200_000, fuelMass: 3_400_000, diameter: 9.0, length: 71.0, separationAlt: 0, hasGrid: true },
    { name: 'Starship — Upper Stage', engine: RAPTOR_VAC, engineCount: 6, dryMass: 100_000, fuelMass: 1_200_000, diameter: 9.0, length: 50.0, separationAlt: 0 },
  ],
};

export const ATLAS_V: RocketVehicle = {
  name: 'Atlas V 551',
  preset: 'atlasV',
  operator: 'ULA', country: '🇺🇸 USA',
  description: 'Highly reliable expendable medium-lift rocket. Uses Russian RD-180 first-stage engine. Over 100 consecutive successful flights.',
  bodyDiameter: 3.81, noseCone: 'Ogive',
  payloadMass: 18_850, fairingMass: 2_487, targetOrbit: 200,
  launchCostUSD: 153_000_000, reusable: false, firstFlight: '2002', successRate: 0.99,
  stages: [
    { name: 'CCB + 5 SRBs', engine: RD180, engineCount: 1, dryMass: 21_000, fuelMass: 284_000, diameter: 3.81, length: 32.46, separationAlt: 0 },
    { name: 'Centaur III', engine: RL10, engineCount: 1, dryMass: 2_247, fuelMass: 20_830, diameter: 3.05, length: 12.68, separationAlt: 0 },
  ],
};

export const DELTA_IV_HEAVY: RocketVehicle = {
  name: 'Delta IV Heavy',
  preset: 'deltaIV',
  operator: 'ULA', country: '🇺🇸 USA',
  description: 'Formerly the most powerful US rocket. Three Common Booster Cores with RS-68A engines. Retired in 2024 after classified NRO missions.',
  bodyDiameter: 5.0, noseCone: 'Ogive',
  payloadMass: 28_790, fairingMass: 3_100, targetOrbit: 200,
  launchCostUSD: 350_000_000, reusable: false, firstFlight: '2004', successRate: 0.93,
  stages: [
    { name: 'CBC Triple Core', engine: RS68A, engineCount: 3, dryMass: 78_000, fuelMass: 627_000, diameter: 5.0, length: 40.8, separationAlt: 0 },
    { name: 'DCSS Upper Stage', engine: RL10, engineCount: 1, dryMass: 3_490, fuelMass: 27_200, diameter: 5.0, length: 13.7, separationAlt: 0 },
  ],
};

export const ELECTRON: RocketVehicle = {
  name: 'Electron',
  preset: 'electron',
  operator: 'Rocket Lab', country: '🇳🇿 NZ / 🇺🇸 USA',
  description: 'Small-lift orbital rocket. First to use electric-pump-fed engines. Partially reusable via helicopter mid-air catch. Dedicated small-sat launcher.',
  bodyDiameter: 1.2, noseCone: 'Von Kármán',
  payloadMass: 300, fairingMass: 50, targetOrbit: 500,
  launchCostUSD: 7_500_000, reusable: true, firstFlight: '2017', successRate: 0.92,
  stages: [
    { name: 'Stage 1', engine: RUTHERFORD, engineCount: 9, dryMass: 950, fuelMass: 9_250, diameter: 1.2, length: 12.0, separationAlt: 0 },
    { name: 'Stage 2', engine: RUTHERFORD_VAC, engineCount: 1, dryMass: 250, fuelMass: 2_150, diameter: 1.2, length: 3.0, separationAlt: 0 },
  ],
};

export const ARIANE_5: RocketVehicle = {
  name: 'Ariane 5 ECA',
  preset: 'ariane5',
  operator: 'Arianespace', country: '🇪🇺 EU / 🇫🇷 France',
  description: 'European heavy-lift workhorse. Dual-manifest GEO launcher with solid boosters and cryogenic core. Launched JWST. Retired 2023 after 117 flights.',
  bodyDiameter: 5.4, noseCone: 'Ogive',
  payloadMass: 21_000, fairingMass: 2_700, targetOrbit: 200,
  launchCostUSD: 178_000_000, reusable: false, firstFlight: '1996', successRate: 0.95,
  stages: [
    { name: 'EPC Core + 2 EAPs', engine: VULCAIN2, engineCount: 1, dryMass: 14_700, fuelMass: 175_000, diameter: 5.4, length: 30.5, separationAlt: 0 },
    { name: 'ESC-A Upper Stage', engine: VINCI, engineCount: 1, dryMass: 4_540, fuelMass: 14_900, diameter: 5.4, length: 4.71, separationAlt: 0 },
  ],
};

export const SOYUZ_2: RocketVehicle = {
  name: 'Soyuz-2.1b',
  preset: 'soyuz',
  operator: 'Roscosmos', country: '🇷🇺 Russia',
  description: 'Descendant of the R-7 — world\'s first ICBM and orbital rocket. Most launched rocket family in history (1900+ flights). Workhorse of ISS crew rotation.',
  bodyDiameter: 2.95, noseCone: 'Ogive',
  payloadMass: 8_200, fairingMass: 1_700, targetOrbit: 200,
  launchCostUSD: 48_500_000, reusable: false, firstFlight: '2006', successRate: 0.97,
  stages: [
    { name: 'Boosters + Core (Blok-A/B/V/G/D)', engine: RD107A, engineCount: 4, dryMass: 11_000, fuelMass: 156_000, diameter: 2.95, length: 19.6, separationAlt: 0 },
    { name: 'Core Sustainer (Blok-A)', engine: RD108A, engineCount: 1, dryMass: 6_545, fuelMass: 90_000, diameter: 2.95, length: 27.1, separationAlt: 0 },
    { name: 'Upper Stage (Blok-I)', engine: RD0110, engineCount: 1, dryMass: 2_355, fuelMass: 25_400, diameter: 2.66, length: 6.7, separationAlt: 0 },
  ],
};

export const SLS_BLOCK_1: RocketVehicle = {
  name: 'SLS Block 1',
  preset: 'sls',
  operator: 'NASA', country: '🇺🇸 USA',
  description: 'NASA\'s Space Launch System for Artemis Moon missions. Uses shuttle-heritage RS-25 engines and 5-segment SRBs. Most powerful rocket flying today.',
  bodyDiameter: 8.4, noseCone: 'Ogive',
  payloadMass: 95_000, fairingMass: 8_000, targetOrbit: 200,
  launchCostUSD: 2_200_000_000, reusable: false, firstFlight: '2022', successRate: 1.0,
  stages: [
    { name: 'Core Stage + 2 SRBs', engine: RS25, engineCount: 4, dryMass: 85_270, fuelMass: 979_452, diameter: 8.4, length: 64.6, separationAlt: 0 },
    { name: 'ICPS Upper Stage', engine: RL10, engineCount: 1, dryMass: 3_490, fuelMass: 27_200, diameter: 5.0, length: 13.7, separationAlt: 0 },
  ],
};

export const NEW_GLENN: RocketVehicle = {
  name: 'New Glenn',
  preset: 'newGlenn',
  operator: 'Blue Origin', country: '🇺🇸 USA',
  description: 'Blue Origin\'s orbital heavy-lift rocket. Reusable first stage with BE-4 methalox engines. Designed for 45+ ton payloads to LEO.',
  bodyDiameter: 7.0, noseCone: 'Ogive',
  payloadMass: 45_000, fairingMass: 5_000, targetOrbit: 200,
  launchCostUSD: 68_000_000, reusable: true, firstFlight: '2025', successRate: 0.50,
  stages: [
    { name: 'First Stage', engine: BE4, engineCount: 7, dryMass: 55_000, fuelMass: 730_000, diameter: 7.0, length: 57.0, separationAlt: 0, hasGrid: false, hasLegs: true },
    { name: 'Second Stage', engine: BE3U, engineCount: 2, dryMass: 8_000, fuelMass: 78_000, diameter: 7.0, length: 16.0, separationAlt: 0 },
  ],
};

export const LONG_MARCH_5: RocketVehicle = {
  name: 'Long March 5',
  preset: 'longMarch5',
  operator: 'CASC', country: '🇨🇳 China',
  description: 'China\'s most powerful rocket. Used for Tianwen-1 Mars mission, Chang\'e-5 lunar sample return, and Tiangong space station modules.',
  bodyDiameter: 5.0, noseCone: 'Ogive',
  payloadMass: 25_000, fairingMass: 3_200, targetOrbit: 200,
  launchCostUSD: 70_000_000, reusable: false, firstFlight: '2016', successRate: 0.88,
  stages: [
    { name: 'Core + 4 Boosters', engine: YF100, engineCount: 8, dryMass: 46_000, fuelMass: 556_000, diameter: 5.0, length: 33.2, separationAlt: 0 },
    { name: 'Second Stage', engine: YF77, engineCount: 2, dryMass: 6_200, fuelMass: 46_000, diameter: 5.0, length: 12.4, separationAlt: 0 },
  ],
};

export const PSLV: RocketVehicle = {
  name: 'PSLV-XL',
  preset: 'pslv',
  operator: 'ISRO', country: '🇮🇳 India',
  description: 'India\'s reliable polar orbital launcher. Launched Chandrayaan-1 (Moon) and Mangalyaan (Mars). Known for record-breaking 104 satellites in one flight.',
  bodyDiameter: 2.8, noseCone: 'Ogive',
  payloadMass: 3_800, fairingMass: 1_100, targetOrbit: 600,
  launchCostUSD: 21_000_000, reusable: false, firstFlight: '1993', successRate: 0.94,
  stages: [
    { name: 'PS1 Core + 6 SRBs', engine: S139_SRB, engineCount: 1, dryMass: 31_400, fuelMass: 138_000, diameter: 2.8, length: 20.3, separationAlt: 0 },
    { name: 'PS2 Vikas', engine: VIKAS, engineCount: 1, dryMass: 5_300, fuelMass: 41_500, diameter: 2.8, length: 12.8, separationAlt: 0 },
  ],
};

export const VULCAN_CENTAUR: RocketVehicle = {
  name: 'Vulcan Centaur',
  preset: 'vulcan',
  operator: 'ULA', country: '🇺🇸 USA',
  description: 'ULA\'s next-gen launch vehicle replacing Atlas V and Delta IV. BE-4 methalox engines with Centaur V upper stage. First flight Jan 2024.',
  bodyDiameter: 5.4, noseCone: 'Ogive',
  payloadMass: 27_200, fairingMass: 3_100, targetOrbit: 200,
  launchCostUSD: 110_000_000, reusable: false, firstFlight: '2024', successRate: 1.0,
  stages: [
    { name: 'Booster + 2 GEM63XL', engine: BE4, engineCount: 2, dryMass: 18_000, fuelMass: 256_000, diameter: 5.4, length: 32.5, separationAlt: 0 },
    { name: 'Centaur V', engine: RL10, engineCount: 2, dryMass: 3_400, fuelMass: 54_000, diameter: 5.4, length: 12.7, separationAlt: 0 },
  ],
};

/* ====================================================================
   PRESET REGISTRY
   ==================================================================== */

export const ROCKET_PRESETS: Record<string, RocketVehicle> = {
  falcon9: FALCON_9,
  falconHeavy: FALCON_HEAVY,
  saturnV: SATURN_V,
  starship: STARSHIP,
  atlasV: ATLAS_V,
  deltaIV: DELTA_IV_HEAVY,
  electron: ELECTRON,
  ariane5: ARIANE_5,
  soyuz: SOYUZ_2,
  sls: SLS_BLOCK_1,
  newGlenn: NEW_GLENN,
  longMarch5: LONG_MARCH_5,
  pslv: PSLV,
  vulcan: VULCAN_CENTAUR,
};

/* ====================================================================
   ENGINE CATALOG — All available engines for wizard selection
   ==================================================================== */
export const ENGINE_CATALOG: RocketEngine[] = [
  MERLIN_1D, MERLIN_1D_VAC, RAPTOR_V2, RAPTOR_VAC,
  F1_ENGINE, J2_ENGINE, RS25, RL10, BE4, BE3U,
  RS68A, RD180, RD107A, RD108A, RD0110,
  VULCAIN2, VINCI, P241_SRB,
  RUTHERFORD, RUTHERFORD_VAC,
  YF100, YF77, VIKAS, S139_SRB, SRB_5SEG, GEM63XL,
];

