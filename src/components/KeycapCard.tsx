import React from 'react';
import { KeyConfig } from '../types';

interface KeycapCardProps {
  key?: string;
  keyConfig: KeyConfig;
  onKeyClick: (cfg: KeyConfig) => void;
  isTargetSimonSays: boolean;
  isPinEntered: boolean;
  onHoverStart?: (cfg: KeyConfig, e: React.MouseEvent) => void;
  onHoverEnd?: () => void;
  isHighDensity?: boolean;
  isPulsing?: boolean;
}

export function KeycapCard({ 
  keyConfig, 
  onKeyClick, 
  isTargetSimonSays, 
  isPinEntered,
  onHoverStart,
  onHoverEnd,
  isHighDensity = false,
  isPulsing = false
}: KeycapCardProps) {
  const { id, label, sublabel, category, ledColor, ledBehavior, action } = keyConfig;

  // Compute LED Glow Classes
  let colorClass = 'border-cyber-border/30 bg-[#0a0a14]/60 text-slate-500';
  let glowAccent = '';
  let ledIndicatorColor = 'bg-slate-800/80';

  if (ledColor !== 'off') {
    switch (ledColor) {
      case 'blue':
      case 'cyan':
        colorClass = 'border-cyber-cyan/45 bg-[#00f3ff0a] text-white hover:border-cyber-cyan';
        glowAccent = 'glow-blue';
        ledIndicatorColor = 'bg-cyber-cyan shadow-[0_0_8px_rgba(0,243,255,0.85)]';
        break;
      case 'red':
        colorClass = 'border-cyber-red/45 bg-[#ff003c0a] text-white hover:border-cyber-red';
        glowAccent = 'glow-red';
        ledIndicatorColor = 'bg-cyber-red shadow-[0_0_8px_rgba(255,0,60,0.85)]';
        break;
      case 'green':
        colorClass = 'border-cyber-green/45 bg-[#00ff9d0a] text-white hover:border-cyber-green';
        glowAccent = 'glow-green';
        ledIndicatorColor = 'bg-cyber-green shadow-[0_0_8px_rgba(0,255,157,0.85)]';
        break;
      case 'purple':
      case 'magenta':
        colorClass = 'border-cyber-purple/45 bg-[#bc13fe0a] text-white hover:border-cyber-purple';
        glowAccent = 'glow-purple';
        ledIndicatorColor = 'bg-cyber-purple shadow-[0_0_8px_rgba(188,19,254,0.85)]';
        break;
      case 'amber':
        colorClass = 'border-cyber-orange/45 bg-[#ff8c000a] text-white hover:border-cyber-orange';
        glowAccent = 'glow-orange';
        ledIndicatorColor = 'bg-cyber-orange shadow-[0_0_8px_rgba(255,140,0,0.85)]';
        break;
    }
  }

  // Handle active Simon says / PIN overrides
  if (isTargetSimonSays) {
    colorClass = 'border-cyber-green bg-[#00ff9d1a] text-white animate-pulse scale-[1.02] ring-1 ring-cyber-green/40';
    glowAccent = 'glow-green';
    ledIndicatorColor = 'bg-cyber-green shadow-[0_0_12px_#00ff9d]';
  } else if (isPinEntered) {
    colorClass = 'border-cyber-green/60 bg-[#00ff9d08] text-cyber-green';
    glowAccent = 'shadow-[0_0_8px_rgba(0,255,157,0.2)]';
    ledIndicatorColor = 'bg-cyber-green shadow-[0_0_6px_#00ff9d]';
  }

  // Led Behavior animations
  let behaviorAnimClass = '';
  if (ledBehavior === 'flash') {
    behaviorAnimClass = 'animate-pulse';
  } else if (ledBehavior === 'pulse') {
    behaviorAnimClass = 'animate-[pulse_2.2s_ease-in-out_infinite]';
  }

  // Handle successful system command trigger pulse feedback
  if (isPulsing) {
    behaviorAnimClass = ''; // prevent jitter/flash clashing with pulse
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

  return (
    <div
      onClick={() => onKeyClick(keyConfig)}
      onMouseEnter={(e) => onHoverStart?.(keyConfig, e)}
      onMouseMove={(e) => onHoverStart?.(keyConfig, e)}
      onMouseLeave={() => onHoverEnd?.()}
      className={`relative ${isHighDensity ? 'h-[38px] py-0.5 px-1' : 'h-13 p-1'} rounded-none border flex flex-col justify-between cursor-pointer select-none transition-all duration-150 hover:bg-cyber-border/10 hover:scale-95 active:scale-95 ${colorClass} ${glowAccent} ${behaviorAnimClass}`}
      id={`keycard-${id}`}
    >
      {/* Top Ledger Row */}
      <div className="flex items-center justify-between pointer-events-none">
        {/* Device Coordinate Label (e.g. A4) */}
        <span className="text-[8px] font-mono font-bold tracking-tight text-slate-500 leading-none">
          {id}
        </span>
        
        {/* LED Glow dot mirroring X-keys controller */}
        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${isPulsing ? 'scale-[1.8] ring-4 ring-white/20' : ''} ${ledIndicatorColor}`}></span>
      </div>

      {/* Primary Keycap Label */}
      <div className={`text-center w-full overflow-hidden truncate pointer-events-none px-0.5 ${isHighDensity ? 'mb-0.5' : 'py-0.5'}`}>
        <span className={`${isHighDensity ? 'text-[8.5px]' : 'text-[9px] md:text-[10px]'} font-mono font-bold tracking-tighter leading-none uppercase select-none`}>
          {label}
        </span>
      </div>

      {/* Secondary Sublabel */}
      {!isHighDensity && (
        <div className="flex items-center justify-between text-[7px] font-mono text-slate-600 truncate uppercase mt-auto leading-none pointer-events-none">
          <span className="truncate max-w-[65%]">
            {sublabel}
          </span>
          <span className="scale-[0.80] opacity-50 font-bold">
            {category.split(' ')[0]}
          </span>
        </div>
      )}
    </div>
  );
}
