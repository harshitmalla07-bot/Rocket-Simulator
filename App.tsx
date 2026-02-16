
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Maximize, Minimize, Terminal, Wind, Activity, Zap, Rocket, Play, Pause, RotateCcw, SkipForward, BarChart3 } from 'lucide-react';
import { EngineConfig, PerformanceMetrics, RocketVehicle, LaunchSimState } from './types';
import { INITIAL_CONFIG, FALCON_9 } from './constants';
import { simulateLaunch } from './rocketPhysics';
import EngineVisualizer from './components/EngineVisualizer';
import SidebarControls from './components/SidebarControls';
import MetricsGrid from './components/MetricsGrid';
import BootSequence from './components/BootSequence';
import StarfieldBg from './components/StarfieldBg';
import WarningSystem from './components/WarningSystem';
import StatusBar from './components/StatusBar';
import KeyboardHelp from './components/KeyboardHelp';
import { ToastProvider, useToast } from './components/ToastSystem';
import RocketBuilder from './components/RocketBuilder';
import RocketVisualizer from './components/RocketVisualizer';
import TrajectoryChart from './components/TrajectoryChart';
import LaunchMetrics from './components/LaunchMetrics';
import DeltaVBudget from './components/DeltaVBudget';
import CostBudget from './components/CostBudget';
import MissionSummary from './components/MissionSummary';

/* ===== Inner app wrapped by ToastProvider ===== */
const AppInner: React.FC = () => {
  /* ---------- Common State ---------- */
  const [appMode, setAppMode] = useState<'engine' | 'launch'>('engine');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [booted, setBooted] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const { addToast } = useToast();
  const lastMouseUpdate = useRef(0);

  /* ---------- Engine Lab State ---------- */
  const [config, setConfig] = useState<EngineConfig>(INITIAL_CONFIG);
  const [isSimulating, setIsSimulating] = useState(true);
  const [viewMode, setViewMode] = useState<'engine' | 'aero'>('engine');

  /* ---------- Launch Sim State ---------- */
  const [vehicle, setVehicle] = useState<RocketVehicle>({ ...FALCON_9 });
  const [simState, setSimState] = useState<LaunchSimState | null>(null);
  const [playbackIdx, setPlaybackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const playbackRef = useRef<number>(0);

  /* ---------- Mouse Throttle ---------- */
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = performance.now();
    if (now - lastMouseUpdate.current < 50) return;
    lastMouseUpdate.current = now;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    setMousePos({ x, y });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(e => console.error(e));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(e => console.error(e));
      setIsFullscreen(false);
    }
  }, []);

  /* ---------- Launch Simulation ---------- */
  const runSimulation = useCallback(() => {
    const result = simulateLaunch(vehicle);
    setSimState(result);
    setPlaybackIdx(0);
    setIsPlaying(true);
    setShowSummary(false);
    addToast('success', `Launch simulation complete — ${result.trajectory.length} data points`);
  }, [vehicle, addToast]);

  const skipToEnd = useCallback(() => {
    if (!simState) return;
    setPlaybackIdx(simState.trajectory.length - 1);
    setIsPlaying(false);
    setShowSummary(true);
  }, [simState]);

  // Playback animation
  useEffect(() => {
    if (!isPlaying || !simState) return;
    const maxIdx = simState.trajectory.length - 1;

    const tick = () => {
      setPlaybackIdx(prev => {
        if (prev >= maxIdx) {
          setIsPlaying(false);
          return maxIdx;
        }
        return prev + 1;
      });
      playbackRef.current = requestAnimationFrame(tick);
    };

    // Use a slower interval for smooth playback
    const interval = setInterval(() => {
      setPlaybackIdx(prev => {
        if (prev >= maxIdx) {
          setIsPlaying(false);
          setShowSummary(true);
          clearInterval(interval);
          return maxIdx;
        }
        return prev + 1;
      });
    }, 40); // ~25fps playback

    return () => clearInterval(interval);
  }, [isPlaying, simState]);

  const currentPoint = simState?.trajectory[playbackIdx] ?? null;

  /* ---------- Keyboard Shortcuts ---------- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          if (appMode === 'engine') {
            setIsSimulating(prev => {
              const next = !prev;
              addToast(next ? 'success' : 'info', next ? 'Core ignition — systems online' : 'Core shutdown initiated');
              return next;
            });
          } else {
            if (simState) {
              setIsPlaying(prev => !prev);
            } else {
              runSimulation();
            }
          }
          break;
        case 'l':
          setAppMode(prev => {
            const next = prev === 'engine' ? 'launch' : 'engine';
            addToast('info', next === 'launch' ? 'Launch Sim mode' : 'Engine Lab mode');
            return next;
          });
          break;
        case 'e':
          if (appMode === 'engine') { setViewMode('engine'); addToast('info', 'Engine view active'); }
          break;
        case 'a':
          if (appMode === 'engine') { setViewMode('aero'); addToast('info', 'Aerodynamic view active'); }
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'b':
          if (appMode === 'engine') {
            setConfig(prev => {
              const next = !prev.afterburnerActive;
              addToast(next ? 'warning' : 'info', next ? 'Afterburner ignited' : 'Afterburner deactivated');
              return { ...prev, afterburnerActive: next };
            });
          }
          break;
        case 'r':
          if (appMode === 'engine') {
            setConfig(prev => {
              const next = !prev.thrustReverserDeployed;
              addToast(next ? 'warning' : 'info', next ? 'Thrust reverser deployed' : 'Thrust reverser stowed');
              return { ...prev, thrustReverserDeployed: next };
            });
          }
          break;
        case '?':
          setShowHelp(prev => !prev);
          break;
        case 'escape':
          setShowHelp(false);
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [addToast, toggleFullscreen, appMode, simState, runSimulation, skipToEnd]);

  /* ---------- Engine Metrics ---------- */
  const metrics = useMemo<PerformanceMetrics>(() => {
    if (!isSimulating) return { thrust: 0, fuelFlow: 0, egt: 25, efficiency: 0, pressureRatio: 1, sfc: 0, coreTemp: 25, machNumber: 0, airDensity: 1.225 };

    const altitudeKm = config.altitude / 3280.84;
    const airDensity = 1.225 * Math.exp(-altitudeKm / 8.5);
    const temperatureK = Math.max(216.65, 288.15 - 6.5 * altitudeKm);
    const speedOfSound = 20.05 * Math.sqrt(temperatureK);

    const inletFactor = config.inletGeometry === 'TwoDimensional' ? 1.08 : 1.0;
    const compressorFactor = (config.compressorStages / 12) * (1 - config.tipClearance / 5);
    const densityFactor = airDensity / 1.225;

    const thrust = Math.round(42000 * inletFactor * compressorFactor * (config.afterburnerActive ? 1.6 : 1.0) * densityFactor);
    const fuelFlow = Math.round(2400 * compressorFactor * (config.afterburnerActive ? 2.8 : 1.0) * densityFactor);
    const egt = Math.round(620 + (config.compressorStages * 18) + (config.afterburnerActive ? 950 : 0));
    const efficiency = 0.44 + (config.hpBladeCooling ? 0.04 : 0) - (config.afterburnerActive ? 0.22 : 0);
    const sfc = fuelFlow / (thrust || 1);
    const machNumber = Math.min(3.2, (Math.sqrt(thrust / (0.5 * airDensity * 12)) || 0) / speedOfSound);

    return { thrust, fuelFlow, egt, efficiency, pressureRatio: 22 + (config.compressorStages * 2.5), sfc, coreTemp: egt - 180, machNumber, airDensity };
  }, [config, isSimulating]);

  /* ---------- Boot Gate ---------- */
  if (!booted) {
    return <BootSequence onComplete={() => setBooted(true)} />;
  }

  return (
    <div
      className="flex flex-col h-screen w-full bg-[#030712] text-slate-200 overflow-hidden font-sans selection:bg-sky-500/40"
      onMouseMove={handleMouseMove}
    >
      {/* Subtle background gradient */}
      <div className="fixed inset-0 pointer-events-none z-[1]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.03)_0%,transparent_50%)]" />
      </div>

      {/* ===== HEADER ===== */}
      <header className="fixed top-0 left-0 right-0 h-12 bg-black/80 backdrop-blur-2xl border-b border-white/[0.06] z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-5">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white/80" />
            </div>
            <span className="text-[13px] font-semibold text-white tracking-tight">
              AeroSim <span className="text-white/50">Pro</span>
            </span>
          </div>

          {/* App Mode Toggle — Apple segmented control */}
          <nav className="flex h-8 bg-white/[0.06] p-[3px] rounded-lg">
            <button
              onClick={() => { setAppMode('engine'); addToast('info', 'Engine Lab'); }}
              className={`px-4 rounded-md text-[11px] font-medium transition-all duration-200 flex items-center gap-1.5 ${appMode === 'engine' ? 'bg-white/[0.12] text-white shadow-sm' : 'text-white/40 hover:text-white/70'}`}
            >
              <Terminal className="w-3 h-3" /> Engine Lab
            </button>
            <button
              onClick={() => { setAppMode('launch'); addToast('info', 'Launch Sim'); }}
              className={`px-4 rounded-md text-[11px] font-medium transition-all duration-200 flex items-center gap-1.5 ${appMode === 'launch' ? 'bg-white/[0.12] text-white shadow-sm' : 'text-white/40 hover:text-white/70'}`}
            >
              <Rocket className="w-3 h-3" /> Launch Sim
            </button>
          </nav>

          {/* Engine sub-mode (only in engine mode) */}
          {appMode === 'engine' && (
            <nav className="flex h-7 bg-white/[0.04] p-[2px] rounded-md">
              <button
                onClick={() => { setViewMode('engine'); }}
                className={`px-3 rounded text-[10px] font-medium transition-all ${viewMode === 'engine' ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
              >
                Engine
              </button>
              <button
                onClick={() => { setViewMode('aero'); }}
                className={`px-3 rounded text-[10px] font-medium transition-all ${viewMode === 'aero' ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
              >
                Aero
              </button>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {/* Status indicator */}
          <div className="flex items-center gap-2 mr-1">
            <span className={`w-1.5 h-1.5 rounded-full ${appMode === 'engine'
              ? (isSimulating ? 'bg-green-400' : 'bg-white/20')
              : (isPlaying ? 'bg-orange-400 animate-pulse' : (simState ? 'bg-green-400' : 'bg-white/20'))
              }`} />
            <span className="text-[11px] text-white/40 font-medium">
              {appMode === 'engine'
                ? (isSimulating ? 'Online' : 'Offline')
                : (isPlaying ? 'Running' : (simState ? 'Complete' : 'Ready'))
              }
            </span>
          </div>

          <button onClick={() => setShowHelp(true)} className="w-7 h-7 rounded-lg bg-white/[0.04] text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all flex items-center justify-center" title="Keyboard shortcuts">
            <span className="text-[11px] font-medium">?</span>
          </button>

          <button onClick={toggleFullscreen} className="w-7 h-7 rounded-lg bg-white/[0.04] text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all flex items-center justify-center">
            {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
          </button>

          {/* Main Action Button */}
          {appMode === 'engine' ? (
            <button
              onClick={() => {
                setIsSimulating(!isSimulating);
                addToast(isSimulating ? 'info' : 'success', isSimulating ? 'Core shutdown' : 'Core ignition');
              }}
              className={`px-5 py-1.5 text-[11px] font-semibold rounded-full transition-all duration-200 ${isSimulating
                ? 'bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white'
                : 'bg-green-500/15 text-green-400 hover:bg-green-500 hover:text-white'
                }`}
            >
              {isSimulating ? 'Shutdown' : 'Ignition'}
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              {simState && (
                <>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-7 h-7 rounded-lg bg-white/[0.04] text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all flex items-center justify-center"
                    title={isPlaying ? 'Pause' : 'Resume'}
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={skipToEnd}
                    className="w-7 h-7 rounded-lg bg-white/[0.04] text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all flex items-center justify-center"
                    title="Skip to end"
                  >
                    <SkipForward className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setShowSummary(true)}
                    className="w-7 h-7 rounded-lg bg-white/[0.04] text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all flex items-center justify-center"
                    title="Mission Report"
                  >
                    <BarChart3 className="w-3 h-3" />
                  </button>
                </>
              )}
              <button
                onClick={runSimulation}
                className="px-5 py-1.5 text-[11px] font-semibold rounded-full bg-orange-500/15 text-orange-400 hover:bg-orange-500 hover:text-white transition-all duration-200"
              >
                {simState ? 'Re-Launch' : 'Launch'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ===== MAIN LAYOUT ===== */}
      <div className="flex flex-1 pt-12 pb-0 h-full relative z-10">

        {/* === ENGINE LAB MODE === */}
        {appMode === 'engine' ? (
          <>
            <SidebarControls config={config} onChange={(newCfg) => setConfig(prev => ({ ...prev, ...newCfg }))} />
            <main className="flex-1 flex flex-col relative">
              <div className="flex-1 relative flex flex-col overflow-hidden">
                <EngineVisualizer config={config} metrics={metrics} isSimulating={isSimulating} viewMode={viewMode} mousePos={mousePos} />

                {/* Telemetry Overlay */}
                <div className="absolute top-6 left-6 pointer-events-none">
                  <div className="p-5 bg-black/60 backdrop-blur-2xl rounded-2xl border border-white/[0.06]">
                    <div className="flex items-center gap-2.5 mb-4">
                      <Activity className="w-4 h-4 text-white/40" />
                      <div>
                        <span className="text-[11px] font-semibold text-white/70 block">
                          {viewMode === 'engine' ? 'Vector Thrust' : 'Flight Mach'}
                        </span>
                        <span className="text-[10px] text-white/30">Live Telemetry</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-semibold tracking-tight text-white tabular-nums">
                        {viewMode === 'engine' ? metrics.thrust.toLocaleString() : metrics.machNumber.toFixed(3)}
                      </span>
                      <span className="text-sm text-white/30">
                        {viewMode === 'engine' ? 'lbf' : 'Mach'}
                      </span>
                    </div>
                    <div className="flex gap-5 mt-3 pt-3 border-t border-white/[0.06]">
                      <div><span className="text-[10px] text-white/30 block mb-0.5">EGT</span><span className="text-[13px] font-mono font-medium text-orange-400">{metrics.egt}°C</span></div>
                      <div><span className="text-[10px] text-white/30 block mb-0.5">SFC</span><span className="text-[13px] font-mono font-medium text-cyan-400">{metrics.sfc.toFixed(4)}</span></div>
                      <div><span className="text-[10px] text-white/30 block mb-0.5">η</span><span className="text-[13px] font-mono font-medium text-green-400">{(metrics.efficiency * 100).toFixed(1)}%</span></div>
                    </div>
                  </div>
                </div>

                <WarningSystem metrics={metrics} isSimulating={isSimulating} />
              </div>

              <footer className="h-44 border-t border-white/[0.06] bg-[#0d0d0d] px-6 py-4 z-20">
                <MetricsGrid metrics={metrics} />
              </footer>
            </main>
          </>
        ) : (

          /* === LAUNCH SIM MODE === */
          <>
            <RocketBuilder vehicle={vehicle} onChange={setVehicle} engineConfig={config} />
            <main className="flex-1 flex flex-col relative">
              {/* Main viewport — rocket vis + trajectory side by side */}
              <div className="flex-1 flex overflow-hidden">
                {/* Rocket Schematic */}
                <div className="flex-1 relative">
                  <RocketVisualizer
                    vehicle={vehicle}
                    simState={simState}
                    currentPoint={currentPoint}
                    isRunning={isPlaying}
                  />
                </div>

                {/* Trajectory Chart (right side) */}
                <div className="w-[45%] border-l border-white/[0.06] bg-[#0d0d0d]">
                  {simState ? (
                    <div className="h-full flex flex-col">
                      <div className="flex-1 p-4">
                        <TrajectoryChart
                          trajectory={simState.trajectory}
                          stagingEvents={simState.stagingEvents}
                          maxQTime={simState.maxQTime}
                          playbackIdx={playbackIdx}
                        />
                      </div>
                      <div className="h-[120px] border-t border-white/[0.06] px-5 py-3">
                        <DeltaVBudget simState={simState} />
                      </div>
                      <div className="h-[120px] border-t border-white/[0.06] px-5 py-3">
                        <CostBudget vehicle={vehicle} />
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center max-w-[200px]">
                        <Rocket className="w-10 h-10 text-white/10 mx-auto mb-4" />
                        <p className="text-[13px] text-white/40 font-semibold">Configure & Launch</p>
                        <p className="text-[11px] text-white/20 mt-2 leading-relaxed">
                          Select a rocket preset, customize parameters, then press Launch to run the simulation.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer — Launch Metrics */}
              <footer className="h-28 border-t border-white/[0.06] bg-[#0d0d0d] px-4 py-2 z-20">
                <LaunchMetrics
                  point={currentPoint}
                  maxQ={simState?.maxQ ?? 0}
                  elapsedTime={simState?.elapsedTime ?? 0}
                />
              </footer>
            </main>
          </>
        )}
      </div>

      {/* Status Bar */}
      <StatusBar metrics={metrics} config={config} isSimulating={isSimulating} viewMode={viewMode} />

      {/* Mission Summary Overlay */}
      {showSummary && simState && appMode === 'launch' && (
        <MissionSummary simState={simState} vehicle={vehicle} onDismiss={() => setShowSummary(false)} />
      )}

      {/* Keyboard Help Overlay */}
      <KeyboardHelp isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
};

/* ===== Root App with Toast Provider ===== */
const App: React.FC = () => (
  <ToastProvider>
    <AppInner />
  </ToastProvider>
);

export default App;
