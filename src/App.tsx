import { useState, useEffect, useRef } from 'react';
import { generateLayout, getKeyId } from './layouts';
import { ProfileMode, TelemetryState, KeyConfig, EventLogItem } from './types';
import { Header } from './components/Header';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { SimulatorControls } from './components/SimulatorControls';
import { KeycapCard } from './components/KeycapCard';
import { CustomTooltip } from './components/CustomTooltip';
import { ZoneCard, ZoneConfig } from './components/ZoneCard';
import { Activity, ShieldAlert, CheckCircle, Terminal, HelpCircle, Flame, Keyboard, Volume2, VolumeX } from 'lucide-react';

const TRANSCRIBER_PHRASES = [
  "querying local ollama clusters to verify database metrics...",
  "evaluating security signatures with Restic repositories...",
  "initiating DeepSeek model loading inside GPU VRAM...",
  "binding voice dictation stream to target workspace line 118...",
  "restic backup prune command triggered via F15 shortcut...",
  "git push origin master --tags --force (human manual override)",
  "updating AMD EPYC thermal zones...",
  "broadcasting ICMP network packets to sub-gateways...",
];

const QUAD_ZONES: ZoneConfig[] = [
  {
    id: "ZONE_NW",
    label: "PRIMARY OPERATIONS COMMAND",
    sublabel: "REBUILD CONTAINER MATRIX CLUSTERS & ONLINE CORE REALLOCATION DAEMON",
    category: "SYS CONT",
    ledColor: "cyan",
    ledBehavior: "pulse",
    action: "MACRO_OPS_PORTAINER",
    spanCols: 5,
    spanRows: 4,
    coversText: "COLS 1-5 // ROWS A-D"
  },
  {
    id: "ZONE_NE",
    label: "AI CONCEIVER CONSOLE",
    sublabel: "FLUSH DIALOG COGNITION BUFFERS & FORCE MISTRAL MODELS RE-ALLOCATION",
    category: "AI STACK",
    ledColor: "purple",
    ledBehavior: "solid",
    action: "MACRO_GEMINI",
    spanCols: 5,
    spanRows: 4,
    coversText: "COLS 6-10 // ROWS A-D"
  },
  {
    id: "ZONE_SW",
    label: "PERSISTENCE DATABASE FLOW",
    sublabel: "DISPATCH SECURE WAL REPLICATION FILE-SYSTEM BACKUP CAPTURE ENGINE",
    category: "DATABASE",
    ledColor: "green",
    ledBehavior: "pulse",
    action: "MACRO_OPS_DB",
    spanCols: 5,
    spanRows: 4,
    coversText: "COLS 1-5 // ROWS E-H"
  },
  {
    id: "ZONE_SE",
    label: "SUDO SYSTEM PURGE GATEWAY",
    sublabel: "HALT REMOTE BACKEND INSTANCES IN MILITARY PANIC ISOLATION PROTOCOLS",
    category: "SECURITY",
    ledColor: "red",
    ledBehavior: "flash",
    action: "MACRO_OPS_PANIC",
    spanCols: 5,
    spanRows: 4,
    coversText: "COLS 6-10 // ROWS E-H"
  }
];

const HEX_ZONES: ZoneConfig[] = [
  {
    id: "ZONE_H1",
    label: "HARDWARE AUDITORY DECK",
    sublabel: "CYCLE INTERACTIVE CLICKS FEEDBACK & HARDWARE NOISE SYSTEM STATUS",
    category: "AUDIO MIX",
    ledColor: "amber",
    ledBehavior: "solid",
    action: "MACRO_SOUND",
    spanCols: 3,
    spanRows: 4,
    coversText: "COLS 1-3 // ROWS A-D"
  },
  {
    id: "ZONE_H2",
    label: "CENTRAL BACKLIGHT CONTROLLER",
    sublabel: "ADJUST MONITOR BACKLIGHT MODULATION BACKLIGHT LUMINOSITY",
    category: "SYS CORE",
    ledColor: "cyan",
    ledBehavior: "wave",
    action: "MACRO_ZONE_CENTRAL",
    spanCols: 4,
    spanRows: 4,
    coversText: "COLS 4-7 // ROWS A-D"
  },
  {
    id: "ZONE_H3",
    label: "MISTRAL MODEL CONVERGER",
    sublabel: "EVICT PARALOGUE CACHING AND MOUNT SECURE DICTATION STREAM",
    category: "AI MODELS",
    ledColor: "purple",
    ledBehavior: "pulse",
    action: "MACRO_GEMINI",
    spanCols: 3,
    spanRows: 4,
    coversText: "COLS 8-10 // ROWS A-D"
  },
  {
    id: "ZONE_H4",
    label: "CONTAINER DISK CLEANSE",
    sublabel: "GARBAGE COLLECT DEFUNCT STORAGE MOUNTS & DEPLOY GARBAGE CLEAN",
    category: "DEV OPS",
    ledColor: "blue",
    ledBehavior: "solid",
    action: "MACRO_CONTAINERS",
    spanCols: 3,
    spanRows: 4,
    coversText: "COLS 1-3 // ROWS E-H"
  },
  {
    id: "ZONE_H5",
    label: "NEMO SECURITY LOCK GATE",
    sublabel: "LAUNCH HARDWARE-TOKEN SECURITY CREDENTIAL VERIFICATION PANEL",
    category: "SYS SECURITY",
    ledColor: "green",
    ledBehavior: "solid",
    action: "MACRO_SIMULATOR",
    spanCols: 4,
    spanRows: 4,
    coversText: "COLS 4-7 // ROWS E-H"
  },
  {
    id: "ZONE_H6",
    label: "EMERGENCY POWEROFF DIRECTIVE",
    sublabel: "IMMEDIATELY TERMINATE ALL ACTIVE STACKS SECURITY COMMAND PURGE",
    category: "EMERGENCY",
    ledColor: "red",
    ledBehavior: "flash",
    action: "MACRO_RESET",
    spanCols: 3,
    spanRows: 4,
    coversText: "COLS 8-10 // ROWS E-H"
  }
];

export default function App() {
  const [mode, setMode] = useState<ProfileMode>('ops');
  const [systemBrightness, setSystemBrightness] = useState<number>(100);
  const [hudSound, setHudSound] = useState<boolean>(true);
  const [highDensity, setHighDensity] = useState<boolean>(false);
  const [matrixLayout, setMatrixLayout] = useState<'normal' | 'quad' | 'hex'>('normal');
  
  // Custom Keycap Overrides for Custom presets
  const [customKeyOverrides, setCustomKeyOverrides] = useState<Record<string, Partial<KeyConfig>>>({});

  // Tracking keys undergoing LED pulsing animations when triggered
  const [pulsingKeys, setPulsingKeys] = useState<Record<string, boolean>>({});
  
  // Custom tooltips hover state manager
  const [hoveredKey, setHoveredKey] = useState<{
    config: KeyConfig;
    x: number;
    y: number;
  } | null>(null);
  
  // High fidelity default telemetry states
  const [state, setState] = useState<TelemetryState>({
    uptime: '147h 32m 11s',
    cpuLoad: 28,
    cpuHistory: [30, 28, 35, 45, 52, 41, 33, 29, 26, 31, 36, 42, 38, 27, 29, 32],
    vramUsed: 4.2,
    vramTotal: 32.0, // RTX 5090 Super
    vramHistory: [4.1, 4.2, 4.2, 4.2, 4.1, 4.3, 4.2, 4.2, 4.2, 4.2, 4.3, 4.2, 4.2, 4.2, 4.1, 4.2],
    activeContainers: 8,
    totalBackups: 104,
    diskFreeGb: 17920, // 17.5 TiB
    diskTotalGb: 65536, // 64 TiB
    dailyApiCost: 1.24,
    dailyApiCostLimit: 3.50,
    resticStatus: 'idle',
    resticProgress: 0,
    ollamaStatus: 'idle',
    ollamaModel: 'llama3:8b',
    ollamaTemperature: 0.7,
    voiceActive: false,
    voiceLevel: 0,
    voiceTranscription: 'SYSTEM IDLE // PRESS VOICE PTT TO INITIATE MIC',
    nemoStatus: 'idle',
    nemoTask: 'Scan database cluster indexes and commit remote vector push.',
    nemoPinProgress: '',
    nemoTargetPin: 'C4-E9-A3',
    simonSaysSequence: ['C4', 'E9', 'A3'],
    simonSaysActiveIndex: -1,
    events: [
      { id: '1', timestamp: '2026-05-30T20:23:00Z', source: 'hardware', message: 'USB physical X-keys device initialized on port 3', type: 'success' },
      { id: '2', timestamp: '2026-05-30T20:23:10Z', source: 'ollama', message: 'Local model service listening on localhost:11434', type: 'info' },
      { id: '3', timestamp: '2026-05-30T20:23:40Z', source: 'sys', message: 'Docker-compose cluster online. 8 containers started successfully.', type: 'success' }
    ]
  });

  const voiceIntervalRef = useRef<any>(null);

  // --- Physical Web Audio Click Synthesizer ---
  const playHardwareTick = (type: 'click' | 'success' | 'alert' | 'reject') => {
    if (!hudSound) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, audioCtx.currentTime);
        osc.frequency.setValueAtTime(1500, audioCtx.currentTime + 0.08);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      } else if (type === 'reject') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        osc.frequency.setValueAtTime(130, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'alert') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(550, audioCtx.currentTime);
        osc.frequency.setValueAtTime(650, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      }
    } catch (e) {
      // Audio permission blocked
    }
  };

  // Helper to add event log in state
  const appendEventLog = (source: string, message: string, type: 'info' | 'warning' | 'success' | 'alert' = 'info') => {
    const newEvent: EventLogItem = {
      id: Math.random().toString(),
      timestamp: new Date().toISOString(),
      source,
      message,
      type
    };
    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events].slice(0, 50) // keep last 50
    }));
  };

  // --- Master Telemetry Update Ring (Every 1.5s) ---
  useEffect(() => {
    const telemetryTimer = setInterval(() => {
      setState((prev) => {
        // Compute randomized CPU spikes
        const cpuNoise = Math.round((Math.random() - 0.5) * 8);
        const nextCpu = Math.max(10, Math.min(95, prev.cpuLoad + cpuNoise));
        const nextCpuHistory = [...prev.cpuHistory.slice(1), nextCpu];

        // Compute randomized GPU VRAM fluctuation
        // VRAM expands depending on active LLM model
        let baseVram = 4.2;
        if (prev.ollamaModel === 'llama3:8b') baseVram = 11.5;
        if (prev.ollamaModel === 'deepseek-r1:70b') baseVram = 24.8;
        if (prev.ollamaModel === 'mistral:latest') baseVram = 9.8;
        const vramFluct = parseFloat(((Math.random() - 0.5) * 0.4).toFixed(2));
        const nextVram = Math.max(2.0, Math.min(31.5, baseVram + vramFluct));
        const nextVramHistory = [...prev.vramHistory.slice(1), nextVram];

        // Cost ticks
        const nextCost = prev.dailyApiCost + (Math.random() * 0.005);

        // Update backup progress
        let nextResticStatus = prev.resticStatus;
        let nextResticProgress = prev.resticProgress;
        let nextTotalBackups = prev.totalBackups;
        let nextDiskFreeGb = prev.diskFreeGb;

        if (prev.resticStatus === 'running') {
          nextResticProgress = prev.resticProgress + 15;
          if (nextResticProgress >= 100) {
            nextResticProgress = 100;
            nextResticStatus = 'success';
            nextTotalBackups += 1;
            nextDiskFreeGb = Math.max(0, prev.diskFreeGb - 14.5); // reduced space
          }
        } else if (prev.resticStatus === 'success') {
          // Stay success for one tick then go back to idle
          nextResticStatus = 'idle';
          nextResticProgress = 0;
        }

        // Simon says sequence ticks if Nemo requires attention
        let nextSimonSaysIndex = prev.simonSaysActiveIndex;
        if (prev.nemoStatus === 'simon_says') {
          nextSimonSaysIndex = (prev.simonSaysActiveIndex + 1) % prev.simonSaysSequence.length;
        }

        return {
          ...prev,
          cpuLoad: nextCpu,
          cpuHistory: nextCpuHistory,
          vramUsed: nextVram,
          vramHistory: nextVramHistory,
          dailyApiCost: nextCost,
          resticStatus: nextResticStatus,
          resticProgress: nextResticProgress,
          totalBackups: nextTotalBackups,
          diskFreeGb: nextDiskFreeGb,
          simonSaysActiveIndex: nextSimonSaysIndex
        };
      });
    }, 1500);

    return () => clearInterval(telemetryTimer);
  }, []);

  // --- Restic Backup completion triggers additional logs ---
  useEffect(() => {
    if (state.resticStatus === 'success') {
      appendEventLog('restic', 'Backup complete! Snapshot indexed: ' + (state.totalBackups + 1), 'success');
      playHardwareTick('success');
    }
  }, [state.resticStatus]);

  // --- Voice Simulator Effect Loop ---
  useEffect(() => {
    if (state.voiceActive) {
      appendEventLog('voice', 'Local speech microphone active gate toggled ON', 'info');
      playHardwareTick('success');

      voiceIntervalRef.current = setInterval(() => {
        const fakeLevel = Math.round(15 + Math.random() * 55);
        const randomPhrase = TRANSCRIBER_PHRASES[Math.floor(Math.random() * TRANSCRIBER_PHRASES.length)];
        
        setState((prev) => ({
          ...prev,
          voiceLevel: fakeLevel,
          voiceTranscription: `DICTATED // "${randomPhrase.toUpperCase()}"`
        }));
        
        appendEventLog('voice', `STT Stream: "${randomPhrase}"`, 'info');
        playHardwareTick('click');
      }, 2500);
    } else {
      if (voiceIntervalRef.current) {
        clearInterval(voiceIntervalRef.current);
        appendEventLog('voice', 'Speech microphone deactivated', 'warning');
      }
      setState((prev) => ({
        ...prev,
        voiceLevel: 0,
        voiceTranscription: 'SYSTEM IDLE // PRESS VOICE PTT TO INITIATE MIC'
      }));
    }

    return () => {
      if (voiceIntervalRef.current) clearInterval(voiceIntervalRef.current);
    };
  }, [state.voiceActive]);

  // --- Simulated Command Triggers ---
  const triggerBackupSimulator = () => {
    if (state.resticStatus === 'running') return;
    playHardwareTick('click');
    setState((prev) => ({
      ...prev,
      resticStatus: 'running',
      resticProgress: 0
    }));
    appendEventLog('restic', 'Restic: S3 backup session manual starting...', 'warning');
  };

  const toggleVoiceSimulator = () => {
    playHardwareTick('click');
    setState((prev) => ({
      ...prev,
      voiceActive: !prev.voiceActive
    }));
  };

  const triggerNemoTaskSimulator = () => {
    playHardwareTick('alert');
    setMode('nemo');
    setState((prev) => ({
      ...prev,
      nemoStatus: 'awaiting_approval',
      nemoPinProgress: '',
      simonSaysActiveIndex: 0
    }));
    appendEventLog('nemo', 'Agent Nemo: HIGH ALERT - Human confirmation required to authorize Sudo root execute!', 'alert');
  };

  const degradeContainersSimulator = () => {
    playHardwareTick('reject');
    setState((prev) => ({
      ...prev,
      activeContainers: 4
    }));
    appendEventLog('sys', 'CRITICAL Docker container network failure! 4 containers dropped raw response.', 'alert');
  };

  const resetAllSimulators = () => {
    playHardwareTick('success');
    setState((prev) => ({
      ...prev,
      activeContainers: 8,
      resticStatus: 'idle',
      resticProgress: 0,
      ollamaStatus: 'idle',
      ollamaModel: 'llama3:8b',
      voiceActive: false,
      nemoStatus: 'idle',
      nemoPinProgress: '',
      simonSaysActiveIndex: -1
    }));
    appendEventLog('sys', 'Subsystem metrics recalibrated to factory default thresholds.', 'success');
  };

  const clearLogs = () => {
    playHardwareTick('click');
    setState((prev) => ({
      ...prev,
      events: []
    }));
  };

  // --- Macro Zone Clicks Handler ---
  const handleZoneClick = (zone: ZoneConfig) => {
    playHardwareTick('click');
    appendEventLog('keyboard', `Macro Zone Trigger: ${zone.id} - [ ${zone.label} ]`, 'info');

    const zoneId = zone.id;
    setPulsingKeys((prev) => ({ ...prev, [zoneId]: true }));
    setTimeout(() => {
      setPulsingKeys((prev) => {
        const next = { ...prev };
        delete next[zoneId];
        return next;
      });
    }, 800);

    const action = zone.action;
    
    // Manage Macro Action dispatches
    if (action === 'MACRO_OPS_PORTAINER') {
      playHardwareTick('success');
      setState((prev) => ({ ...prev, activeContainers: 8 }));
      appendEventLog('docker', 'ZONE ALPHA MACRO: Rebuilding active container matrix cluster...', 'success');
    } else if (action === 'MACRO_GEMINI') {
      playHardwareTick('success');
      appendEventLog('ollama', 'ZONE COGNITION MACRO: Flushed conversation memory cache; Mistral re-marshalled.', 'success');
    } else if (action === 'MACRO_OPS_DB') {
      triggerBackupSimulator();
      appendEventLog('sqlite', 'ZONE GAMMA MACRO: Initiating file-system backups and WAL log flushing.', 'info');
    } else if (action === 'MACRO_OPS_PANIC') {
      playHardwareTick('reject');
      appendEventLog('security', 'ZONE PANIC MACRO ALERT: Terminal interlocks active.', 'alert');
      alert("EMERGENCY PROTOCOL TRANSMITTED: All remote backend nodes halted.");
    } else if (action === 'MACRO_SOUND') {
      setHudSound(!hudSound);
      appendEventLog('audio', `ZONE AUDIO: Sound toggled ${hudSound ? 'MUTED' : 'ACTIVATED'}`, 'info');
    } else if (action === 'MACRO_ZONE_CENTRAL') {
      setSystemBrightness((prev) => (prev <= 40 ? 100 : prev - 20));
      appendEventLog('gui', 'ZONE CENTRAL: Cycling backlight luminance indices.', 'info');
    } else if (action === 'MACRO_CONTAINERS') {
      setState((prev) => ({ ...prev, activeContainers: Math.max(1, prev.activeContainers - 1) }));
      appendEventLog('docker', 'ZONE SWARM MACRO: Defunct docker container pruning initiated.', 'success');
    } else if (action === 'MACRO_SIMULATOR') {
      // Trigger the Simon Says / Approval panel
      setState((prev) => ({ 
        ...prev, 
        nemoStatus: 'awaiting_approval',
        simonSaysActiveIndex: 0 
      }));
      appendEventLog('security', 'ZONE VERIFICATION: Initializing NEMO credential pin validation layer.', 'warning');
    } else if (action === 'MACRO_RESET') {
      playHardwareTick('reject');
      appendEventLog('sys', 'CRITICAL OVERRIDE PROTOCOL TRANSMITTED VIA Sudo panic mechanism.', 'alert');
    }
  };

  // --- Key Matrix Grid Clicks Handler ---
  const handleKeyClick = (keyConfig: KeyConfig) => {
    playHardwareTick('click');
    appendEventLog('keyboard', `Physical Key Click: ${keyConfig.id} (${keyConfig.label || 'Unassigned'})`, 'info');

    // Dynamically trigger LED pulsing animation for the corresponding keycap
    const keyId = keyConfig.id;
    setPulsingKeys((prev) => ({ ...prev, [keyId]: true }));
    setTimeout(() => {
      setPulsingKeys((prev) => {
        const next = { ...prev };
        delete next[keyId];
        return next;
      });
    }, 800);

    // Mapped system actions handler
    const action = keyConfig.action;

    // Is it a navigation row change key?
    if (action === 'NAV_OPS') {
      setMode('ops');
      return;
    } else if (action === 'NAV_AI') {
      setMode('ai_voice');
      return;
    } else if (action === 'NAV_NEMO') {
      setMode('nemo');
      return;
    } else if (action === 'EMERGENCY_SHUTOFF') {
      playHardwareTick('reject');
      appendEventLog('sys', 'OVERRIDE PROTOCOL ACTIVATED - SYSTEM PURGE REQUEST TRANSMITTED', 'alert');
      alert("EMERGENCY PROTOCOL TRANSMITTED: All remote backend nodes halted.");
      return;
    } else if (action === 'LOCK_DASHBOARD') {
      appendEventLog('security', 'Lock dashboard session initiated.', 'warning');
      return;
    } else if (action === 'TOGGLE_SYS_LOGS') {
      appendEventLog('gui', 'Desktop HUD logs minimized.', 'info');
      return;
    } else if (action === 'HUD_SOUND') {
      setHudSound(!hudSound);
      appendEventLog('gui', `HUD sounds toggled ${!hudSound ? 'ON' : 'OFF'}`, 'info');
      return;
    } else if (action === 'MUTE_HUD') {
      setHudSound(false);
      appendEventLog('gui', 'HUD auditory feedbacks muted.', 'warning');
      return;
    } else if (action === 'HUD_BRIGHTNESS') {
      setSystemBrightness((prev) => (prev <= 40 ? 100 : prev - 20));
      appendEventLog('gui', 'Cycling monitor grid backlight luminosity index.', 'info');
      return;
    }

    // --- Ops Actions ---
    if (action === 'TRIGGER_BACKUP') {
      triggerBackupSimulator();
      return;
    } else if (action === 'DOCKER_PRUNE') {
      setState((prev) => ({ ...prev, activeContainers: Math.max(1, prev.activeContainers - 1) }));
      appendEventLog('docker', 'Docker pruning system disk clean completed.', 'success');
      return;
    } else if (action === 'RESTART_DOCKER_GRID') {
      playHardwareTick('success');
      setState((prev) => ({ ...prev, activeContainers: 8 }));
      appendEventLog('docker', 'Reboot signal issued to Docker system network cluster.', 'success');
      return;
    }

    // --- AI/Voice Actions ---
    if (action === 'LOAD_MODEL_LLAMA8B') {
      setState((prev) => ({ ...prev, ollamaModel: 'llama3:8b' }));
      appendEventLog('ollama', 'Loading model: llama3:8b into VRAM sector 1...', 'info');
      return;
    } else if (action === 'LOAD_MODEL_DEEPSEEK') {
      setState((prev) => ({ ...prev, ollamaModel: 'deepseek-r1:70b' }));
      appendEventLog('ollama', 'Loading model: deepseek-r1:70b into VRAM sector 1-4...', 'warning');
      return;
    } else if (action === 'LOAD_MODEL_MISTRAL') {
      setState((prev) => ({ ...prev, ollamaModel: 'mistral:latest' }));
      appendEventLog('ollama', 'Loading model: mistral:latest into VRAM...', 'info');
      return;
    } else if (action === 'LOAD_MODEL_PHI4') {
      setState((prev) => ({ ...prev, ollamaModel: 'phi4' }));
      appendEventLog('ollama', 'Loading model: phi4 into VRAM...', 'info');
      return;
    } else if (action === 'TEMP_UP') {
      setState((prev) => ({ ...prev, ollamaTemperature: Math.min(2.0, prev.ollamaTemperature + 0.1) }));
      return;
    } else if (action === 'TEMP_DOWN') {
      setState((prev) => ({ ...prev, ollamaTemperature: Math.max(0.1, prev.ollamaTemperature - 0.1) }));
      return;
    } else if (action === 'TOGGLE_MIC' || action === 'HOLD_PTT') {
      toggleVoiceSimulator();
      return;
    } else if (action === 'CLEAR_CONTEXT') {
      appendEventLog('ollama', 'AI model conversation context evicted successfully.', 'success');
      return;
    }

    // --- Nemo Research Action Controls ---
    if (state.nemoStatus === 'awaiting_approval') {
      if (action.startsWith('PIN_')) {
        const pinDigit = action.split('_')[1]; // target digit
        const keyId = keyConfig.id;
        
        setState((prev) => {
          const nextProg = prev.nemoPinProgress ? `${prev.nemoPinProgress}-${keyId}` : keyId;
          
          // Verify PIN entry logic
          const splitProgress = nextProg.split('-');
          const correctSoFar = splitProgress.every((sec, i) => prev.simonSaysSequence[i] === sec);
          
          if (!correctSoFar) {
            playHardwareTick('reject');
            appendEventLog('security', `Credentials invalid: Mismatched key layout coordinate. Code cleared!`, 'alert');
            return {
              ...prev,
              nemoPinProgress: '' // clear pin progress
            };
          }

          // If correct code sequence is fully entered
          if (splitProgress.length === prev.simonSaysSequence.length) {
            playHardwareTick('success');
            appendEventLog('security', `PIN CHALLENGE ACCEPTED: Verification hash validated. Sudo interlock state DISENGAGED.`, 'success');
            return {
              ...prev,
              nemoPinProgress: nextProg,
              nemoStatus: 'approved' // status is now approved, waiting for final approve button click
            };
          }

          return {
            ...prev,
            nemoPinProgress: nextProg
          };
        });
        return;
      }

      if (action === 'APPROVE_NEMO') {
        if (state.nemoPinProgress.split('-').length < state.simonSaysSequence.length) {
          playHardwareTick('reject');
          appendEventLog('nemo', 'ABORT: Pin confirmation interlock must be authorized before pressing Approve!', 'alert');
          return;
        }
        playHardwareTick('success');
        setState((prev) => ({
          ...prev,
          nemoStatus: 'idle',
          nemoPinProgress: ''
        }));
        appendEventLog('nemo', 'Manual transaction RELEASED! Task completed: "Commit database remote index push".', 'success');
        return;
      }

      if (action === 'REJECT_NEMO') {
        playHardwareTick('reject');
        setState((prev) => ({
          ...prev,
          nemoStatus: 'idle',
          nemoPinProgress: ''
        }));
        appendEventLog('nemo', 'Action declined! Subroutine sandbox destroyed. Remote task purge committed.', 'warning');
        return;
      }

      if (action === 'RESET_NEMO_PIN') {
        playHardwareTick('click');
        setState((prev) => ({
          ...prev,
          nemoPinProgress: ''
        }));
        appendEventLog('nemo', 'PIN challenge buffers reset.', 'info');
        return;
      }
    }
  };

  const baseLayoutKeys = generateLayout(mode, state);
  const layoutKeys = baseLayoutKeys.map((key) => {
    const override = customKeyOverrides[key.id];
    if (override) {
      return { ...key, ...override };
    }
    return key;
  });

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 flex flex-col scanlines relative" id="app-root">
      
      {/* High Density Frame Accents and Screen borders */}
      <div className="absolute inset-0 border-[3px] border-cyber-border pointer-events-none z-50"></div>
      <div className="frame-corner-tr z-50"></div>
      <div className="frame-corner-bl z-50"></div>

      {/* Top Header Section */}
      <Header
        mode={mode}
        state={state}
        setMode={setMode}
        systemBrightness={systemBrightness}
        customKeyOverrides={customKeyOverrides}
        setCustomKeyOverrides={setCustomKeyOverrides}
        layoutKeys={layoutKeys}
        appendEventLog={appendEventLog}
        playHardwareTick={playHardwareTick}
      />

      {/* Main Contents Center Layout Grid */}
      <div className="flex-1 flex flex-col xl:flex-row overflow-hidden max-w-7xl w-full mx-auto p-3.5 gap-3 relative">
        
        {/* Left Telemetry Sidebar */}
        <LeftSidebar state={state} systemBrightness={systemBrightness} />

        {/* Center Screen: Interactive Grid Matrix & HUD Console */}
        <div className="flex-1 flex flex-col gap-3.5 overflow-hidden" id="central-command">
          
          {/* CRT HUD Terminal Console Display */}
          <div className={`border bg-cyber-card/95 p-3.5 rounded-none relative overflow-hidden backdrop-blur-md flex flex-col gap-2.5 min-h-[140px] justify-between transition-all duration-300 ${
            mode === 'ops' ? 'border-cyber-cyan/40 glow-blue' :
            mode === 'ai_voice' ? 'border-cyber-purple/40 glow-purple' :
            'border-cyber-red/50 bg-cyber-red/5 glow-red animate-pulse'
          }`} style={{ opacity: systemBrightness / 100 }} id="crt-terminal">
            
            {/* Horizontal sweep lights */}
            <div className={`absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyber-cyan to-transparent transition-transform duration-1000 ${
              mode === 'nemo' ? 'via-cyber-red anime-scan' : ''
            }`} />

            {mode === 'ops' && (
              <>
                <div className="flex items-center justify-between border-b border-cyber-border/40 pb-1.5 font-mono">
                  <span className="text-[10px] text-cyber-cyan font-bold flex items-center gap-1.5 uppercase tracking-wider">
                    <Activity className="w-3.5 h-3.5 text-cyber-cyan" />
                    LOCAL TELEMETRY OVERWATCH TERMINAL
                  </span>
                  <span className="text-[9px] text-slate-500 font-bold">Node: sara-home-cluster</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-[10.5px] py-1">
                  <div className="space-y-1 bg-[#020204]/60 p-2 border border-cyber-border/80 rounded-none">
                    <span className="text-slate-500 text-[9px] block font-bold">DATABASE LATENCY</span>
                    <p className="text-slate-200 font-medium">1.24 ms // PG Pool Stable</p>
                  </div>
                  <div className="space-y-1 bg-[#020204]/60 p-2 border border-cyber-border/80 rounded-none">
                    <span className="text-slate-500 text-[9px] block font-bold">BACKUPS SYNC REPO</span>
                    <p className="text-cyber-green font-medium">
                      {state.resticStatus === 'running' ? `In Progress (${state.resticProgress}%)` : 'Idle // Verified Synced'}
                    </p>
                  </div>
                  <div className="space-y-1 bg-[#020204]/60 p-2 border border-cyber-border/80 rounded-none">
                    <span className="text-slate-500 text-[9px] block font-bold">OLLAMA DEPLOYED</span>
                    <p className="text-cyber-purple font-medium">{state.ollamaModel} // Temp {state.ollamaTemperature}</p>
                  </div>
                </div>
                <div className="text-[9.5px] font-mono text-slate-450 leading-normal border-t border-cyber-border/40 pt-1.5 uppercase">
                  <span>SYSTEM COMMAND OUT // </span>
                  <span className="text-slate-400">Click any keycard below in the simulated matrix to dispatch system commands. Mapped layout LED borders respond dynamically.</span>
                </div>
              </>
            )}

            {mode === 'ai_voice' && (
              <>
                <div className="flex items-center justify-between border-b border-cyber-border/40 pb-1.5 font-mono">
                  <span className="text-[10px] text-cyber-purple font-bold flex items-center gap-1.5 uppercase tracking-wider">
                    <Keyboard className="w-3.5 h-3.5 text-cyber-purple" />
                    LIVE SPEECH-TO-TEXT VIRTUAL DESK DICTATION
                  </span>
                  <span className="text-[9px] text-cyber-purple/80 font-bold">VOICE_PTT ACTIVE IN SEC_F</span>
                </div>
                
                <div className="bg-[#020204] p-2.5 rounded-none border border-cyber-purple/35 font-mono text-xs flex gap-2.5 items-start">
                  <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${state.voiceActive ? 'bg-cyber-red animate-ping' : 'bg-slate-750'}`} />
                  <div className="space-y-1 flex-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Real-time Stream Console Target OUT:</span>
                    <p className={`font-mono text-wrap leading-relaxed ${state.voiceActive ? 'text-cyber-purple font-bold' : 'text-slate-500 italic'}`}>
                      {state.voiceTranscription}
                    </p>
                  </div>
                </div>

                <div className="text-[9.5px] font-mono text-slate-450 leading-normal border-t border-cyber-border/40 pt-1.5 uppercase flex justify-between">
                  <span>Mic gain gate threshold: Auto-configured (+21db)</span>
                  <span className="text-cyber-purple font-bold">Audio Waveform streaming to header canvas...</span>
                </div>
              </>
            )}

            {mode === 'nemo' && (
              <>
                <div className="flex items-center justify-between border-b border-cyber-red/35 pb-1.5 font-mono">
                  <span className="text-[10px] text-cyber-red font-bold flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-cyber-red animate-bounce" />
                    NEMO CENTRAL DECISION SECURITY PROTOCOLS
                  </span>
                  <span className="text-[9.5px] text-cyber-orange font-mono font-bold uppercase">
                    Verification Required: {state.nemoStatus.toUpperCase()}
                  </span>
                </div>

                {state.nemoStatus === 'awaiting_approval' && (
                  <div className="bg-[#020204]/70 p-2.5 rounded-none border border-cyber-red/40 flex flex-col md:flex-row md:items-center justify-between gap-3 text-wrap">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-cyber-orange font-bold tracking-wider block">🚨 DANGER PROTOCOL VERIFICATION HASH IN SEC_3 & SEC_4:</span>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed max-w-xl">
                        Nemo requires confirmation to run: <code className="text-cyber-red bg-black/60 px-1.5 py-0.5 font-bold border border-cyber-red/20 text-[9.5px]">git push --force</code>. 
                        Enter the flashing code: <span className="text-cyber-orange font-bold bg-[#020204] px-1.5 py-0.5 border border-cyber-border">{state.nemoTargetPin}</span> using the green-flashing buttons in Rows 3 & 4.
                      </p>
                    </div>
                    <div className="text-center font-mono py-1 px-4 border border-cyber-red/40 bg-[#ff003c08] rounded-none">
                      <div className="text-[8px] text-slate-500 font-bold">DIGITS MATCHED</div>
                      <div className="text-lg font-bold text-cyber-red font-mono">
                        {state.nemoPinProgress.split('-').filter(Boolean).length} / 3
                      </div>
                    </div>
                  </div>
                )}

                {state.nemoStatus === 'approved' && (
                  <div className="bg-[#020204]/70 p-2.5 rounded-none border border-cyber-green/45 flex flex-col md:flex-row md:items-center justify-between gap-3 text-wrap">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-cyber-green font-bold tracking-wider block flex items-center gap-1 uppercase">
                        <CheckCircle className="w-4 h-4 text-cyber-green" />
                        CREDENTIAL CODES VALIDATED! INTERLOCK OPENED
                      </span>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed">
                        Security verification code unlocked! Press the <span className="text-cyber-green font-bold">APPROVE ACTION</span> keycap or click reject button below to commit.
                      </p>
                    </div>
                  </div>
                )}

                {state.nemoStatus === 'idle' && (
                  <div className="bg-[#020204] p-3 rounded-none text-center font-mono border border-cyber-border/40">
                    <p className="text-xs text-slate-400">
                      Nemo Agent research session is currently <span className="text-cyber-green font-bold">STANDBY // LOCKS FREE</span>.
                    </p>
                    <p className="text-[9px] text-slate-500 mt-1 uppercase">
                      Trigger an agent challenge prompt from the simulator controls panel to initiate high-alert authentication.
                    </p>
                  </div>
                )}

                <div className="text-[9.5px] font-mono text-slate-500 leading-none pt-1">
                  SECURE TUNNEL LINK // SIMON_SAYS PIN GATEWAY SYSTEM
                </div>
              </>
            )}

          </div>

          {/* Core matrix panel frame */}
          <div className="bg-cyber-card border border-cyber-border p-3.5 rounded-none flex flex-col relative overflow-hidden" id="keycap-matrix">
            
            {/* Matrix header and legend */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between border-b border-cyber-border/40 pb-2 mb-3.5 gap-3.5">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-cyber-cyan" />
                  <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
                    X-KEYS PHYSICAL CONTROL MATRIX
                  </h3>
                </div>

                {/* Grid Zone Layout Modes Toggle */}
                <div className="flex items-center border border-cyber-border/30 bg-[#020204]/90 p-0.5 gap-0.5 rounded-none">
                  <span className="text-[7.5px] text-slate-500 uppercase font-black px-1.5 leading-none select-none">GRID COMBINER:</span>
                  <button
                    onClick={() => {
                      playHardwareTick('click');
                      setMatrixLayout('normal');
                      appendEventLog('keyboard', 'Grid mode set to Standard 10x8 discrete keys layout', 'info');
                    }}
                    className={`px-2 py-0.5 text-[8px] uppercase font-bold tracking-tight select-none transition-all duration-100 border cursor-pointer ${
                      matrixLayout === 'normal'
                        ? 'bg-cyber-cyan/15 border-cyber-cyan/60 text-cyber-cyan'
                        : 'bg-transparent border-transparent text-slate-500 hover:text-slate-350'
                    }`}
                  >
                    10x8 Standard
                  </button>
                  <button
                    onClick={() => {
                      playHardwareTick('click');
                      setMatrixLayout('quad');
                      appendEventLog('keyboard', 'Keys consolidated to a 4-Zone Command Deck layout', 'warning');
                    }}
                    className={`px-2 py-0.5 text-[8px] uppercase font-bold tracking-tight select-none transition-all duration-100 border cursor-pointer ${
                      matrixLayout === 'quad'
                        ? 'bg-cyber-purple/15 border-cyber-purple/60 text-cyber-purple'
                        : 'bg-transparent border-transparent text-slate-500 hover:text-slate-350'
                    }`}
                    title="Combine keys into 4 huge quadrant-based buttons"
                  >
                    4-Zone Quad
                  </button>
                  <button
                    onClick={() => {
                      playHardwareTick('click');
                      setMatrixLayout('hex');
                      appendEventLog('keyboard', 'Keys consolidated to a 6-Zone Hexagonal pod deck', 'info');
                    }}
                    className={`px-2 py-0.5 text-[8px] uppercase font-bold tracking-tight select-none transition-all duration-100 border cursor-pointer ${
                      matrixLayout === 'hex'
                        ? 'bg-cyber-orange/15 border-cyber-orange/60 text-cyber-orange'
                        : 'bg-transparent border-transparent text-slate-500 hover:text-slate-350'
                    }`}
                    title="Combine keys into 6 balanced macro Pods"
                  >
                    6-Zone Hex
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-3.5 text-[9px] font-mono flex-wrap">
                {/* High Density View Toggle (Only relevant in normal Standard 80-key rendering) */}
                {matrixLayout === 'normal' && (
                  <button
                    id="btn-high-density-toggle"
                    onClick={() => {
                      playHardwareTick('click');
                      setHighDensity(!highDensity);
                      appendEventLog('keyboard', `High-density view ${!highDensity ? 'ENABLED' : 'DISABLED'} - metadata labels collapsed`, 'info');
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 border text-[9px] font-bold uppercase cursor-pointer select-none transition-all duration-150 ${
                      highDensity 
                        ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-[0_0_8px_rgba(0,243,255,0.25)]' 
                        : 'bg-[#020204]/60 border-cyber-border text-[#a4b3c6] hover:text-white hover:border-slate-500'
                    }`}
                    title="Toggle high-density compact key matrix view"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${highDensity ? 'bg-cyber-cyan animate-pulse' : 'bg-slate-600'}`} />
                    High-Density View: {highDensity ? 'ON' : 'OFF'}
                  </button>
                )}

                {/* Custom glowing legends for the matrix setup */}
                <span className="flex items-center gap-1 text-slate-500 font-bold uppercase">
                  <span className="w-2 h-2 rounded-none bg-slate-800" />
                  Reserved
                </span>
                <span className="flex items-center gap-1 text-cyber-cyan font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-none bg-cyber-cyan glow-blue animate-pulse" />
                  Active
                </span>
                <span className="flex items-center gap-1 text-cyber-red font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-none bg-cyber-red glow-red" />
                  Trigger
                </span>
              </div>
            </div>

            {/* Grid Matrix Container */}
            <div className="grid grid-cols-10 gap-1.5 overflow-x-auto pb-1" id="grid-xk80">
              {matrixLayout === 'normal' ? (
                layoutKeys.map((key) => {
                  const keyId = key.id;
                  
                  // Determine Simon says indices in state
                  const isTargetSimonSays = 
                    state.nemoStatus === 'awaiting_approval' && 
                    state.simonSaysActiveIndex >= 0 && 
                    state.simonSaysSequence[state.simonSaysActiveIndex] === keyId;

                  const isPinEntered = state.nemoPinProgress.split('-').includes(keyId);

                  return (
                    <KeycapCard
                      key={keyId}
                      keyConfig={key}
                      onKeyClick={handleKeyClick}
                      isTargetSimonSays={isTargetSimonSays}
                      isPinEntered={isPinEntered}
                      isHighDensity={highDensity}
                      isPulsing={!!pulsingKeys[keyId]}
                      onHoverStart={(cfg, e) => {
                        setHoveredKey({ config: cfg, x: e.clientX, y: e.clientY });
                      }}
                      onHoverEnd={() => setHoveredKey(null)}
                    />
                  );
                })
              ) : matrixLayout === 'quad' ? (
                QUAD_ZONES.map((zone) => (
                  <ZoneCard
                    key={zone.id}
                    zone={zone}
                    onZoneClick={handleZoneClick}
                    isPulsing={!!pulsingKeys[zone.id]}
                    onHoverStart={(cfg, e) => {
                      setHoveredKey({ config: cfg as any, x: e.clientX, y: e.clientY });
                    }}
                    onHoverEnd={() => setHoveredKey(null)}
                  />
                ))
              ) : (
                HEX_ZONES.map((zone) => (
                  <ZoneCard
                    key={zone.id}
                    zone={zone}
                    onZoneClick={handleZoneClick}
                    isPulsing={!!pulsingKeys[zone.id]}
                    onHoverStart={(cfg, e) => {
                      setHoveredKey({ config: cfg as any, x: e.clientX, y: e.clientY });
                    }}
                    onHoverEnd={() => setHoveredKey(null)}
                  />
                ))
              )}
            </div>

            <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-2.5 pt-2.5 border-t border-cyber-border/40">
              <span className="uppercase tracking-widest leading-none font-bold text-slate-600">
                {matrixLayout === 'normal' ? 'USB-A Companion guide panel v1.4 // (80 Keys overall)' : `COALESCED COMMAND DECK // (${matrixLayout === 'quad' ? '4 MASSIVE ZONES' : '6 HEX PODS'} ASSIGNED)`}
              </span>
              <span className="text-right uppercase leading-none font-bold text-slate-600">Double LED alternate glow matrix</span>
            </div>
          </div>

        </div>

        {/* Right GPU Sidebar */}
        <RightSidebar
          state={state}
          clearLogs={clearLogs}
          systemBrightness={systemBrightness}
        />
      </div>

      {/* Simulator Controls Footer */}
      <SimulatorControls
        mode={mode}
        state={state}
        setMode={setMode}
        triggerBackupSimulator={triggerBackupSimulator}
        toggleVoiceSimulator={toggleVoiceSimulator}
        triggerNemoTaskSimulator={triggerNemoTaskSimulator}
        degradeContainersSimulator={degradeContainersSimulator}
        resetAllSimulators={resetAllSimulators}
        systemBrightness={systemBrightness}
        setSystemBrightness={setSystemBrightness}
      />

      {/* Floating glassmorphic custom tooltip */}
      {hoveredKey && (
        <CustomTooltip
          keyConfig={hoveredKey.config}
          x={hoveredKey.x}
          y={hoveredKey.y}
        />
      )}
    </div>
  );
}
