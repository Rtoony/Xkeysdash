import { KeyConfig, ProfileMode, TelemetryState } from './types';

// Helper to translate coordinate to grid key name
export function getKeyId(row: number, col: number): string {
  const rowLetter = String.fromCharCode(65 + row); // 0=A, 1=B, etc.
  return `${rowLetter}${col + 1}`;
}

export function generateLayout(mode: ProfileMode, state: TelemetryState): KeyConfig[] {
  const keys: KeyConfig[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      const id = getKeyId(row, col);
      
      // Default placeholder key template
      let key: KeyConfig = {
        id,
        row,
        col,
        label: `KEY ${id}`,
        sublabel: `unassigned`,
        category: 'Reserved',
        ledColor: 'off',
        ledBehavior: 'off',
        action: 'CMD_NONE',
        shortcut: `F13-${id}`
      };

      // Base category mapping
      if (row === 0) { key.category = 'SYS CONT'; }
      else if (row === 1) { key.category = 'NET BACK'; }
      else if (row === 2) { key.category = 'DEV CORE'; }
      else if (row === 3) { key.category = 'DATABASE'; }
      else if (row === 4) { key.category = 'AI MODELS'; }
      else if (row === 5) { key.category = 'VOICE STT'; }
      else if (row === 6) { key.category = 'RESEARCH'; }
      else if (row === 7) { key.category = 'NAV MODE'; }

      // Apply mode customizations
      if (mode === 'ops') {
        applyOpsLayout(key, row, col, state);
      } else if (mode === 'ai_voice') {
        applyAiVoiceLayout(key, row, col, state);
      } else if (mode === 'nemo') {
        applyNemoLayout(key, row, col, state);
      }

      keys.push(key);
    }
  }

  return keys;
}

function applyOpsLayout(key: KeyConfig, row: number, col: number, state: TelemetryState) {
  // Row 0: Docker Container Administration
  if (row === 0) {
    if (col === 0) {
      key.label = 'PORTAINER';
      key.sublabel = 'docker-web.local';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'PORTAINER_LINK';
    } else if (col === 1) {
      key.label = 'NGINX PROX';
      key.sublabel = state.activeContainers > 3 ? 'Active (v1.24)' : 'Degraded';
      key.ledColor = state.activeContainers > 3 ? 'blue' : 'amber';
      key.ledBehavior = 'solid';
      key.action = 'PROXY_STATS';
    } else if (col === 2) {
      key.label = 'TRAEFIK';
      key.sublabel = 'Ingress Gateway';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'TRAEFIK_DASH';
    } else if (col === 3) {
      key.label = 'OLLAMA SRV';
      key.sublabel = state.ollamaStatus === 'active' ? 'Llama Loaded' : 'Idle';
      key.ledColor = state.ollamaStatus === 'active' ? 'purple' : 'off';
      key.ledBehavior = state.ollamaStatus === 'active' ? 'pulse' : 'off';
      key.action = 'OLLAMA_MONITOR';
    } else if (col === 4) {
      key.label = 'GRAFANA';
      key.sublabel = 'Metrics dashboard';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'LAUNCH_GRAFANA';
    } else if (col === 5) {
      key.label = 'PROMETHEUS';
      key.sublabel = '9090 - Scraping';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'LAUNCH_PROMETHEUS';
    } else if (col === 6) {
      key.label = 'NODE EXPORT';
      key.sublabel = 'Physical metrics';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'NODE_MON';
    } else if (col === 7) {
      key.label = 'WATCHTOWER';
      key.sublabel = 'Daily auto-pull';
      key.ledColor = 'cyan';
      key.ledBehavior = 'solid';
      key.action = 'WATCH_LOGS';
    } else if (col === 8) {
      key.label = 'SYS PRUNE';
      key.sublabel = 'Clean docker temp';
      key.ledColor = 'amber';
      key.ledBehavior = 'pulse';
      key.action = 'DOCKER_PRUNE';
    } else if (col === 9) {
      key.label = 'RESTART ALL';
      key.sublabel = 'Containers reset';
      key.ledColor = 'red';
      key.ledBehavior = 'flash';
      key.action = 'RESTART_DOCKER_GRID';
    }
  }

  // Row 1: Networks / Storage & Backups
  else if (row === 1) {
    if (col === 0) {
      key.label = 'LAN METRICS';
      key.sublabel = '10GbE Gateway';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'LAN_GRAPH';
    } else if (col === 1) {
      key.label = 'OPNSENSE';
      key.sublabel = '192.168.1.1';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'OPNS_DASH';
    } else if (col === 2) {
      key.label = 'SYNOLOGY';
      key.sublabel = 'NAS Status: OK';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'NAS_EXPLORER';
    } else if (col === 3) {
      key.label = 'ZFS RAID Z2';
      key.sublabel = '64TB - Scrubbing';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'RAID_SCRUB';
    } else if (col === 4) {
      key.label = 'UNIFI CNTRL';
      key.sublabel = 'AP-Pro x3 online';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'UNIFI_MAP';
    } else if (col === 5) {
      key.label = 'RESTIC CONF';
      key.sublabel = 'Repo: AWS S3';
      key.ledColor = 'cyan';
      key.ledBehavior = 'solid';
      key.action = 'RESTIC_INFO';
    } else if (col === 6) {
      key.label = 'RESTIC RUN';
      key.label = state.resticStatus === 'running' ? 'RESTIC RUNNING' : 'RESTIC RUN';
      key.sublabel = state.resticStatus === 'running' ? `${state.resticProgress}% Backing up...` : 'Trigger Backup';
      key.ledColor = state.resticStatus === 'running' ? 'red' : 'amber';
      key.ledBehavior = state.resticStatus === 'running' ? 'flash' : 'solid';
      key.action = 'TRIGGER_BACKUP';
    } else if (col === 7) {
      key.label = 'RESTIC CHECK';
      key.sublabel = 'Verify backup integrity';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'RESTIC_VERIFY';
    } else if (col === 8) {
      key.label = 'RESTIC PRUNE';
      key.sublabel = 'Clean snapshot diffs';
      key.ledColor = 'amber';
      key.ledBehavior = 'solid';
      key.action = 'RESTIC_PRUNE';
    } else if (col === 9) {
      key.label = 'FAIL RECOVERY';
      key.sublabel = 'Restore safe dump';
      key.ledColor = 'red';
      key.ledBehavior = 'pulse';
      key.action = 'RESTIC_ROLLBACK';
    }
  }

  // Row 2: Dev Environment / Launchers
  else if (row === 2) {
    if (col < 5) {
      // IDE launchers
      const ides = ['VVS CODE', 'NEOVIM', 'WEBSTORM', 'INTELLIJ', 'TERMINAL'];
      const actions = ['L_VSCODE', 'L_NEOVIM', 'L_WEBSTORM', 'L_INTELLIJ', 'L_TERM'];
      key.label = ides[col];
      key.sublabel = `Launch Environment`;
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = actions[col];
    } else if (col === 5) {
      key.label = 'VITE DEV';
      key.sublabel = 'Port 3000 monitor';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'MON_VITE';
    } else if (col === 6) {
      key.label = 'GIT COMM';
      key.sublabel = 'Stage & push macro';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'GIT_PUSH';
    } else if (col === 7) {
      key.label = 'LINT FIX';
      key.sublabel = 'Run linter system';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'RUN_LINTER';
    } else if (col === 8) {
      key.label = 'VGA BENCH';
      key.sublabel = 'RTX 5090 render testing';
      key.ledColor = 'magenta';
      key.ledBehavior = 'solid';
      key.action = 'BENCH_VGA';
    } else if (col === 9) {
      key.label = 'DEV LOGS';
      key.sublabel = 'Tail local core service';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'TAIL_SYS';
    }
  }

  // Row 3: Database Clusters
  else if (row === 3) {
    if (col === 0) {
      key.label = 'POSTGRES';
      key.sublabel = 'Port 5432 - Active';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'PG_DASH';
    } else if (col === 1) {
      key.label = 'PG REPLIC';
      key.sublabel = 'Secondary Sync OK';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'PG_REPLIC_STATS';
    } else if (col === 2) {
      key.label = 'REDIS MEM';
      key.sublabel = 'Key caching layer';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'REDIS_STATS';
    } else if (col === 3) {
      key.label = 'MONGODB';
      key.sublabel = 'NoSQL raw archive';
      key.ledColor = 'green';
      key.ledBehavior = 'solid';
      key.action = 'MONGO_DASH';
    } else if (col === 4) {
      key.label = 'CLICKHOUSE';
      key.sublabel = 'Analytics database';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'CLICK_DASH';
    } else if (col === 5) {
      key.label = 'SQL DUMP';
      key.sublabel = 'Manual snapshot trigger';
      key.ledColor = 'amber';
      key.ledBehavior = 'solid';
      key.action = 'DB_DUMP';
    } else if (col === 6) {
      key.label = 'DB PRUNE';
      key.sublabel = 'Clear transient queries';
      key.ledColor = 'amber';
      key.ledBehavior = 'solid';
      key.action = 'DB_VACUUM';
    } else if (col === 7) {
      key.label = 'ELASTIC';
      key.sublabel = 'Search cluster';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'ELASTIC_MON';
    } else if (col === 8) {
      key.label = 'DB TUNER';
      key.sublabel = 'Analyze slow queries';
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'DB_ANALYZE_SPEED';
    } else if (col === 9) {
      key.label = 'KILL QUERY';
      key.sublabel = 'Abort rogue locks';
      key.ledColor = 'red';
      key.ledBehavior = 'flash';
      key.action = 'KILL_SQL_LOCK';
    }
  }

  // Row 4-6: Common Ops Keys and Mode placeholders
  else if (row === 4) {
    key.label = `AI SWAP ${col+1}`;
    key.sublabel = `Model Preset ${col+1}`;
    key.ledColor = 'off';
    key.action = 'SWITCH_AI_PRESET';
  } else if (row === 5) {
    key.label = `VOICE CMD ${col+1}`;
    key.sublabel = `Macro preset F${13+col}`;
    key.ledColor = 'off';
    key.action = 'SWITCH_VOICE_PRESET';
  } else if (row === 6) {
    key.label = `NEMO AGT ${col+1}`;
    key.sublabel = `Nemo routine ${col+1}`;
    key.ledColor = 'off';
    key.action = 'SWITCH_NEMO_PRESET';
  }

  // Row 7: Navigation & Settings
  else if (row === 7) {
    applyNavRow(key, col, state);
  }
}

function applyAiVoiceLayout(key: KeyConfig, row: number, col: number, state: TelemetryState) {
  // Row 4: AI Model Controllers
  if (row === 4) {
    if (col === 0) {
      key.label = 'OLLAMA CHK';
      key.sublabel = 'Check service';
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'OLLAMA_CHK';
    } else if (col === 1) {
      key.label = 'Llama 3 8B';
      key.sublabel = state.ollamaModel === 'llama3:8b' ? 'ACTIVE' : 'Load Model';
      key.ledColor = state.ollamaModel === 'llama3:8b' ? 'green' : 'purple';
      key.ledBehavior = state.ollamaModel === 'llama3:8b' ? 'solid' : 'off';
      key.action = 'LOAD_MODEL_LLAMA8B';
    } else if (col === 2) {
      key.label = 'DeepSeek R1';
      key.sublabel = state.ollamaModel === 'deepseek-r1:70b' ? 'ACTIVE' : 'Load Model';
      key.ledColor = state.ollamaModel === 'deepseek-r1:70b' ? 'green' : 'purple';
      key.ledBehavior = state.ollamaModel === 'deepseek-r1:70b' ? 'solid' : 'off';
      key.action = 'LOAD_MODEL_DEEPSEEK';
    } else if (col === 3) {
      key.label = 'Mistral 7B';
      key.sublabel = state.ollamaModel === 'mistral:latest' ? 'ACTIVE' : 'Load Model';
      key.ledColor = state.ollamaModel === 'mistral:latest' ? 'green' : 'purple';
      key.ledBehavior = state.ollamaModel === 'mistral:latest' ? 'solid' : 'off';
      key.action = 'LOAD_MODEL_MISTRAL';
    } else if (col === 4) {
      key.label = 'Phi 4 Mini';
      key.sublabel = state.ollamaModel === 'phi4' ? 'ACTIVE' : 'Load Model';
      key.ledColor = state.ollamaModel === 'phi4' ? 'green' : 'purple';
      key.ledBehavior = state.ollamaModel === 'phi4' ? 'solid' : 'off';
      key.action = 'LOAD_MODEL_PHI4';
    } else if (col === 5) {
      key.label = 'TEMP UP';
      key.sublabel = `Temp: ${(state.ollamaTemperature + 0.1).toFixed(1)}`;
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'TEMP_UP';
    } else if (col === 6) {
      key.label = 'TEMP DOWN';
      key.sublabel = `Temp: ${(state.ollamaTemperature - 0.1).toFixed(1)}`;
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'TEMP_DOWN';
    } else if (col === 7) {
      key.label = 'PROMPT LIB';
      key.sublabel = 'Show selector';
      key.ledColor = 'cyan';
      key.ledBehavior = 'solid';
      key.action = 'PROMPT_LIBRARY';
    } else if (col === 8) {
      key.label = 'CLEAR CONTEXT';
      key.sublabel = 'Empty history';
      key.ledColor = 'amber';
      key.ledBehavior = 'pulse';
      key.action = 'CLEAR_CONTEXT';
    } else if (col === 9) {
      key.label = 'PURGE GPU';
      key.sublabel = 'Evict cache';
      key.ledColor = 'red';
      key.ledBehavior = 'flash';
      key.action = 'PURGE_GPU';
    }
  }

  // Row 5: Voice STT & Dictation
  else if (row === 5) {
    if (col === 0) {
      key.label = 'MIC ACTIVE';
      key.sublabel = state.voiceActive ? 'ONLINE' : 'OFFLINE';
      key.ledColor = state.voiceActive ? 'red' : 'blue';
      key.ledBehavior = state.voiceActive ? 'flash' : 'solid';
      key.action = 'TOGGLE_MIC';
    } else if (col === 1) {
      key.label = 'VOICE PTT';
      key.sublabel = state.voiceActive ? 'TALK NOW' : 'HOLD TO TALK';
      key.ledColor = state.voiceActive ? 'red' : 'purple';
      key.ledBehavior = state.voiceActive ? 'pulse' : 'solid';
      key.action = 'HOLD_PTT';
    } else if (col === 2) {
      key.label = 'AUTO PUNC';
      key.sublabel = 'Formatting AI';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'TOGGLE_PUNC';
    } else if (col === 3) {
      key.label = 'DICTATE TO IDE';
      key.sublabel = 'Focus input target';
      key.ledColor = 'cyan';
      key.ledBehavior = 'solid';
      key.action = 'DICTATE_IDE';
    } else if (col === 4) {
      key.label = 'VOICE MACROS';
      key.sublabel = '12 custom phrases';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'MACRO_LIST';
    } else if (col === 5) {
      key.label = 'TRANSLATE_JP';
      key.sublabel = 'Output to Japanese';
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'TRANS_JP';
    } else if (col === 6) {
      key.label = 'RE-TYPER';
      key.sublabel = 'Correct last block';
      key.ledColor = 'purple';
      key.ledBehavior = 'solid';
      key.action = 'RETYPE_LAST';
    } else if (col === 7) {
      key.label = 'CLIPBOARD STT';
      key.sublabel = 'Dictate to buffer';
      key.ledColor = 'blue';
      key.ledBehavior = 'solid';
      key.action = 'CLIP_STT';
    } else if (col === 8) {
      key.label = 'SENSITIVITY';
      key.sublabel = 'Gate threshold auto';
      key.ledColor = 'cyan';
      key.ledBehavior = 'solid';
      key.action = 'STT_SENSITIVITY';
    } else if (col === 9) {
      key.label = 'DEAFEN MIC';
      key.sublabel = 'Hardware block';
      key.ledColor = 'red';
      key.ledBehavior = 'flash';
      key.action = 'DEAFEN_STT';
    }
  }

  // Row 6: Research Actions
  else if (row === 6) {
    key.label = `RESEARCH ${col+1}`;
    key.sublabel = `Awaiting mode swap`;
    key.ledColor = 'off';
    key.action = 'NAV_NEMO';
  }

  // Rows 0-3 default to simple dims or standard actions to show they are secondary in this mode
  else if (row < 4) {
    // We reuse standard headers from Ops mode, but styled as dimmer colors so they recede
    applyOpsLayout(key, row, col, state);
    if (key.ledColor !== 'off') {
      key.ledColor = 'blue'; // Make them uniform helper keys
      key.ledBehavior = 'off';
    }
  }

  // Row 7: Navigation & Settings
  else if (row === 7) {
    applyNavRow(key, col, state);
  }
}

function applyNemoLayout(key: KeyConfig, row: number, col: number, state: TelemetryState) {
  // Nemo mode is high alerts and human-in-the-loop (Nemo Research).
  // The outer columns (0-1 and 8-9) are generally safety-locked or secondary.
  // The center 6x4 is active.
  
  const isCenter = row >= 2 && row <= 5 && col >= 2 && col <= 7;

  if (state.nemoStatus === 'awaiting_approval' || state.nemoStatus === 'simon_says') {
    // Flashing red warning columns on the edge to direct user attention to the center grid
    if (!isCenter) {
      key.label = 'SYS BLOCKED';
      key.sublabel = 'Action restricted';
      key.ledColor = 'red';
      key.ledBehavior = 'flash';
      key.action = 'NEMO_LOCKED';
      
      // Still show navigation row H (7) so they can clear or switch modes if needed
      if (row === 7) {
        applyNavRow(key, col, state);
      }
      return;
    }

    // Centered Interactive Decision Grid
    if (row === 2) {
      if (col === 2) {
        key.label = 'TASK FOCUS';
        key.sublabel = 'Analyze Nemo Goal';
        key.ledColor = 'cyan';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_FOCUS_GOAL';
      } else if (col === 3 || col === 4 || col === 5 || col === 6) {
        key.label = 'AGENT TELEM';
        key.sublabel = 'Subroutine trace';
        key.ledColor = 'amber';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_TRACE';
      } else if (col === 7) {
        key.label = 'SECURITY AUDIT';
        key.sublabel = 'Verify sudo hashes';
        key.ledColor = 'cyan';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_HASH_AUDIT';
      }
    }

    // Row 3 & 4: Simon Says PIN Keys & Confirmation Keypads
    else if (row === 3 || row === 4) {
      // Create numeric pad in the center for PIN Entry: Fx keys
      const pinGridMap: { [key: string]: { l: string; sl: string; code: string } } = {
        '3-3': { l: 'PIN: 1 (CMD)', sl: 'Select A3', code: 'PIN_1' },
        '3-4': { l: 'PIN: 2 (SYS)', sl: 'Select B5', code: 'PIN_2' },
        '3-5': { l: 'PIN: 3 (DEV)', sl: 'Select C4', code: 'PIN_3' },
        '3-6': { l: 'PIN: 4 (NET)', sl: 'Select D2', code: 'PIN_4' },
        '4-3': { l: 'PIN: 5 (AUX)', sl: 'Select E9', code: 'PIN_5' },
        '4-4': { l: 'PIN: 6 (SEC)', sl: 'Select F1', code: 'PIN_6' },
        '4-5': { l: 'PIN: 7 (AI)', sl: 'Select G6', code: 'PIN_7' },
        '4-6': { l: 'PIN: 8 (LOC)', sl: 'Select H8', code: 'PIN_8' },
      };

      const mapKey = `${row}-${col}`;
      if (pinGridMap[mapKey]) {
        const item = pinGridMap[mapKey];
        key.label = item.l;
        key.sublabel = item.sl;
        key.action = item.code;
        
        // Simon says sequence highlighting! If this key is the next one in sequence, or glowing!
        const keyId = getKeyId(row, col);
        const isTarget = state.simonSaysActiveIndex >= 0 && state.simonSaysSequence[state.simonSaysActiveIndex] === keyId;
        const isEntered = state.nemoPinProgress.includes(keyId);

        if (isTarget) {
          key.ledColor = 'green';
          key.ledBehavior = 'flash';
        } else if (isEntered) {
          key.ledColor = 'green';
          key.ledBehavior = 'solid';
        } else {
          key.ledColor = 'amber';
          key.ledBehavior = 'pulse';
        }
      } else {
        key.label = 'PIN LOCK';
        key.sublabel = 'Active challenge';
        key.ledColor = 'amber';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_PIN_INFO';
      }
    }

    // Row 5: Action Confirmation (Danger area)
    else if (row === 5) {
      if (col === 2 || col === 3) {
        key.label = 'APPROVE ACTION';
        key.sublabel = 'Sudo root execute';
        key.ledColor = 'green';
        key.ledBehavior = 'flash';
        key.action = 'APPROVE_NEMO';
      } else if (col === 4 || col === 5) {
        key.label = 'PIN RESET';
        key.sublabel = `Entered: ${state.nemoPinProgress || '(Empty)'}`;
        key.ledColor = 'amber';
        key.ledBehavior = 'solid';
        key.action = 'RESET_NEMO_PIN';
      } else if (col === 6 || col === 7) {
        key.label = 'REJECT & ABORT';
        key.sublabel = 'Purge container sandbox';
        key.ledColor = 'red';
        key.ledBehavior = 'flash';
        key.action = 'REJECT_NEMO';
      }
    }
  } else {
    // If Nemo has completed or is idle, provide default Agent analytics keys
    if (isCenter) {
      if (row === 2) {
        key.label = 'NEMO STATUS';
        key.sublabel = 'Online - Ready';
        key.ledColor = 'green';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_HEALTH';
      } else if (row === 3) {
        key.label = 'SCRAPE INDEX';
        key.sublabel = '2,401 sites crawled';
        key.ledColor = 'blue';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_SITES';
      } else if (row === 4) {
        key.label = 'KNOWLEDGE REPO';
        key.sublabel = '14.2 GB Vector DB';
        key.ledColor = 'blue';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_KNOWLEDGE';
      } else if (row === 5) {
        key.label = 'TEST AGENT';
        key.sublabel = 'Execute sandbox run';
        key.ledColor = 'purple';
        key.ledBehavior = 'pulse';
        key.action = 'TEST_NEMO_AGENT';
      } else {
        key.label = 'AGENT GRID';
        key.sublabel = 'Unassigned';
        key.ledColor = 'blue';
        key.ledBehavior = 'solid';
        key.action = 'NEMO_STANDBY';
      }
    } else {
      applyOpsLayout(key, row, col, state);
      if (key.ledColor !== 'off') {
        key.ledColor = 'purple';
        key.ledBehavior = 'off';
      }
    }
  }

  // Row 7: Navigation & Settings
  if (row === 7) {
    applyNavRow(key, col, state);
  }
}

function applyNavRow(key: KeyConfig, col: number, state: TelemetryState) {
  // Dynamic navigation and settings row (Row 7)
  if (col === 0) {
    key.label = 'NAV: OPS MODE';
    key.sublabel = 'System Containers';
    key.ledColor = 'blue';
    key.ledBehavior = state.nemoStatus === 'awaiting_approval' ? 'off' : 'solid';
    key.action = 'NAV_OPS';
  } else if (col === 1) {
    key.label = 'NAV: AI VOICE';
    key.sublabel = 'Models & Dictation';
    key.ledColor = 'purple';
    key.ledBehavior = state.nemoStatus === 'awaiting_approval' ? 'off' : 'solid';
    key.action = 'NAV_AI';
  } else if (col === 2) {
    key.label = 'NAV: NEMO RES';
    key.sublabel = 'Agent Approvals';
    key.ledColor = state.nemoStatus === 'awaiting_approval' ? 'red' : 'green';
    key.ledBehavior = state.nemoStatus === 'awaiting_approval' ? 'flash' : 'solid';
    key.action = 'NAV_NEMO';
  } else if (col === 3) {
    key.label = 'HUD DIM';
    key.sublabel = 'Cycle brightness';
    key.ledColor = 'amber';
    key.ledBehavior = 'solid';
    key.action = 'HUD_BRIGHTNESS';
  } else if (col === 4) {
    key.label = 'TOGGLE SOUNDS';
    key.sublabel = 'Auditory ticks: ON';
    key.ledColor = 'blue';
    key.ledBehavior = 'solid';
    key.action = 'HUD_SOUND';
  } else if (col === 5) {
    key.label = 'PING ALL';
    key.sublabel = 'Send network ICMP';
    key.ledColor = 'blue';
    key.ledBehavior = 'solid';
    key.action = 'ICMP_PING';
  } else if (col === 6) {
    key.label = 'MUTE ALL';
    key.sublabel = 'Silence signals';
    key.ledColor = 'amber';
    key.ledBehavior = 'solid';
    key.action = 'MUTE_HUD';
  } else if (col === 7) {
    key.label = 'LOCK SCREEN';
    key.sublabel = 'Secure terminal';
    key.ledColor = 'cyan';
    key.ledBehavior = 'solid';
    key.action = 'LOCK_DASHBOARD';
  } else if (col === 8) {
    key.label = 'DEV PANEL';
    key.sublabel = 'Toggle console logs';
    key.ledColor = 'cyan';
    key.ledBehavior = 'solid';
    key.action = 'TOGGLE_SYS_LOGS';
  } else if (col === 9) {
    key.label = 'PANIC SHUTDOWN';
    key.sublabel = 'Sudo poweroff -f';
    key.ledColor = 'red';
    key.ledBehavior = 'flash';
    key.action = 'EMERGENCY_SHUTOFF';
  }
}
