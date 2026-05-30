import { useEffect, useRef } from 'react';
import { ProfileMode, TelemetryState, KeyConfig } from '../types';
import { Activity, ShieldAlert, Radio, Clock, Cpu } from 'lucide-react';
import { PresetManager } from './PresetManager';

interface HeaderProps {
  mode: ProfileMode;
  state: TelemetryState;
  setMode: (mode: ProfileMode) => void;
  systemBrightness: number;
  customKeyOverrides: Record<string, Partial<KeyConfig>>;
  setCustomKeyOverrides: (overrides: Record<string, Partial<KeyConfig>>) => void;
  layoutKeys: KeyConfig[];
  appendEventLog: (source: string, message: string, type: 'info' | 'warning' | 'success' | 'alert') => void;
  playHardwareTick: (type: 'click' | 'success' | 'alert' | 'reject') => void;
}

export function Header({ 
  mode, 
  state, 
  setMode, 
  systemBrightness,
  customKeyOverrides,
  setCustomKeyOverrides,
  layoutKeys,
  appendEventLog,
  playHardwareTick
}: HeaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live render loops for Canvas Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let angle = 0;
    const blips = [
      { x: 30, y: 15, size: 2, alpha: 0.8 },
      { x: 80, y: 24, size: 3, alpha: 0.5 },
      { x: 120, y: 12, size: 2, alpha: 0.9 },
    ];

    const render = () => {
      // Clear canvas with subtle background fade to draw tail lines
      ctx.fillStyle = 'rgba(3, 7, 18, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.globalAlpha = systemBrightness / 100;

      if (mode === 'ops') {
        // --- Circular Radar Sweep Loop ---
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const radius = Math.min(cx, cy) - 5;

        // Draw radar gird lines
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.4, 0, Math.PI * 2);
        ctx.arc(cx, cy, radius * 0.8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - radius, cy); ctx.lineTo(cx + radius, cy);
        ctx.moveTo(cx, cy - radius); ctx.lineTo(cx, cy + radius);
        ctx.stroke();

        // Draw Sweep Radar line
        angle += 0.035;
        const endX = cx + Math.cos(angle) * radius;
        const endY = cy + Math.sin(angle) * radius;

        // Draw gradient sweep tail
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
        grad.addColorStop(0, 'rgba(14, 165, 233, 0.4)');
        grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Draw radar sweep fill
        ctx.fillStyle = 'rgba(14, 165, 233, 0.03)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, angle, angle - 0.4, true);
        ctx.closePath();
        ctx.fill();

        // Draw glowing blips
        blips.forEach((blip) => {
          // Slowly decrease alpha
          blip.alpha -= 0.005;
          if (blip.alpha <= 0) {
            blip.alpha = 1.0;
            blip.x = Math.round(15 + Math.random() * (canvas.width - 30));
            blip.y = Math.round(10 + Math.random() * (canvas.height - 20));
          }
          ctx.fillStyle = `rgba(34, 197, 94, ${blip.alpha})`;
          ctx.beginPath();
          ctx.arc(blip.x, blip.y, blip.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Outer halo
          ctx.strokeStyle = `rgba(34, 197, 94, ${blip.alpha * 0.3})`;
          ctx.beginPath();
          ctx.arc(blip.x, blip.y, blip.size * 3, 0, Math.PI * 2);
          ctx.stroke();
        });

      } else if (mode === 'ai_voice') {
        // --- Live Oscilloscope Waveform Loop ---
        const cy = canvas.height / 2;
        ctx.beginPath();
        ctx.strokeStyle = state.voiceActive ? 'rgba(168, 85, 247, 0.85)' : 'rgba(59, 130, 246, 0.4)';
        ctx.lineWidth = 2.5;

        angle += 0.15;
        const baseLevel = state.voiceActive ? state.voiceLevel * 1.5 : 2;

        for (let x = 0; x < canvas.width; x += 1.5) {
          // Staggered sine waves combined with simulated voice noise amplitude
          const noise = Math.sin(x * 0.08 + angle) * Math.cos(x * 0.03 - angle * 0.5);
          const amp = Math.sin(x / canvas.width * Math.PI) * (baseLevel + Math.random() * 8);
          const y = cy + noise * amp;
          
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Glowing bottom reflections
        ctx.fillStyle = state.voiceActive ? 'rgba(168, 85, 247, 0.05)' : 'rgba(59, 130, 246, 0.02)';
        ctx.fillRect(0, canvas.height - 8, canvas.width, 8);

      } else if (mode === 'nemo') {
        // --- Red Attention Grid Sweep ---
        angle += 0.08;
        const cy = canvas.height / 2;
        
        // Horizontal scan bar
        const scanY = (Math.sin(angle) + 1) * cy;
        
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.lineWidth = 1.5;
        
        // Grid pattern
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.1)';
        for (let i = 0; i < canvas.width; i += 20) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height);
          ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 15) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(canvas.width, j);
          ctx.stroke();
        }

        // Pulse warning light on Sudo verification
        if (state.nemoStatus === 'awaiting_approval' || state.nemoStatus === 'simon_says') {
          const alertPulse = Math.abs(Math.sin(angle * 1.5));
          ctx.fillStyle = `rgba(239, 68, 68, ${alertPulse * 0.08})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          ctx.fillStyle = `rgba(239, 68, 68, 0.8)`;
          ctx.font = 'bold 9px monospace';
          ctx.fillText('NEMO HIGH ALERT', 15, cy - 3);
          ctx.fillText('HUMAN APPROVED REQD', 15, cy + 9);
        }

        // Red active scan tracker Line
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
        ctx.shadowBlur = 4;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(canvas.width, scanY);
        ctx.stroke();
        
        ctx.shadowBlur = 0; // reset
      }

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [mode, state.voiceActive, state.voiceLevel, state.nemoStatus, systemBrightness]);

  return (
    <header className="border-b border-cyber-border bg-cyber-card/95 px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4 select-none relative mx-auto w-full" id="header-main">
      {/* Decorative Top Accent Tag */}
      <div className="absolute top-0 left-10 text-[9px] font-mono text-cyber-cyan/80 bg-cyber-card px-3 py-0.5 rounded-b border-x border-b border-cyber-border tracking-wider font-bold">
        MK-ELEVATION DEV SYSTEM // COMPANION CRT SCREEN
      </div>

      <div className="flex items-center gap-4">
        {/* Animated Cyber Badge */}
        <div className={`p-2 border flex items-center justify-center transition-all duration-500 rounded-sm ${
          mode === 'ops' ? 'bg-[#00f3ff0f] border-cyber-cyan/40 text-cyber-cyan glow-blue' :
          mode === 'ai_voice' ? 'bg-[#bc13fe0f] border-cyber-purple/40 text-cyber-purple glow-purple' :
          'bg-[#ff003c0f] border-cyber-red/40 text-cyber-red glow-red animate-pulse'
        }`}>
          {mode === 'ops' && <Cpu className="w-5.5 h-5.5 animate-spin [animation-duration:8s]" />}
          {mode === 'ai_voice' && <Radio className="w-5.5 h-5.5 animate-pulse" />}
          {mode === 'nemo' && <ShieldAlert className="w-5.5 h-5.5" />}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold font-mono tracking-tight text-white uppercase italic flex items-center gap-2">
              X-KEYS XK-80
              <span className="text-[10px] px-1.5 py-0.5 rounded-sm font-mono font-bold bg-[#00f3ff11] text-cyber-cyan border border-cyber-border-30">
                v4.2.0 (10x8)
              </span>
            </h1>
          </div>
          <p className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-cyber-green animate-pulse"></span>
            SYS STATUS: <span className="text-cyber-green font-bold">ACTIVE PROTOCOL</span> | SESS: <span className="text-white">STABLE DIRECT CONNECT</span>
          </p>
        </div>
      </div>

      {/* Mode Selectors (Quick Override) */}
      <div className="flex items-center bg-[#020204]/90 border border-cyber-border p-1 rounded-sm gap-1 font-mono text-xs">
        <button
          id="btn-mode-ops"
          onClick={() => setMode('ops')}
          disabled={state.nemoStatus === 'awaiting_approval'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
            mode === 'ops'
              ? 'bg-[#00f3ff1c] text-cyber-cyan font-bold border border-cyber-cyan/50 glow-blue'
              : 'text-slate-400 hover:text-white hover:bg-cyber-border/10'
          } ${state.nemoStatus === 'awaiting_approval' ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <Activity className="w-3.5 h-3.5" />
          OPS DESK
        </button>
        <button
          id="btn-mode-ai"
          onClick={() => setMode('ai_voice')}
          disabled={state.nemoStatus === 'awaiting_approval'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
            mode === 'ai_voice'
              ? 'bg-[#bc13fe1c] text-cyber-purple font-bold border border-cyber-purple/50 glow-purple'
              : 'text-slate-400 hover:text-white hover:bg-cyber-border/10'
          } ${state.nemoStatus === 'awaiting_approval' ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <Radio className="w-3.5 h-3.5" />
          AI VOICE
        </button>
        <button
          id="btn-mode-nemo"
          onClick={() => setMode('nemo')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
            mode === 'nemo'
              ? 'bg-[#ff003c1c] text-cyber-red font-bold border border-cyber-red/50 glow-red'
              : 'text-slate-400 hover:text-white hover:bg-cyber-border/10'
          } ${state.nemoStatus === 'awaiting_approval' ? 'border border-cyber-red animate-pulse text-cyber-red' : ''}`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          NEMO SEC
          {state.nemoStatus === 'awaiting_approval' && (
            <span className="w-2 h-2 rounded-full bg-cyber-orange animate-ping"></span>
          )}
        </button>
      </div>

      {/* Preset Manager Dashboard Control */}
      <PresetManager
        currentMode={mode}
        customKeyOverrides={customKeyOverrides}
        setCustomKeyOverrides={setCustomKeyOverrides}
        layoutKeys={layoutKeys}
        appendEventLog={appendEventLog}
        playHardwareTick={playHardwareTick}
      />

      {/* Canvas Widget Area */}
      <div className="flex items-center gap-3 bg-[#020204] border border-cyber-border rounded-sm py-1 px-2.5 overflow-hidden">
        <div className="flex flex-col text-right">
          <span className="text-[9px] font-mono font-bold tracking-wider text-slate-500">RADAR SWEEP DIAGNOSTIC</span>
          <span className="text-[10px] font-mono font-bold text-cyber-cyan">
            {mode === 'ops' ? 'CIRCULAR_RADAR' : mode === 'ai_voice' ? 'AUDIO_WAVEFORM' : 'HAZARD_SWEEP'}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={180}
          height={32}
          className="bg-cyber-bg border border-cyber-border rounded-sm overflow-hidden"
          id="canvas-telemetry"
        />
      </div>

      {/* Clock Widget */}
      <div className="hidden lg:flex items-center gap-2 bg-[#020204] px-3 py-1.5 rounded-sm border border-cyber-border font-mono text-xs">
        <Clock className="w-4 h-4 text-cyber-cyan" />
        <div className="text-left leading-none">
          <div className="text-slate-500 text-[8px] uppercase tracking-wider font-bold">GRID UTC TIME</div>
          <div className="text-cyber-cyan font-bold text-xs mt-0.5 tracking-widest leading-none">
            {state.events[0]?.timestamp.split('T')[1]?.substring(0, 8) || '20:23:49'}
          </div>
        </div>
      </div>
    </header>
  );
}
