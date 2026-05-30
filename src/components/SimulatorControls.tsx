import { ProfileMode, TelemetryState } from '../types';
import { ToggleLeft, ToggleRight, AlertOctagon, HelpCircle, HardDrive, MicOff, Sun, Activity, Zap } from 'lucide-react';

interface SimulatorControlsProps {
  mode: ProfileMode;
  state: TelemetryState;
  setMode: (mode: ProfileMode) => void;
  triggerBackupSimulator: () => void;
  toggleVoiceSimulator: () => void;
  triggerNemoTaskSimulator: () => void;
  degradeContainersSimulator: () => void;
  resetAllSimulators: () => void;
  systemBrightness: number;
  setSystemBrightness: (val: number) => void;
}

export function SimulatorControls({
  mode,
  state,
  setMode,
  triggerBackupSimulator,
  toggleVoiceSimulator,
  triggerNemoTaskSimulator,
  degradeContainersSimulator,
  resetAllSimulators,
  systemBrightness,
  setSystemBrightness
}: SimulatorControlsProps) {
  
  return (
    <footer className="bg-cyber-card border-t border-cyber-border p-3 select-none font-mono" id="simulator-controls">
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        {/* Module Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-cyber-border pb-2.5">
          <div>
            <h2 className="text-xs font-mono font-bold tracking-widest text-cyber-cyan flex items-center gap-1.5 uppercase italic">
              <Zap className="w-4 h-4 text-cyber-orange animate-pulse" />
              Interactive Hardware Simulator Control Center
            </h2>
            <p className="text-[9px] font-mono text-slate-500 mt-0.5">
              Click these controls to simulate external hardware events and trigger system-wide dynamic grid changes and layouts on-screen.
            </p>
          </div>
          
          {/* Quick Stats Summary badges */}
          <div className="flex flex-wrap gap-1.5 text-[9px] font-mono font-bold text-slate-400">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#020204] border border-cyber-border">
              MODE: <span className="text-cyber-cyan font-bold uppercase">{mode}</span>
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#020204] border border-cyber-border">
              RESTIC: <span className={state.resticStatus === 'running' ? 'text-cyber-orange' : 'text-slate-400'}>{state.resticStatus.toUpperCase()}</span>
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#020204] border border-cyber-border">
              VOICE: <span className={state.voiceActive ? 'text-cyber-red' : 'text-slate-400'}>{state.voiceActive ? 'RECORDING' : 'OFF'}</span>
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#020204] border border-cyber-border">
              NEMO: <span className={state.nemoStatus === 'awaiting_approval' ? 'text-cyber-red animate-pulse' : 'text-slate-400'}>{state.nemoStatus.toUpperCase()}</span>
            </span>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Col 1: Restic Sim */}
          <div className="bg-cyber-bg/40 border border-cyber-border p-2.5 rounded-none flex flex-col justify-between">
            <div className="mb-2.5">
              <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-0.5">RESTIC BACKUP PROCESS</span>
              <h4 className="text-[11px] font-bold text-white uppercase italic">S3 Snapshot Sync</h4>
              <p className="text-[9px] text-slate-400 mt-1 font-mono leading-normal">
                Starts an incremental file-system snapshot. Watching key row 2 ("RESTIC RUN") will pulse with percentage gauges in real-time.
              </p>
            </div>
            <button
              onClick={triggerBackupSimulator}
              disabled={state.resticStatus === 'running'}
              className={`w-full py-1.5 px-2.5 rounded-none text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all text-white cursor-pointer ${
                state.resticStatus === 'running'
                  ? 'bg-cyber-card text-slate-500 cursor-not-allowed border border-cyber-border/40'
                  : 'bg-[#00f3ff1a] border border-cyber-cyan/50 text-cyber-cyan hover:bg-[#00f3ff2a] glow-blue'
              }`}
              id="sim-trigger-backup"
            >
              <HardDrive className="w-3.5 h-3.5" />
              {state.resticStatus === 'running' ? `BACKING UP (${state.resticProgress}%)` : 'START BACKUP SYNC'}
            </button>
          </div>

          {/* Col 2: Voice Dictation */}
          <div className="bg-cyber-bg/40 border border-cyber-border p-2.5 rounded-none flex flex-col justify-between">
            <div className="mb-2.5">
              <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-0.5">VOICE DICTATION SIM</span>
              <h4 className="text-[11px] font-bold text-white uppercase italic">Local STT Transcription</h4>
              <p className="text-[9px] text-slate-400 mt-1 font-mono leading-normal">
                Toggles system voice recording. Simulates a live transcription bubble on screen with real-time audio waveforms on canvas.
              </p>
            </div>
            <button
              onClick={toggleVoiceSimulator}
              className={`w-full py-1.5 px-2.5 rounded-none text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                state.voiceActive
                  ? 'bg-[#ff003c2a] border border-cyber-red text-cyber-red animate-pulse'
                  : 'bg-[#bc13fe1a] border border-cyber-purple/50 text-cyber-purple hover:bg-[#bc13fe2a] glow-purple'
              }`}
              id="sim-trigger-voice"
            >
              {state.voiceActive ? <MicOff className="w-3.5 h-3.5 animate-pulse" /> : <ToggleLeft className="w-3.5 h-3.5" />}
              {state.voiceActive ? 'DEACTIVATE MIC' : 'ACTIVATE VOICE DICTATION'}
            </button>
          </div>

          {/* Col 3: Research High Alert */}
          <div className="bg-cyber-bg/40 border border-cyber-border p-2.5 rounded-none flex flex-col justify-between">
            <div className="mb-2.5">
              <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-0.5">HUMAN APPROVAL INTERLOCK</span>
              <h4 className="text-[11px] font-bold text-white uppercase italic">Nemo Root Sudo Prompt</h4>
              <p className="text-[9px] text-slate-400 mt-1 font-mono leading-normal">
                Forces a flashing central alert grid. Displays a security puzzle require key inputs and approve/reject confirmation buttons.
              </p>
            </div>
            <button
              onClick={triggerNemoTaskSimulator}
              disabled={state.nemoStatus === 'awaiting_approval'}
              className={`w-full py-1.5 px-2.5 rounded-none text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all text-white cursor-pointer ${
                state.nemoStatus === 'awaiting_approval'
                  ? 'bg-cyber-card text-slate-500 cursor-not-allowed border border-cyber-border/40'
                  : 'bg-[#ff003c1a] border border-cyber-red/50 text-cyber-red hover:bg-[#ff003c2a] glow-red animate-pulse'
              }`}
              id="sim-trigger-nemo"
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              {state.nemoStatus === 'awaiting_approval' ? 'SUDO PROMPT ENGAGED' : 'ENGAGE NEMO ALERT'}
            </button>
          </div>

          {/* Col 4: Hard reset & Environment Tweaks */}
          <div className="bg-cyber-bg/40 border border-cyber-border p-2.5 rounded-none flex flex-col justify-between">
            {/* System Brightness Control */}
            <div className="space-y-1.5 mb-1 font-mono">
              <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block">HUD TERMINAL OPTIONS</span>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-cyber-cyan" />
                  Grid Brightness:
                </span>
                <span className="text-cyber-cyan font-bold">{systemBrightness}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={systemBrightness}
                onChange={(e) => setSystemBrightness(Number(e.target.value))}
                className="w-full h-1 bg-[#020204] rounded-none appearance-none cursor-pointer border border-cyber-border"
                id="slider-brightness"
              />
            </div>

            {/* Quick action buttons */}
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              <button
                onClick={degradeContainersSimulator}
                className="py-1 px-1.5 bg-[#020204] border border-cyber-border hover:bg-[#ff003c14] hover:text-[#ff003c] hover:border-[#ff003c]/60 rounded-none text-[9px] font-mono text-slate-400 text-center cursor-pointer flex items-center justify-center gap-1"
                title="Simulate service container failure"
                id="btn-trigger-degrade"
              >
                <Activity className="w-3 h-3 text-cyber-red" />
                Degrade
              </button>
              <button
                onClick={resetAllSimulators}
                className="py-1 px-1.5 bg-[#020204] border border-cyber-border hover:bg-[#00ff9d14] hover:text-[#00ff9d] hover:border-[#00ff9d]/60 rounded-none text-[9px] font-mono text-slate-400 text-center cursor-pointer flex items-center justify-center gap-1"
                title="Restore all default metrics"
                id="btn-trigger-reset"
              >
                <HelpCircle className="w-3 h-3 text-cyber-green" />
                Restore All
              </button>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
