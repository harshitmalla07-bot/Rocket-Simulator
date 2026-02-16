
export type InletGeometry = 'Axisymmetric' | 'TwoDimensional' | 'Pitot';
export type NozzleMode = 'Convergent' | 'Convergent-Divergent' | 'Variable';
export type ControlLogic = 'FADEC' | 'Hydromechanical' | 'Manual-Override';

export interface EngineConfig {
  // Inlet System
  inletGeometry: InletGeometry;
  inletDuctLength: number; // 0-100%
  boundaryLayerBleed: boolean;
  variableInletGuideVanes: number; // angle -30 to +30

  // Compressor System
  compressorStages: number;
  bladePitch: number; // angle
  variableStatorVanes: boolean;
  rotorDiskMaterial: 'Titanium' | 'Steel' | 'Nickel-Alloy';
  bleedValvePosition: number; // 0-100% open
  tipClearance: number; // mm

  // Combustion System
  injectorCount: number;
  linerType: 'Annular' | 'Can-Annular' | 'Cannular';
  fuelManifoldPressure: number;
  airSwirlerIntensity: number;
  dilutionHoleRatio: number;

  // Turbine System
  hpBladeCooling: boolean;
  lpBladeMaterial: 'Monocrystal' | 'Polycrystal';
  statorVaneCooling: boolean;
  diskCoolingFlow: number;

  // Exhaust & Afterburner
  nozzleType: NozzleMode;
  afterburnerActive: boolean;
  thrustReverserDeployed: boolean;
  flameHolderType: 'V-Gutter' | 'Radial';

  // Control & Seals
  controlLogic: ControlLogic;
  labyrinthSealType: 'Step' | 'Straight';
  pistonStrokeLength: number;

  // Aerodynamics
  altitude: number; // feet
  angleOfAttack: number; // degrees
}

export interface PerformanceMetrics {
  thrust: number;
  fuelFlow: number;
  egt: number;
  efficiency: number;
  pressureRatio: number;
  sfc: number;
  coreTemp: number;
  machNumber: number;
  airDensity: number;
}

/* ====================================================================
   ROCKET LAUNCH DYNAMICS TYPES
   ==================================================================== */

export type PropellantType = 'LOX/RP-1' | 'LOX/LH2' | 'LOX/CH4' | 'Solid' | 'N2O4/UDMH' | 'LOX/Ethanol' | 'HTPB/AP' | 'Hydrazine';
export type NoseConeShape = 'Ogive' | 'Von Kármán' | 'Conical' | 'Blunted-Cone' | 'Bi-Conic';
export type RocketPreset = 'falcon9' | 'falconHeavy' | 'saturnV' | 'starship' | 'atlasV' | 'deltaIV' | 'electron' | 'ariane5' | 'soyuz' | 'sls' | 'newGlenn' | 'longMarch5' | 'pslv' | 'vulcan' | 'custom';
export type LaunchPhase = 'pre-launch' | 'liftoff' | 'max-q' | 'staging' | 'coast' | 'meco' | 'orbit' | 'failed';

export interface RocketEngine {
  name: string;
  propellant: PropellantType;
  thrustSL: number;       // Sea-level thrust per engine (N)
  thrustVac: number;      // Vacuum thrust per engine (N)
  ispSL: number;          // Sea-level specific impulse (s)
  ispVac: number;         // Vacuum specific impulse (s)
  massFlow: number;       // kg/s per engine
  chamberPressure: number; // MPa
  engineMass: number;     // kg per engine
  nozzleRatio: number;    // expansion ratio
  throttleable: boolean;
  minThrottle: number;    // 0-1 fraction
  restartable: boolean;
  costPerUnit: number;    // USD per engine
}

export interface RocketStage {
  name: string;
  engine: RocketEngine;
  engineCount: number;
  dryMass: number;        // structural mass kg
  fuelMass: number;       // propellant mass kg
  diameter: number;       // m
  length: number;         // m
  separationAlt: number;  // target separation altitude (m) — 0 = burn to depletion
  hasGrid?: boolean;      // grid fins for reentry
  hasLegs?: boolean;      // landing legs
}

export interface RocketVehicle {
  name: string;
  preset: RocketPreset;
  stages: RocketStage[];
  payloadMass: number;     // kg
  fairingMass: number;     // kg
  noseCone: NoseConeShape;
  bodyDiameter: number;    // m (max)
  targetOrbit: number;     // km altitude
  description: string;
  // Cost data
  operator: string;
  country: string;
  launchCostUSD: number;   // total launch cost USD
  reusable: boolean;
  firstFlight: string;     // year
  successRate: number;     // 0-1
}

export interface CostBreakdown {
  hardware: number;        // vehicle hardware cost
  fuel: number;            // propellant cost
  operations: number;      // ground ops, range, tracking
  insurance: number;       // launch insurance
  overhead: number;        // integration, testing
  total: number;
  costPerKg: number;       // $/kg to orbit
}

export interface TrajectoryPoint {
  t: number;             // time (s)
  alt: number;           // altitude (m)
  vel: number;           // velocity (m/s)
  acc: number;           // acceleration (m/s²)
  mass: number;          // total mass (kg)
  drag: number;          // drag force (N)
  mach: number;          // Mach number
  dynPressure: number;   // dynamic pressure (Pa)
  downrange: number;     // downrange distance (m)
  gForce: number;        // g-load
  thrust: number;        // current thrust (N)
  fuelPct: number;       // fuel remaining fraction 0-1
  activeStage: number;   // which stage is firing
  phase: LaunchPhase;
}

export interface LaunchSimState {
  vehicle: RocketVehicle;
  trajectory: TrajectoryPoint[];
  status: 'idle' | 'running' | 'paused' | 'complete';
  elapsedTime: number;
  currentPoint: TrajectoryPoint | null;
  maxQ: number;           // Pa
  maxQTime: number;       // s
  stagingEvents: { time: number; altitude: number; stage: number }[];
  totalDeltaV: number;    // m/s
  deltavPerStage: number[];
  gravityLoss: number;    // m/s
  dragLoss: number;       // m/s
  orbitalVelocity: number; // m/s needed
  orbitAchieved: boolean;
}
