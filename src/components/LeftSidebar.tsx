import { TelemetryState } from '../types';
import { Database, HardDrive, Cpu, Terminal, Layers } from 'lucide-react';

interface LeftSidebarProps {
  state: TelemetryState;
  systemBrightness: number;
}

export function LeftSidebar({ state, systemBrightness }: LeftSidebarProps) {
  // Translate CPU History array into a simple responsive SVG polyline path
  const svgWidth = 280;
  const svgHeight = 65;
  const maxVal = 100;

  const points = state.cpuHistory
    .map((val, index) => {
      const x = (index / (state.cpuHistory.length - 1)) * svgWidth;
      // invert scale so 100 is at top
      const y = svgHeight - (val / maxVal) * svgHeight + 2;
      return `${x},${y}`;
    })
    .join(' ');

  const diskUsedGb = state.diskTotalGb - state.diskFreeGb;
  const diskPercentage = (diskUsedGb / state.diskTotalGb) * 100;

  return (
    <aside className="w-full xl:w-80 bg-cyber-card border-r border-cyber-border/40 p-3 flex flex-col gap-3 select-none font-mono" style={{ opacity: systemBrightness / 100 }} id="sidebar-left">
      {/* 1. Device Hardware Diagnostics */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none relative" id="hw-diagnostics">
        <div className="absolute top-0 right-3 text-[8px] font-mono text-cyber-green bg-[#00ff9d11] px-1.5 py-0.5 rounded-b border-x border-b border-cyber-green/45">
          ONLINE
        </div>
        
        <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-cyan flex items-center gap-1.5 border-b border-cyber-border pb-1.5 mb-2">
          <Terminal className="w-3.5 h-3.5 text-cyber-cyan" />
          HARDWARE REGISTERED
        </h3>

        <div className="space-y-1 font-mono text-[10px] text-slate-400">
          <div className="flex justify-between">
            <span>DEVICE ID:</span>
            <span className="text-white font-bold">XK-80-80410</span>
          </div>
          <div className="flex justify-between">
            <span>FIRMWARE:</span>
            <span className="text-white">v3.42 [USB HID]</span>
          </div>
          <div className="flex justify-between">
            <span>GRID MATRIX:</span>
            <span className="text-white font-bold">10 x 8 keys</span>
          </div>
          <div className="flex justify-between">
            <span>POLLING BYTES:</span>
            <span className="text-cyber-cyan">1000Hz (1ms)</span>
          </div>
          <div className="flex justify-between">
            <span>BACKLIGHT:</span>
            <span className="text-cyber-purple">Cyan/Magenta LED</span>
          </div>
        </div>
      </div>

      {/* 2. Docker Container State health metrics */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none" id="container-telemetry">
        <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-cyan flex items-center justify-between border-b border-cyber-border pb-1.5 mb-2">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyber-purple" />
            VIRTUAL CONTAINER LAB
          </div>
          <span className="text-[9px] font-mono font-bold text-slate-500">PROX STATE</span>
        </h3>

        <div className="grid grid-cols-2 gap-2 pb-2">
          <div className="bg-[#020204] rounded-none border border-cyber-border p-1.5 text-center">
            <div className="text-[9px] text-slate-400 font-mono">ACTIVE SECTORS</div>
            <div className="text-lg font-mono font-bold text-cyber-purple mt-0.5">
              {state.activeContainers} <span className="text-[9px] text-slate-500 font-normal">/ 10</span>
            </div>
          </div>
          <div className="bg-[#020204] rounded-none border border-cyber-border p-1.5 text-center">
            <div className="text-[9px] text-slate-400 font-mono">RESTIC SAVE</div>
            <div className="text-lg font-mono font-bold text-cyber-green mt-0.5">
              {state.totalBackups} <span className="text-[9px] text-slate-500 font-normal">snaps</span>
            </div>
          </div>
        </div>

        {/* Dynamic Uptime Meter */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-slate-400">SERVER UP-TIME</span>
            <span className="text-white font-bold">{state.uptime}</span>
          </div>
          {/* Uptime continuous progress representation */}
          <div className="w-full bg-[#020204] rounded-none h-1 overflow-hidden border border-cyber-border">
            <div className="bg-cyber-cyan h-full w-[85%] animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* 3. Live CPU Telemetry Trends */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none flex-1 flex flex-col justify-between" id="cpu-telemetry">
        <div>
          <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-cyan flex items-center justify-between border-b border-cyber-border pb-1.5 mb-1.5">
            <div className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyber-cyan" />
              AMD EPYC CORE CLUSTER
            </div>
            <span className="text-[11px] font-mono text-cyber-cyan font-bold">{state.cpuLoad}%</span>
          </h3>
          <p className="text-[9px] font-mono text-slate-500">History Interval: 1.5s // Max Load</p>
        </div>

        {/* Core CPU SVG trendline chart */}
        <div className="bg-[#020204] border border-cyber-border rounded-none p-1 my-2.5 relative overflow-hidden flex items-center justify-center">
          {/* Grid lines representing tech dashboard */}
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-3 pointer-events-none opacity-[0.03]">
            {[...Array(18)].map((_, i) => (
              <div key={i} className="border-t border-l border-white"></div>
            ))}
          </div>

          <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none" className="overflow-visible">
            {/* Gradient fill */}
            <defs>
              <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#00f3ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`M0,${svgHeight} L${points} L${svgWidth},${svgHeight} Z`}
              fill="url(#cpuGrad)"
            />
            {/* The line */}
            <polyline
              fill="none"
              stroke="#00f3ff"
              strokeWidth="2"
              points={points}
              className="drop-shadow-[0_0_4px_rgba(0,243,255,0.5)]"
            />
          </svg>
        </div>

        {/* Load breakdown bars */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>THREAD POOL A (0-31)</span>
            <span className="text-white font-bold">{(state.cpuLoad * 0.9).toFixed(0)}%</span>
          </div>
          <div className="w-full bg-[#020204] rounded-none h-1.5 overflow-hidden flex border border-cyber-border">
            <div className="bg-cyber-cyan h-full transition-all duration-1000" style={{ width: `${state.cpuLoad * 0.9}%` }}></div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>THREAD POOL B (32-64)</span>
            <span className="text-white font-bold">{(state.cpuLoad * 1.1).toFixed(0)}%</span>
          </div>
          <div className="w-full bg-[#020204] rounded-none h-1.5 overflow-hidden flex border border-cyber-border">
            <div className="bg-cyber-purple h-full transition-all duration-1000" style={{ width: `${Math.min(100, state.cpuLoad * 1.1)}%` }}></div>
          </div>
        </div>
      </div>

      {/* 4. Disk Storage Indicators */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none" id="disk-telemetry">
        <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-cyan flex items-center justify-between border-b border-cyber-border pb-1.5 mb-2">
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-cyber-cyan" />
            ZFS STRIPE RAID STORAGE
          </div>
          <span className="text-[9px] font-mono text-slate-500">SYS_SATA</span>
        </h3>

        <div className="space-y-1.5 font-mono text-[11px] text-slate-300">
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>TOTAL POOL SIZE:</span>
            <span>{state.diskTotalGb / 1024} TiB</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span>USED: <span className="text-white font-bold">{(diskUsedGb / 1024).toFixed(1)} TiB</span></span>
            <span>FREE: <span className="text-cyber-green font-bold">{(state.diskFreeGb / 1024).toFixed(1)} TiB</span></span>
          </div>
          
          {/* Block segment volume simulation graph */}
          <div className="grid grid-cols-12 gap-1 rounded-none bg-[#020204] p-1 border border-cyber-border mt-1.5">
            {[...Array(24)].map((_, i) => {
              const active = (i / 24) * 100 < diskPercentage;
              return (
                <div
                  key={i}
                  className={`h-2.5 rounded-none transition-all duration-500 ${
                    active 
                      ? i > 18 
                        ? 'bg-cyber-red shadow-sm' 
                        : 'bg-cyber-cyan shadow-sm'
                      : 'bg-cyber-card border border-cyber-border/40'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[8px] text-slate-500 mt-1 uppercase">
            <span>Sector A-L6</span>
            <span>SCRUB SUCCESSFUL [24H Checks]</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
