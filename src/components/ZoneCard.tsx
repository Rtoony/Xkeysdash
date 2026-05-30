import React from 'react';
import { LedColor, LedBehavior } from '../types';
import { 
  ShieldAlert, 
  Activity, 
  Cpu, 
  Music, 
  Terminal, 
  Zap, 
  Database,
  Volume2,
  Lock,
  Globe,
  Radio,
  Sparkles
} from 'lucide-react';

export interface ZoneConfig {
  id: string; // e.g., "ZONE_ALPHA"
  label: string;
  sublabel: string;
  category: string;
  ledColor: LedColor;
  ledBehavior: LedBehavior;
  action: string;
  spanCols: number; // e.g. 5
  spanRows: number; // e.g. 4
  coversText: string; // e.g. "A1 to D5"
}

interface ZoneCardProps {
  key?: string;
  zone: ZoneConfig;
  onZoneClick: (zone: ZoneConfig) => void;
  isPulsing: boolean;
  onHoverStart?: (cfg: ZoneConfig, e: React.MouseEvent) => void;
  onHoverEnd?: () => void;
}

// Icon mappings for the giant macro button zones
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'MACRO_ZONE_OPS': Cpu,
  'MACRO_ZONE_AI': Sparkles,
  'MACRO_ZONE_NEMO': Terminal,
  'MACRO_ZONE_SECURITY': ShieldAlert,
  'MACRO_ZONE_SOUND': Music,
  'MACRO_ZONE_CENTRAL': Activity,
  'MACRO_ZONE_MODEL': Radio,
  'MACRO_ZONE_CONTAINER': Database,
  'MACRO_ZONE_VERIFY': Globe,
  'MACRO_ZONE_PANIC': Lock,
  'MACRO_OPS_PORTAINER': Cpu,
  'MACRO_OPS_NET': Radio,
  'MACRO_OPS_DB': Database,
  'MACRO_OPS_PANIC': ShieldAlert,
  'MACRO_SOUND': Music,
  'MACRO_GEMINI': Sparkles,
  'MACRO_VOICE': Volume2,
  'MACRO_CONTAINERS': Cpu,
  'MACRO_SIMULATOR': Zap,
  'MACRO_RESET': ShieldAlert,
};

export function ZoneCard({ 
  zone, 
  onZoneClick, 
  isPulsing, 
  onHoverStart, 
  onHoverEnd 
}: ZoneCardProps) {
  const { id, label, sublabel, category, ledColor, ledBehavior, action, spanCols, spanRows, coversText } = zone;

  const IconComponent = ICON_MAP[action] || Zap;

  // Compute LED Glow Classes
  let colorClass = 'border-cyber-border/30 bg-[#0a0a14]/65 text-slate-400 hover:border-slate-500';
  let glowAccent = '';
  let ledIndicatorColor = 'bg-slate-800';

  if (ledColor !== 'off') {
    switch (ledColor) {
      case 'blue':
      case 'cyan':
        colorClass = 'border-cyber-cyan/50 bg-gradient-to-br from-[#00f3ff0d] to-transparent text-white hover:border-cyber-cyan/90 hover:from-[#00f3ff1a]';
        glowAccent = 'glow-blue';
        ledIndicatorColor = 'bg-cyber-cyan shadow-[0_0_12px_rgba(0,243,255,0.95)]';
        break;
      case 'red':
        colorClass = 'border-cyber-red/50 bg-gradient-to-br from-[#ff003c0d] to-transparent text-white hover:border-cyber-red/90 hover:from-[#ff003c1a]';
        glowAccent = 'glow-red';
        ledIndicatorColor = 'bg-cyber-red shadow-[0_0_12px_rgba(255,0,60,0.95)]';
        break;
      case 'green':
        colorClass = 'border-cyber-green/50 bg-gradient-to-br from-[#00ff9d0d] to-transparent text-white hover:border-cyber-green/90 hover:from-[#00ff9d1a]';
        glowAccent = 'glow-green';
        ledIndicatorColor = 'bg-cyber-green shadow-[0_0_12px_rgba(0,255,157,0.95)]';
        break;
      case 'purple':
      case 'magenta':
        colorClass = 'border-cyber-purple/50 bg-gradient-to-br from-[#bc13fe0d] to-transparent text-white hover:border-cyber-purple/90 hover:from-[#bc13fe1a]';
        glowAccent = 'glow-purple';
        ledIndicatorColor = 'bg-cyber-purple shadow-[0_0_12px_rgba(188,19,254,0.95)]';
        break;
      case 'amber':
        colorClass = 'border-cyber-orange/50 bg-gradient-to-br from-[#ff8c000d] to-transparent text-white hover:border-cyber-orange/90 hover:from-[#ff8c001a]';
        glowAccent = 'glow-orange';
        ledIndicatorColor = 'bg-cyber-orange shadow-[0_0_12px_rgba(255,140,0,0.95)]';
        break;
    }
  }

  // LED Behavior animations
  let behaviorAnimClass = '';
  if (ledBehavior === 'flash') {
    behaviorAnimClass = 'animate-pulse';
  } else if (ledBehavior === 'pulse') {
    behaviorAnimClass = 'animate-[pulse_2.2s_ease-in-out_infinite]';
  }

  // Handle successful system command trigger pulse feedback
  if (isPulsing) {
    behaviorAnimClass = ''; // prevent jitter
    if (ledColor === 'blue' || ledColor === 'cyan') {
      colorClass = 'pulse-blue text-white';
      glowAccent = '';
    } else if (ledColor === 'red') {
      colorClass = 'pulse-red text-white';
      glowAccent = '';
    } else if (ledColor === 'green') {
      colorClass = 'pulse-green text-white';
      glowAccent = '';
    } else if (ledColor === 'purple' || ledColor === 'magenta') {
      colorClass = 'pulse-purple text-white';
      glowAccent = '';
    } else if (ledColor === 'amber') {
      colorClass = 'pulse-orange text-white';
      glowAccent = '';
    } else {
      colorClass = 'pulse-off text-slate-300';
      glowAccent = '';
    }
  }

  // Grid style dimensions
  const gridStyle: React.CSSProperties = {
    gridColumn: `span ${spanCols} / span ${spanCols}`,
    gridRow: `span ${spanRows} / span ${spanRows}`,
    minHeight: `${spanRows * 45}px`, // beautiful organic height
  };

  return (
    <div
      onClick={() => onZoneClick(zone)}
      onMouseEnter={(e) => {
        // Adapt standard hovered template to keep standard custom tooltip compatible
        const dummyKey = {
          id,
          row: 0,
          col: 0,
          label,
          sublabel,
          category,
          ledColor,
          ledBehavior,
          action,
          shortcut: 'TOUCH GRID MASSIVE ZONE'
        };
        onHoverStart?.(dummyKey as any, e);
      }}
      onMouseMove={(e) => {
        const dummyKey = {
          id,
          row: 0,
          col: 0,
          label,
          sublabel,
          category,
          ledColor,
          ledBehavior,
          action,
          shortcut: 'TOUCH GRID MASSIVE ZONE'
        };
        onHoverStart?.(dummyKey as any, e);
      }}
      onMouseLeave={() => onHoverEnd?.()}
      style={gridStyle}
      className={`relative rounded-none border p-4 flex flex-col justify-between cursor-pointer select-none transition-all duration-200 hover:scale-[0.98] active:scale-[0.97] shadow-xl hover:shadow-[#00f3ff0a] border-t-2 ${colorClass} ${glowAccent} ${behaviorAnimClass}`}
      id={`zonecard-${id}`}
    >
      {/* Decorative Matrix Corner Frame markers */}
      <div className="absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-white/20 pointer-events-none" />
      <div className="absolute top-1 right-1 w-2.5 h-2.5 border-t border-r border-white/20 pointer-events-none" />
      <div className="absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l border-white/20 pointer-events-none" />
      <div className="absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-white/20 pointer-events-none" />

      {/* Top Header info row */}
      <div className="flex items-center justify-between pointer-events-none border-b border-white/5 pb-2.5">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono font-black text-white/50 tracking-widest uppercase">
            {id.replace('_', ' ')}
          </span>
          <span className="text-[7.5px] font-mono font-bold text-slate-500 uppercase mt-0.5 tracking-tight">
            Category: {category}
          </span>
        </div>
        
        {/* LED Light bead */}
        <div className="flex items-center gap-1.5 bg-[#000000]/75 py-1 px-2 border border-white/5 rounded-full select-none">
          <span className="text-[7px] text-slate-500 font-mono scale-[0.9] block uppercase tracking-tighter">LED STATUS</span>
          <span className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${isPulsing ? 'scale-[1.5] ring-4 ring-white/10' : ''} ${ledIndicatorColor}`}></span>
        </div>
      </div>

      {/* Middle Core Interactive Segment with customizable Icon */}
      <div className="flex items-center gap-4 py-3.5 my-auto pointer-events-none justify-center sm:justify-start">
        <div className="p-3 bg-[#000]/40 border border-white/5 rounded-none flex items-center justify-center relative shadow-inner">
          <IconComponent className={`w-8 h-8 text-${ledColor === 'off' ? 'slate-500' : ledColor} group-hover:scale-110 transition-transform duration-200`} />
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <h4 className="text-sm md:text-base font-mono font-extrabold tracking-tight uppercase leading-none text-white truncate">
            {label}
          </h4>
          <p className="text-[10px] md:text-[11px] text-slate-400 font-medium leading-relaxed uppercase mt-1.5 line-clamp-2 md:line-clamp-none">
            {sublabel}
          </p>
        </div>
      </div>

      {/* Bottom Footer block containing geometric spanning guides */}
      <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 pointer-events-none border-t border-white/5 pt-2 mt-auto">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-white/25 border border-white/35"></div>
          <span className="uppercase tracking-widest">GRID SPEC: {coversText}</span>
        </div>
        <span className="text-right text-slate-500/60 lowercase italic tracking-tight font-light font-sans">
          coalesced panel // matrix xf80
        </span>
      </div>
    </div>
  );
}
