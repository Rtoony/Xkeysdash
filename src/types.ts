export type ProfileMode = 'ops' | 'ai_voice' | 'nemo';

export type LedColor = 'blue' | 'red' | 'purple' | 'green' | 'amber' | 'cyan' | 'magenta' | 'off';
export type LedBehavior = 'solid' | 'flash' | 'pulse' | 'wave' | 'off';

export interface KeyConfig {
  id: string; // e.g., "A1" or "H10"
  row: number; // 0 to 7 (8 rows)
  col: number; // 0 to 9 (10 columns)
  label: string;
  sublabel: string;
  category: string;
  ledColor: LedColor;
  ledBehavior: LedBehavior;
  action: string;
  keyCode?: string;
  shortcut?: string;
}

export interface TelemetryState {
  uptime: string;
  cpuLoad: number;
  cpuHistory: number[];
  vramUsed: number; // in GB
  vramTotal: number; // e.g., 24
  vramHistory: number[];
  activeContainers: number;
  totalBackups: number;
  diskFreeGb: number;
  diskTotalGb: number;
  dailyApiCost: number;
  dailyApiCostLimit: number;
  resticStatus: 'idle' | 'running' | 'success' | 'warning';
  resticProgress: number; // 0 - 100
  ollamaStatus: 'idle' | 'loading' | 'active';
  ollamaModel: string;
  ollamaTemperature: number;
  voiceActive: boolean;
  voiceLevel: number;
  voiceTranscription: string;
  nemoStatus: 'idle' | 'awaiting_approval' | 'approved' | 'rejected' | 'simon_says';
  nemoTask: string;
  nemoPinProgress: string; // PIN digits entered for approval
  nemoTargetPin: string; // e.g. "A3-C5-F2" key sequence
  simonSaysSequence: string[]; // key ids for Simon says grid challenge
  simonSaysActiveIndex: number;
  events: EventLogItem[];
}

export interface EventLogItem {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
}
