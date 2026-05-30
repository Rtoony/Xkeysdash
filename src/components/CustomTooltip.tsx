import { useEffect, useRef, useState } from 'react';
import { KeyConfig } from '../types';
import { Terminal, Cpu, Zap, CreditCard, Shield } from 'lucide-react';

interface CustomTooltipProps {
  keyConfig: KeyConfig;
  x: number;
  y: number;
}

export function CustomTooltip({ keyConfig, x, y }: CustomTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: -1000, top: -1000 });

  const { id, row, col, label, sublabel, category, ledColor, ledBehavior, action, keyCode, shortcut } = keyConfig;

  useEffect(() => {
    if (!tooltipRef.current) return;
    
    // Get actual dimension of rendered box to prevent screen clipping
    const width = tooltipRef.current.offsetWidth || 260;
    const height = tooltipRef.current.offsetHeight || 190;
    const paddingOffset = 14;

    let targetLeft = x + paddingOffset;
    let targetTop = y + paddingOffset;

    // Viewport bounds-checking
    if (targetLeft + width > window.innerWidth) {
      targetLeft = x - width - paddingOffset;
    }
    if (targetTop + height > window.innerHeight) {
      targetTop = y - height - paddingOffset;
    }

    // Never bleed off the screen edges
    targetLeft = Math.max(8, targetLeft);
    targetTop = Math.max(8, targetTop);

    setPosition({ left: targetLeft, top: targetTop });
  }, [x, y, keyConfig]);

  // Map category to aesthetic glow theme color
  let categoryThemeColor = 'text-cyber-cyan';
  let categoryBg = 'bg-cyber-cyan/10';
  let categoryBorder = 'border-cyber-cyan/30';
  
  if (category.toLowerCase().includes('nemo') || category.toLowerCase().includes('sec')) {
    categoryThemeColor = 'text-cyber-red';
    categoryBg = 'bg-cyber-red/10';
    categoryBorder = 'border-cyber-red/30';
  } else if (category.toLowerCase().includes('voice') || category.toLowerCase().includes('ai')) {
    categoryThemeColor = 'text-cyber-purple';
    categoryBg = 'bg-cyber-purple/10';
    categoryBorder = 'border-cyber-purple/30';
  } else if (category.toLowerCase().includes('backup') || category.toLowerCase().includes('restic')) {
    categoryThemeColor = 'text-cyber-green';
    categoryBg = 'bg-[#00ff9d0d] border-cyber-green/30';
    categoryBorder = 'border-cyber-green/30';
  }

  // Map LED details
  const getLEDLabel = () => {
    if (ledColor === 'off') return 'OFF // RECON';
    return `${ledColor.toUpperCase()} [${ledBehavior.toUpperCase()}]`;
  };

  return (
    <div
      ref={tooltipRef}
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
      }}
      className="fixed pointer-events-none z-[9999] w-72 bg-[#05050ae0] backdrop-blur-xl border-2 border-cyber-cyan/45 p-3 font-mono text-[10px] text-slate-300 shadow-[0_0_20px_rgba(0,243,255,0.25)] flex flex-col gap-2 rounded-none transition-all duration-75 select-none"
    >
      {/* Top micro scanline and ambient glow bar */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-cyan via-cyber-purple to-cyber-red animate-pulse" />

      {/* Header Accent block with ID */}
      <div className="flex items-center justify-between border-b border-cyber-border/40 pb-1.5">
        <div className="flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-cyber-cyan shrink-0" />
          <span className="text-white font-bold tracking-tight uppercase italic">
            Keycap Register [{id}]
          </span>
        </div>
        <div className="bg-[#020204] border border-cyber-border px-1.5 py-0.5 text-slate-500 font-bold scale-[0.95]">
          R{row} C{col}
        </div>
      </div>

      {/* Primary Attributes */}
      <div className="space-y-1">
        <div className="text-[12px] font-extrabold text-white tracking-wide uppercase leading-none truncate">
          {label}
        </div>
        <div className="text-slate-400 italic leading-snug truncate">
          {sublabel || 'NO DYNAMIC RUNTIME MODIFIERS'}
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-gradient-to-r from-cyber-cyan/30 via-transparent to-transparent" />

      {/* Information Bento Grid */}
      <div className="grid grid-cols-2 gap-1.5 py-0.5">
        <div>
          <span className="text-slate-500 block text-[8px] font-bold uppercase">PHYS CATEGORY</span>
          <span className={`px-1 rounded-none border text-[8.5px] font-bold uppercase inline-block mt-0.5 ${categoryThemeColor} ${categoryBg} ${categoryBorder}`}>
            {category}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block text-[8px] font-bold uppercase">LED EMISSIONS</span>
          <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                ledColor === 'cyan' || ledColor === 'blue'
                  ? 'bg-cyber-cyan'
                  : ledColor === 'red'
                  ? 'bg-cyber-red'
                  : ledColor === 'green'
                  ? 'bg-cyber-green'
                  : ledColor === 'purple' || ledColor === 'magenta'
                  ? 'bg-cyber-purple'
                  : ledColor === 'amber'
                  ? 'bg-cyber-orange'
                  : 'bg-slate-700'
              } ${ledBehavior !== 'solid' && ledColor !== 'off' ? 'animate-ping' : ''}`}
            />
            {getLEDLabel()}
          </span>
        </div>
      </div>

      {/* Physical Hardware Trigger Bindings */}
      <div className="space-y-1 border-t border-cyber-border/30 pt-1.5">
        <div className="flex justify-between items-center">
          <span className="text-slate-505 text-[8.5px] uppercase font-bold text-slate-500 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-cyber-purple shrink-0" />
            Hardware code:
          </span>
          <span className="font-bold text-cyber-cyan bg-black/50 px-1 py-0.5 border border-cyber-border/30 leading-none">
            {keyCode || `KEY_${id}`}
          </span>
        </div>
        
        {shortcut && (
          <div className="flex justify-between items-center">
            <span className="text-slate-505 text-[8.5px] uppercase font-bold text-slate-500 flex items-center gap-1">
              <Zap className="w-3 h-3 text-cyber-orange shrink-0" />
              Shortcut:
            </span>
            <span className="text-cyber-orange bg-[#ff8c0012] border border-cyber-orange/30 px-1 py-0.5 text-[8px] font-bold leading-none">
              {shortcut}
            </span>
          </div>
        )}

        <div className="flex flex-col gap-0.5 mt-1 bg-[#020204]/90 p-1.5 border border-cyber-border/40 select-all">
          <span className="text-slate-550 text-[7px] font-bold text-slate-550 block select-none">
            SYSTEM ACTION COMMAND BINDING:
          </span>
          <code className="text-[8.5px] text-cyber-green truncate font-bold" title={action}>
            {action || 'null // void'}
          </code>
        </div>
      </div>
    </div>
  );
}
