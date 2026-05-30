import { TelemetryState, EventLogItem } from '../types';
import { DollarSign, Cpu, ListCollapse, RefreshCw, Trash2 } from 'lucide-react';

interface RightSidebarProps {
  state: TelemetryState;
  clearLogs: () => void;
  systemBrightness: number;
}

export function RightSidebar({ state, clearLogs, systemBrightness }: RightSidebarProps) {
  // Translate VRAM History array into a simple responsive SVG polyline path
  const svgWidth = 280;
  const svgHeight = 65;
  
  const points = state.vramHistory
    .map((val, index) => {
      const x = (index / (state.vramHistory.length - 1)) * svgWidth;
      // scale percentage relative to RTX 5090 vramTotal (32GB)
      const pct = (val / state.vramTotal) * 100;
      const y = svgHeight - (pct / 100) * svgHeight + 2;
      return `${x},${y}`;
    })
    .join(' ');

  const costPercentage = (state.dailyApiCost / state.dailyApiCostLimit) * 100;

  return (
    <aside className="w-full xl:w-80 bg-cyber-card border-l border-cyber-border/40 p-3 flex flex-col gap-3 select-none font-mono" style={{ opacity: systemBrightness / 100 }} id="sidebar-right">
      {/* 1. RTX 5090 GPU Telemetry & VRAM Tracker */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none flex-1 flex flex-col justify-between" id="gpu-telemetry">
        <div>
          <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-purple flex items-center justify-between border-b border-cyber-border pb-1.5 mb-1.5">
            <div className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyber-purple animate-pulse" />
              NVIDIA RTX 5090 OVERCLOCK
            </div>
            <span className="text-[11px] font-mono text-cyber-purple font-bold">{state.vramUsed.toFixed(1)} GB</span>
          </h3>
          <p className="text-[9px] font-mono text-slate-500">GDDR7 Frame Buffer Limit: {state.vramTotal} GB // PCIe 5.0</p>
        </div>

        {/* VRAM allocation visualizer path chart */}
        <div className="bg-[#020204] border border-cyber-border rounded-none p-1 my-2.5 relative overflow-hidden flex items-center justify-center">
          {/* Grid lines */}
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-3 pointer-events-none opacity-[0.03]">
            {[...Array(18)].map((_, i) => (
              <div key={i} className="border-t border-l border-white"></div>
            ))}
          </div>

          <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none" className="overflow-visible">
            {/* Gradient fill */}
            <defs>
              <linearGradient id="vramGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#bc13fe" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#bc13fe" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`M0,${svgHeight} L${points} L${svgWidth},${svgHeight} Z`}
              fill="url(#vramGrad)"
            />
            {/* The line */}
            <polyline
              fill="none"
              stroke="#bc13fe"
              strokeWidth="2"
              points={points}
              className="drop-shadow-[0_0_4px_rgba(188,19,254,0.5)]"
            />
          </svg>
        </div>

        {/* Status markers & Temperatures */}
        <div className="grid grid-cols-3 gap-1 text-center font-mono text-[9px] text-slate-400">
          <div className="bg-[#020204] py-1 rounded-none border border-cyber-border">
            <div>GPU TEMP</div>
            <div className="text-white font-bold mt-0.5">58.2°C</div>
          </div>
          <div className="bg-[#020204] py-1 rounded-none border border-cyber-border">
            <div>FAN SPEED</div>
            <div className="text-white font-bold mt-0.5">42.5%</div>
          </div>
          <div className="bg-[#020204] py-1 rounded-none border border-cyber-border">
            <div>PWR LIMIT</div>
            <div className="text-cyber-orange font-bold mt-0.5">450W</div>
          </div>
        </div>
      </div>

      {/* 2. Daily Cost Widget */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none" id="cost-telemetry">
        <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-purple flex items-center justify-between border-b border-cyber-border pb-1.5 mb-2">
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-cyber-green" />
            API CALL RESOURCE COST
          </div>
          <span className="text-[9px] font-mono text-slate-500">DAILY RESOURCE</span>
        </h3>

        <div className="space-y-1.5">
          <div className="flex justify-between items-baseline font-mono">
            <span className="text-[10px] text-slate-400">TODAY'S ACCUMULATED:</span>
            <span className="text-md font-bold text-white">
              ${state.dailyApiCost.toFixed(2)}
              <span className="text-[10px] font-normal text-slate-400"> / ${state.dailyApiCostLimit.toFixed(2)}</span>
            </span>
          </div>

          <div className="w-full bg-[#020204] h-2 rounded-none border border-cyber-border overflow-hidden flex">
            <div
              className={`h-full transition-all duration-1000 ${
                costPercentage > 85 ? 'bg-cyber-red animate-pulse' : 'bg-gradient-to-r from-[#00ff9d] to-[#00f3ff]'
              }`}
              style={{ width: `${Math.min(100, costPercentage)}%` }}
            />
          </div>

          <div className="flex justify-between text-[8px] font-mono text-slate-500 leading-none">
            <span>Reset Cycle: 12h</span>
            <span>Billing: PROX_RESTIC_LIVE</span>
          </div>
        </div>
      </div>

      {/* 3. Event Logger Panel */}
      <div className="border border-cyber-border bg-cyber-bg/50 p-3 rounded-none h-[220px] flex flex-col overflow-hidden" id="event-logger">
        <div className="flex items-center justify-between border-b border-cyber-border pb-1.5 mb-2">
          <h3 className="text-xs font-mono font-bold tracking-wider text-cyber-purple flex items-center gap-1.5">
            <ListCollapse className="w-3.5 h-3.5 text-cyber-purple" />
            ACTIVE EVENT MONITOR
          </h3>
          <button
            onClick={clearLogs}
            className="p-1 rounded-none bg-[#020204] hover:bg-[#ff003c22] hover:text-cyber-red border border-cyber-border text-slate-400 cursor-pointer self-center"
            title="Clear Log Index"
            id="btn-clear-logs"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Scrollable event lists */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 font-mono text-[9px] leading-tight">
          {state.events.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-600 italic">
              NO PENDING EVENT MESSAGES
            </div>
          ) : (
            state.events.map((evt) => {
              // Color class helper
              let badgeColor = 'text-cyber-cyan bg-[#00f3ff0a] border-cyber-cyan/35';
              let textStyle = 'text-slate-300';
              if (evt.type === 'warning') {
                badgeColor = 'text-cyber-orange bg-[#ff8c000d] border-cyber-orange/45 border';
                textStyle = 'text-cyber-orange';
              } else if (evt.type === 'alert') {
                badgeColor = 'text-cyber-red bg-[#ff003c0d] border-cyber-red/50 border animate-pulse font-bold';
                textStyle = 'text-cyber-red font-bold';
              } else if (evt.type === 'success') {
                badgeColor = 'text-cyber-green bg-[#00ff9d0d] border-cyber-green/45 border';
                textStyle = 'text-cyber-green';
              }

              // Extract just time portion
              const clockTime = evt.timestamp.split('T')[1]?.substring(0, 8) || evt.timestamp;

              return (
                <div key={evt.id} className="border-b border-[#00f3ff0c] pb-1.5 text-wrap">
                  <div className="flex items-center gap-1.5 mb-0.5 justify-between">
                    <span className="text-[8px] text-slate-500">{clockTime}</span>
                    <span className={`px-1 rounded-none text-[8.5px] font-bold border ${badgeColor}`}>
                      {evt.source.toUpperCase()}
                    </span>
                  </div>
                  <p className={`${textStyle} text-wrap break-all`}>{evt.message}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
