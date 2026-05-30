import { useState, useEffect } from 'react';
import { KeyConfig, ProfileMode, LedColor, LedBehavior } from '../types';
import { 
  Save, 
  FolderOpen, 
  Plus, 
  Trash2, 
  Settings, 
  Upload, 
  Download, 
  Sliders, 
  X, 
  Check, 
  Keyboard, 
  Edit3, 
  Copy 
} from 'lucide-react';

interface PresetManagerProps {
  currentMode: ProfileMode;
  customKeyOverrides: Record<string, Partial<KeyConfig>>;
  setCustomKeyOverrides: (overrides: Record<string, Partial<KeyConfig>>) => void;
  layoutKeys: KeyConfig[];
  appendEventLog: (source: string, message: string, type: 'info' | 'warning' | 'success' | 'alert') => void;
  playHardwareTick: (type: 'click' | 'success' | 'alert' | 'reject') => void;
}

interface SavedPreset {
  name: string;
  mode: ProfileMode;
  overrides: Record<string, Partial<KeyConfig>>;
  createdAt: string;
  category: string;
}

// Pre-defined Custom Mapping Templates (Built-in profiles)
const BUILT_IN_PRESETS: { name: string; mode: ProfileMode; description: string; category: string; overrides: Record<string, Partial<KeyConfig>> }[] = [
  {
    name: 'Factory Default Override',
    mode: 'ops',
    description: 'Brings all physical buttons back to original, unedited factory settings.',
    category: 'Sys',
    overrides: {}
  },
  {
    name: 'Broadcaster Sound Deck',
    mode: 'ops',
    description: 'Transform your grid into an audio soundboard and streamer control center.',
    category: 'Audio',
    overrides: {
      'A1': { label: 'OBS START', sublabel: 'Live stream ON', category: 'SYS CONT', ledColor: 'red', ledBehavior: 'flash', action: 'OBS_START' },
      'A2': { label: 'CAM TOGGLE', sublabel: 'Video overlay feed', category: 'SYS CONT', ledColor: 'blue', ledBehavior: 'solid', action: 'CAM_TGL' },
      'A3': { label: 'MUTE DEAFEN', sublabel: 'Clip mic capture', category: 'SYS CONT', ledColor: 'amber', ledBehavior: 'pulse', action: 'DEAFEN_MIC' },
      'B1': { label: 'SFX INTRO', sublabel: 'Play opening track', category: 'NET BACK', ledColor: 'green', ledBehavior: 'solid', action: 'SFX_INTRO' },
      'B2': { label: 'SFX LAUGH', sublabel: 'Auditorium laugh loop', category: 'NET BACK', ledColor: 'purple', ledBehavior: 'solid', action: 'SFX_LAUGH' },
      'B3': { label: 'SFX TRUMPET', sublabel: 'Sad trombone fail', category: 'NET BACK', ledColor: 'cyan', ledBehavior: 'solid', action: 'SFX_SAD' },
      'C1': { label: 'TWITCH AD', sublabel: 'Force 30s roll', category: 'DEV CORE', ledColor: 'purple', ledBehavior: 'solid', action: 'TRIGGER_AD' },
      'C2': { label: 'BRB SCREEN', sublabel: 'Show AFK template', category: 'DEV CORE', ledColor: 'blue', ledBehavior: 'wave', action: 'SCREEN_BRB' }
    }
  },
  {
    name: 'Developer Macro Suite',
    mode: 'ai_voice',
    description: 'Advanced workspace shortcuts, git macros, and one-click prompt generators.',
    category: 'Dev',
    overrides: {
      'E1': { label: 'NPX SHADCN', sublabel: 'Spawn component CLI', category: 'AI MODELS', ledColor: 'blue', ledBehavior: 'solid', action: 'M_SHADCN' },
      'E2': { label: 'DUMP COMP', sublabel: 'Generate clean file', category: 'AI MODELS', ledColor: 'green', ledBehavior: 'pulse', action: 'M_GEN_FILE' },
      'E3': { label: 'GIT COM TAG', sublabel: 'Auto version tag', category: 'AI MODELS', ledColor: 'purple', ledBehavior: 'solid', action: 'M_GIT_TAG' },
      'F1': { label: 'SO FIND', sublabel: 'StackOverflow scrape', category: 'VOICE STT', ledColor: 'amber', ledBehavior: 'solid', action: 'M_SO_SCRAPE' },
      'F2': { label: 'GEMINI CODE', sublabel: 'Formulate refactoring', category: 'VOICE STT', ledColor: 'purple', ledBehavior: 'solid', action: 'M_GEMINI_REFACTOR' }
    }
  },
  {
    name: 'Retro Arcade Pad',
    mode: 'nemo',
    description: 'Transform matrix into directional D-Pad controls and vintage triggers.',
    category: 'Sys',
    overrides: {
      'C4': { label: '◀ LEFT', sublabel: 'D-Pad Left', category: 'NAV MODE', ledColor: 'cyan', ledBehavior: 'solid', action: 'AR_LEFT', shortcut: 'ArrowLeft' },
      'B5': { label: '▲ UP', sublabel: 'D-Pad Up', category: 'NAV MODE', ledColor: 'cyan', ledBehavior: 'solid', action: 'AR_UP', shortcut: 'ArrowUp' },
      'D5': { label: '▼ DOWN', sublabel: 'D-Pad Down', category: 'NAV MODE', ledColor: 'cyan', ledBehavior: 'solid', action: 'AR_DOWN', shortcut: 'ArrowDown' },
      'C6': { label: '▶ RIGHT', sublabel: 'D-Pad Right', category: 'NAV MODE', ledColor: 'cyan', ledBehavior: 'solid', action: 'AR_RIGHT', shortcut: 'ArrowRight' },
      'B7': { label: 'BUTTON A', sublabel: 'Arcade Primary Fling', category: 'SYS CONT', ledColor: 'red', ledBehavior: 'solid', action: 'AR_A', shortcut: 'KeyZ' },
      'C7': { label: 'BUTTON B', sublabel: 'Arcade Defend Fire', category: 'SYS CONT', ledColor: 'green', ledBehavior: 'solid', action: 'AR_B', shortcut: 'KeyX' }
    }
  }
];

export function PresetManager({ 
  currentMode, 
  customKeyOverrides, 
  setCustomKeyOverrides, 
  layoutKeys, 
  appendEventLog, 
  playHardwareTick 
}: PresetManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetCategory, setPresetCategory] = useState<string>('Sys');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [customPresets, setCustomPresets] = useState<SavedPreset[]>([]);
  
  // Custom Keycap Editor attributes
  const [selectedKeyId, setSelectedKeyId] = useState<string>('A1');
  const [editLabel, setEditLabel] = useState('');
  const [editSublabel, setEditSublabel] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editLedColor, setEditLedColor] = useState<LedColor>('off');
  const [editLedBehavior, setEditLedBehavior] = useState<LedBehavior>('off');
  const [editAction, setEditAction] = useState('');
  const [editShortcut, setEditShortcut] = useState('');

  // Save/Export states
  const [copied, setCopied] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Load custom presets list on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('xk80_saved_presets_list');
      if (stored) {
        setCustomPresets(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse saved presets.', e);
    }
  }, []);

  // Update single key form attributes whenever selected key ID changes
  useEffect(() => {
    const activeSpec = layoutKeys.find(k => k.id === selectedKeyId);
    if (activeSpec) {
      setEditLabel(activeSpec.label);
      setEditSublabel(activeSpec.sublabel);
      setEditCategory(activeSpec.category);
      setEditLedColor(activeSpec.ledColor);
      setEditLedBehavior(activeSpec.ledBehavior);
      setEditAction(activeSpec.action);
      setEditShortcut(activeSpec.shortcut || '');
    }
  }, [selectedKeyId, layoutKeys, isOpen]);

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  // Create & Save Current layout to presets list
  const handleSavePreset = () => {
    if (!presetName.trim()) {
      playHardwareTick('reject');
      triggerFeedback('ERROR: Preset name cannot be empty.');
      return;
    }

    const payload: SavedPreset = {
      name: presetName.trim(),
      mode: currentMode,
      overrides: { ...customKeyOverrides },
      createdAt: new Date().toISOString(),
      category: presetCategory
    };

    const nextPresets = [payload, ...customPresets.filter(p => p.name !== payload.name)];
    setCustomPresets(nextPresets);
    localStorage.setItem('xk80_saved_presets_list', JSON.stringify(nextPresets));
    setPresetName('');
    playHardwareTick('success');
    appendEventLog('preset', `Saved mapping configuration "${payload.name}" successfully`, 'success');
    triggerFeedback(`SAVED: "${payload.name}" added!`);
  };

  // Delete physical preset
  const handleDeletePreset = (nameToDelete: string) => {
    playHardwareTick('click');
    const nextPresets = customPresets.filter(p => p.name !== nameToDelete);
    setCustomPresets(nextPresets);
    localStorage.setItem('xk80_saved_presets_list', JSON.stringify(nextPresets));
    appendEventLog('preset', `Deleted profile preset "${nameToDelete}"`, 'warning');
    triggerFeedback(`DELETED: "${nameToDelete}" removed.`);
  };

  // Load Mapping config Overrides
  const handleLoadPreset = (preset: { name: string; overrides: Record<string, Partial<KeyConfig>> }) => {
    playHardwareTick('success');
    setCustomKeyOverrides(preset.overrides);
    appendEventLog('preset', `Loaded grid mapping template "${preset.name}"`, 'success');
    triggerFeedback(`LOADED: "${preset.name}" applied to active grid.`);
  };

  // Copy json string to clipboard
  const handleExportJson = () => {
    try {
      const txt = JSON.stringify(customKeyOverrides, null, 2);
      navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      playHardwareTick('success');
    } catch (e) {
      triggerFeedback('Export Failed');
    }
  };

  // Parse imported string overrides
  const handleImportJson = () => {
    if (!importJsonText.trim()) return;
    try {
      const parsed = JSON.parse(importJsonText.trim());
      if (typeof parsed === 'object' && parsed !== null) {
        setCustomKeyOverrides(parsed);
        setImportJsonText('');
        playHardwareTick('success');
        appendEventLog('preset', 'Custom JSON key maps override imported successfully!', 'success');
        triggerFeedback('SUCCESS: Key mappings imported.');
      } else {
        throw new Error('Invalid format');
      }
    } catch (e) {
      playHardwareTick('reject');
      triggerFeedback('ERROR: Invalid JSON key structure parsing failed.');
    }
  };

  // Apply properties edited in custom Keycap Editor Form
  const handleApplyKeyChanges = () => {
    const nextOverrides = { ...customKeyOverrides };
    nextOverrides[selectedKeyId] = {
      label: editLabel,
      sublabel: editSublabel,
      category: editCategory,
      ledColor: editLedColor,
      ledBehavior: editLedBehavior,
      action: editAction,
      shortcut: editShortcut || undefined
    };
    
    setCustomKeyOverrides(nextOverrides);
    playHardwareTick('success');
    appendEventLog('preset', `Customized keycap ${selectedKeyId}: label -> "${editLabel}"`, 'success');
    triggerFeedback(`SUCCESS: Registered custom metadata for Key [${selectedKeyId}].`);
  };

  // Delete dynamic settings override for selected key
  const handleResetSelectedKey = () => {
    const nextOverrides = { ...customKeyOverrides };
    delete nextOverrides[selectedKeyId];
    setCustomKeyOverrides(nextOverrides);
    playHardwareTick('click');
    
    // Refresh editor form fields back to base Layout
    const activeSpec = layoutKeys.find(k => k.id === selectedKeyId);
    if (activeSpec) {
      setEditLabel(activeSpec.label);
      setEditSublabel(activeSpec.sublabel);
      setEditCategory(activeSpec.category);
      setEditLedColor(activeSpec.ledColor);
      setEditLedBehavior(activeSpec.ledBehavior);
      setEditAction(activeSpec.action);
      setEditShortcut(activeSpec.shortcut || '');
    }
    triggerFeedback(`RESET: Key [${selectedKeyId}] restored to layout defaults.`);
  };

  return (
    <div className="relative font-mono">
      {/* Launch Trigger Button */}
      <button
        onClick={() => {
          playHardwareTick('click');
          setIsOpen(!isOpen);
        }}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#020204]/95 border border-cyber-border text-xs font-bold text-cyber-cyan hover:bg-[#00f3ff0a] cursor-pointer relative uppercase tracking-wider"
        id="btn-preset-manager-trigger"
      >
        <FolderOpen className="w-3.5 h-3.5 text-cyber-cyan animate-pulse" />
        Preset Manager
        {Object.keys(customKeyOverrides).length > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-cyber-red text-white text-[8px] font-mono leading-none py-0.5 px-1 font-extrabold border border-cyber-red/50 animate-pulse">
            MODIFIED
          </span>
        )}
      </button>

      {/* Main Glassmorphism Custom Modal Overlay */}
      {isOpen && (
        <div className="absolute top-10 right-0 z-[5000] w-[520px] bg-[#05050ce0] backdrop-blur-2xl border-2 border-cyber-cyan p-4 shadow-[0_0_28px_rgba(0,243,255,0.35)] select-none text-slate-300 flex flex-col gap-3 rounded-none">
          {/* Top aesthetic glow bar */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyber-cyan via-cyber-purple to-cyber-red" />
          
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-cyber-border/40 pb-2.5">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase italic flex items-center gap-1.5">
              <Keyboard className="w-4 h-4 text-cyber-cyan" />
              XK-80 Master Mapping Preset Manager
            </h4>
            <button
              onClick={() => {
                playHardwareTick('click');
                setIsOpen(false);
              }}
              className="p-1 hover:bg-[#ff003c22] border border-transparent hover:border-[#ff003c]/40 text-slate-500 hover:text-cyber-red cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Status/Feedback message indicator */}
          {feedbackMsg ? (
            <div className="bg-[#020204] border border-cyber-orange/40 p-1.5 text-[9.5px] text-cyber-orange text-center animate-pulse tracking-wide font-semibold">
              // {feedbackMsg}
            </div>
          ) : (
            <div className="text-[9px] text-slate-500 uppercase leading-none">
              PERSISTENT MEMORY MODULES V2.5 // LOCAL STORAGE BUFFER
            </div>
          )}

          {/* Tabs header controls inside modal */}
          <div className="grid grid-cols-2 gap-2 text-[10.5px]">
            <button 
              onClick={() => { playHardwareTick('click'); setEditorOpen(false); }}
              className={`py-1 rounded-none border text-center font-bold uppercase transition-all cursor-pointer ${!editorOpen ? 'bg-[#00f3ff12] border-cyber-cyan text-cyber-cyan' : 'bg-transparent border-cyber-border/40 text-slate-400 hover:text-white'}`}
            >
              Profiles & Import
            </button>
            <button 
              onClick={() => { playHardwareTick('click'); setEditorOpen(true); }}
              className={`py-1 rounded-none border text-center font-bold uppercase transition-all cursor-pointer ${editorOpen ? 'bg-[#bc13fe12] border-cyber-purple text-cyber-purple' : 'bg-transparent border-cyber-border/40 text-slate-400 hover:text-white'}`}
            >
              Live Coordinates Editor
            </button>
          </div>

          {!editorOpen ? (
            /* Tab 1: Profiles List, Save & Backup Panel with Vertical Category Sidebar */
            <div className="flex gap-3.5 flex-1 max-h-[380px] min-h-[350px] overflow-hidden">
              
              {/* Vertical Filter/Tab Sidebar */}
              <div className="w-[100px] flex flex-col gap-1.5 shrink-0 border-r border-cyber-border/20 pr-2 select-none">
                <span className="text-[8px] text-slate-500 font-extrabold tracking-widest uppercase mb-1">
                  CATEGORIES
                </span>
                {['All', 'Sys', 'Dev', 'Audio', 'General'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      playHardwareTick('click');
                      setSelectedFilter(cat);
                      appendEventLog('preset', `Preset filter changed to: ${cat.toUpperCase()}`, 'info');
                    }}
                    className={`w-full py-2 px-2 text-[8.5px] uppercase font-bold tracking-wider select-none transition-all duration-100 border text-left cursor-pointer relative ${
                      selectedFilter === cat
                        ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-[0_0_8px_rgba(0,243,255,0.15)] font-black'
                        : 'bg-[#020204]/60 border-cyber-border/40 text-slate-400 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    {selectedFilter === cat && (
                      <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-cyber-cyan" />
                    )}
                    {cat}
                  </button>
                ))}
              </div>

              {/* Scrollable Right Panel Area */}
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-0.5" id="preset-list-content">
                
                {/* Build-In Grid Layout templates selector */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase flex items-center justify-between">
                    <span>1. Built-in Workflows</span>
                    <span className="text-[7.5px] text-slate-600 font-bold lowercase">
                      ({BUILT_IN_PRESETS.filter(bp => selectedFilter === 'All' || bp.category.toLowerCase() === selectedFilter.toLowerCase()).length} matched)
                    </span>
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {BUILT_IN_PRESETS.filter((bp) => 
                      selectedFilter === 'All' || bp.category.toLowerCase() === selectedFilter.toLowerCase()
                    ).map((bp) => (
                      <div 
                        key={bp.name} 
                        className="bg-[#020204]/90 p-2 border border-cyber-border/40 hover:border-cyber-cyan/50 transition-colors flex items-center justify-between gap-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold text-white uppercase italic">{bp.name}</span>
                            <span className="text-[7.5px] bg-cyber-cyan/15 border border-cyber-cyan/35 px-1 font-bold text-cyber-cyan uppercase leading-none py-0.5">
                              {bp.mode}
                            </span>
                            <span className="text-[7.5px] bg-[#bc13fe]/15 border border-[#bc13fe]/35 px-1 font-bold text-[#bc13fe] uppercase leading-none py-0.5">
                              {bp.category}
                            </span>
                          </div>
                          <p className="text-[8.5px] text-slate-500 mt-1 leading-normal">{bp.description}</p>
                        </div>
                        <button
                          onClick={() => handleLoadPreset(bp)}
                          className="py-1 px-2.5 bg-cyber-cyan/10 hover:bg-[#00f3ff12] border border-cyber-cyan/40 hover:border-cyber-cyan text-[9px] font-extrabold text-cyber-cyan cursor-pointer uppercase font-mono tracking-wider shrink-0 transition-colors"
                        >
                          LOAD
                        </button>
                      </div>
                    ))}
                    {BUILT_IN_PRESETS.filter((bp) => 
                      selectedFilter === 'All' || bp.category.toLowerCase() === selectedFilter.toLowerCase()
                    ).length === 0 && (
                      <div className="text-center py-2 text-[8.5px] font-mono text-slate-600 italic">
                        No built-in workflows in this category.
                      </div>
                    )}
                  </div>
                </div>

                {/* Saved User Custom presets listed here */}
                <div className="space-y-1.5 border-t border-cyber-border/30 pt-3">
                  <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase flex items-center justify-between">
                    <span>2. User Created Workflows</span>
                    <span className="text-[7.5px] text-slate-600 font-bold lowercase">
                      ({customPresets.filter(preset => selectedFilter === 'All' || (preset.category || 'Sys').toLowerCase() === selectedFilter.toLowerCase()).length} matched)
                    </span>
                  </span>
                  {customPresets.length === 0 ? (
                    <div className="bg-[#020204]/30 rounded-none p-4 text-center border border-dashed border-cyber-border/30 text-[9px] text-slate-650 italic leading-normal">
                      NO USER CREATED KEY GRIDS STORED. WRITE A PRESET NAME BELOW TO PERSIST CURRENT STATE.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5 max-h-32 overflow-y-auto">
                      {customPresets.filter(preset => 
                        selectedFilter === 'All' || (preset.category || 'Sys').toLowerCase() === selectedFilter.toLowerCase()
                      ).map((preset) => (
                        <div 
                          key={preset.name} 
                          className="bg-[#020204]/90 p-2 border border-cyber-border/60 hover:border-[#bc13fe]/50 transition-colors flex items-center justify-between gap-3 text-wrap"
                        >
                          <div className="flex-1 leading-snug">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10.5px] font-mono font-bold text-white uppercase italic block">
                                {preset.name}
                              </span>
                              <span className="text-[7.5px] bg-cyber-cyan/15 border border-cyber-cyan/35 px-1 py-0.5 font-bold text-cyber-cyan uppercase leading-none">
                                {preset.mode}
                              </span>
                              <span className="text-[7.5px] bg-[#bc13fe]/15 border border-[#bc13fe]/35 px-1 py-0.5 font-bold text-[#bc13fe] uppercase leading-none">
                                {preset.category || 'Sys'}
                              </span>
                            </div>
                            <span className="text-[7.5px] text-slate-500 font-bold block uppercase mt-1">
                              Saved: {new Date(preset.createdAt).toLocaleString()} | Overrides: {Object.keys(preset.overrides).length} keys
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleLoadPreset(preset)}
                              className="py-1 px-2.5 bg-[#bc13fe]/10 hover:bg-[#bc13fe]/20 border border-[#bc13fe]/40 hover:border-[#bc13fe] text-[9px] font-extrabold text-[#bc13fe] cursor-pointer uppercase transition-colors"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => handleDeletePreset(preset.name)}
                              className="p-1 hover:bg-[#ff003c22] border border-cyber-border/45 hover:border-[#ff003c]/40 text-slate-500 hover:text-[#ff003c] cursor-pointer transition-colors"
                              title="Delete Preset"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {customPresets.filter(preset => 
                        selectedFilter === 'All' || (preset.category || 'Sys').toLowerCase() === selectedFilter.toLowerCase()
                      ).length === 0 && (
                        <div className="text-center py-2 text-[8.5px] font-mono text-slate-600 italic border border-dashed border-cyber-border/20">
                          No saved presets match the "{selectedFilter}" category filter.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Form trigger to Save New Custom mappings */}
                <div className="space-y-1.5 border-t border-cyber-border/30 pt-3 flex flex-col">
                  <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase">
                    3. Save Current Grid Mapping
                  </span>
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      placeholder="Enter Custom mapping name..."
                      className="col-span-6 bg-[#020204] border border-cyber-border/80 px-2.5 py-1.5 text-[10px] uppercase font-bold text-white focus:outline-none focus:border-cyber-cyan"
                    />
                    <select
                      value={presetCategory}
                      onChange={(e) => {
                        playHardwareTick('click');
                        setPresetCategory(e.target.value);
                      }}
                      className="col-span-3 bg-[#020204] border border-cyber-border/80 px-1 text-[9px] font-bold text-cyber-cyan focus:outline-none cursor-pointer uppercase font-mono"
                    >
                      <option value="Sys">Sys</option>
                      <option value="Dev">Dev</option>
                      <option value="Audio">Audio</option>
                      <option value="General">General</option>
                    </select>
                    <button
                      onClick={handleSavePreset}
                      className="col-span-3 bg-cyber-green/10 hover:bg-[#00ff9d1b] border border-cyber-green text-[9px] font-extrabold text-cyber-green cursor-pointer uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                </div>

                {/* JSON export / import raw actions */}
                <div className="space-y-1.5 border-t border-cyber-border/30 pt-3">
                  <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase">
                    4. Raw Config Backup (JSON)
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1 flex flex-col justify-between">
                      <p className="text-[8.5px] text-slate-550 leading-relaxed">
                        Export currently configured key mappings to clipboard as a portable JSON backup file.
                      </p>
                      <button
                        onClick={handleExportJson}
                        className="w-full py-1.5 bg-cyber-cyan/10 border border-cyber-cyan/40 hover:border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan/20 cursor-pointer text-[9px] font-extrabold uppercase flex items-center justify-center gap-1.5"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'COPIED TO SYSTEM' : 'COPY MAPPINGS'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <textarea
                        value={importJsonText}
                        onChange={(e) => setImportJsonText(e.target.value)}
                        placeholder='Paste JSON overrides here...'
                        className="w-full h-11 bg-[#020204] border border-cyber-border/80 text-[7.5px] font-mono p-1 text-cyber-green select-all focus:outline-none resize-none leading-tight"
                      />
                      <button
                        onClick={handleImportJson}
                        disabled={!importJsonText.trim()}
                        className={`w-full py-1.5 text-[9px] font-extrabold uppercase flex items-center justify-center gap-1.5 cursor-pointer ${
                          importJsonText.trim()
                            ? 'bg-cyber-purple/15 text-cyber-purple border border-cyber-purple'
                            : 'bg-transparent border border-cyber-border/30 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Upload className="w-3 h-3" />
                        Import Key Overrides
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* Tab 2: Live Coordinates Editor (Edit single key configuration metadata) */
            <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[380px] p-0.5">
              <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase block mb-1">
                Configure Physical key parameters (0-79 matrix)
              </span>

              {/* Key ID picker selector */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-500 block uppercase">
                    Select Target coordinate key code
                  </label>
                  <select
                    value={selectedKeyId}
                    onChange={(e) => {
                      playHardwareTick('click');
                      setSelectedKeyId(e.target.value);
                    }}
                    className="w-full mt-1 bg-[#020204] border border-cyber-border p-1.5 text-xs text-white font-mono uppercase focus:outline-none focus:border-cyber-purple select-none cursor-pointer"
                  >
                    {layoutKeys.map(k => (
                      <option key={k.id} value={k.id}>
                        {k.id} // ({k.label})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex flex-col justify-end">
                  <div className="bg-[#020204] border border-cyber-border/60 p-2 text-wrap text-center">
                    <span className="text-[7.5px] text-slate-500 block leading-tight font-extrabold">COORDINATED PIN INDEX</span>
                    <span className="text-[12px] text-cyber-cyan font-mono font-bold leading-none tracking-wider uppercase inline-block mt-0.5">
                      COL {layoutKeys.find(k => k.id === selectedKeyId)?.col} // ROW {layoutKeys.find(k => k.id === selectedKeyId)?.row}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key fields */}
              <div className="grid grid-cols-2 gap-2 text-[10px] mt-1">
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">Keycap Display Label (Top)</label>
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 px-2 py-1 uppercase font-bold text-white focus:outline-none"
                    placeholder="e.g. PORTAINER"
                  />
                </div>
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">Auxiliary Sublabel</label>
                  <input
                    type="text"
                    value={editSublabel}
                    onChange={(e) => setEditSublabel(e.target.value)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 px-2 py-1 text-white focus:outline-none font-mono"
                    placeholder="e.g. Docker sync"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">Key group Category</label>
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 px-2 py-1 text-white uppercase focus:outline-none"
                    placeholder="e.g. SYS CONT"
                  />
                </div>
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">Physical Shortcut</label>
                  <input
                    type="text"
                    value={editShortcut}
                    onChange={(e) => setEditShortcut(e.target.value)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 px-2 py-1 text-white uppercase focus:outline-none"
                    placeholder="e.g. F13-A1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">LED alternate color</label>
                  <select
                    value={editLedColor}
                    onChange={(e) => setEditLedColor(e.target.value as LedColor)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 p-1 font-mono text-white select-none cursor-pointer"
                  >
                    <option value="off">OFF / SHIELDED</option>
                    <option value="blue">BLUE</option>
                    <option value="cyan">CYAN</option>
                    <option value="purple">PURPLE</option>
                    <option value="magenta">MAGENTA</option>
                    <option value="green">GREEN</option>
                    <option value="amber">AMBER</option>
                    <option value="red">RED</option>
                  </select>
                </div>
                <div>
                  <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">LED Pulsing glow emission</label>
                  <select
                    value={editLedBehavior}
                    onChange={(e) => setEditLedBehavior(e.target.value as LedBehavior)}
                    className="w-full mt-0.5 bg-[#020204] border border-cyber-border/80 p-1 font-mono text-white select-none cursor-pointer"
                  >
                    <option value="off">OFF / NO REFLECTIONS</option>
                    <option value="solid">SOLID EMISSION</option>
                    <option value="pulse">SLOW GLOW PULSE</option>
                    <option value="flash">RAPID SYNC FLASH</option>
                    <option value="wave">EXPONENTIAL WAVE</option>
                  </select>
                </div>
              </div>

              <div className="text-[10px] mt-1 space-y-0.5">
                <label className="text-[8.5px] font-extrabold text-slate-505 text-slate-500 uppercase">System dispatcher macro command action link</label>
                <input
                  type="text"
                  value={editAction}
                  onChange={(e) => setEditAction(e.target.value)}
                  className="w-full bg-[#020204] border border-cyber-border/80 px-2.5 py-1.5 text-cyber-green font-mono font-bold focus:outline-none focus:border-cyber-green select-all"
                  placeholder="e.g. RUN_DOCKER_IMAGE"
                />
              </div>

              {/* Apply/Reset action buttons */}
              <div className="grid grid-cols-2 gap-2 mt-3 text-[10px]" id="editor-actions">
                <button
                  onClick={handleResetSelectedKey}
                  className="py-2.5 bg-[#ff003c0c] border border-cyber-red/50 hover:bg-[#ff003c15] text-cyber-red hover:border-cyber-red uppercase font-black cursor-pointer tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset Key Defaults
                </button>
                <button
                  onClick={handleApplyKeyChanges}
                  className="py-2.5 bg-cyber-purple/10 border border-cyber-purple hover:bg-cyber-purple/20 text-white uppercase font-black cursor-pointer tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-[0_0_8px_rgba(188,19,254,0.2)]"
                >
                  <Check className="w-3.5 h-3.5 text-cyber-purple" />
                  Save Key Overrides
                </button>
              </div>

              <div className="p-2 border border-cyber-border/40 bg-[#020204]/90 text-[8.5px] text-slate-500 mt-1 leading-normal select-none">
                // IMPORTANT: Saving overrides writes coordinates straight into the RAM mapping buffer. Click 'Profiles & Import' to save the complete layout set to local storage permanently.
              </div>
            </div>
          )}

          {/* Modal Footer stamp */}
          <div className="border-t border-cyber-border/40 pt-2.5 flex items-center justify-between text-[8px] text-slate-500 leading-none">
            <span>RAM BUFFER ADDRESS: xf80_matrix_io</span>
            <span>OVERRIDE COMPLEMENTS: {Object.keys(customKeyOverrides).length}</span>
          </div>
        </div>
      )}
    </div>
  );
}
