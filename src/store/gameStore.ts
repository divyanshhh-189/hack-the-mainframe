import { create } from "zustand";
import { getLevelConfig } from "@/game/levels/levelRegistry";

export type GamePhase =
  | "menu"
  | "playing"
  | "paused"
  | "hacking"
  | "mission_complete"
  | "game_over";

export type SentinelState = "PATROL" | "SUSPICIOUS" | "DETECTED" | "ATTACK";
export type GraphicsQuality = "low" | "medium" | "high" | "ultra";
export type CameraMode = "first_person" | "third_person";
export type TouchControlsMode = "auto" | "on" | "off";

export interface TerminalInfo {
  id: string;
  label: string;
  subtitle: string;
  position: [number, number, number];
  hacked: boolean;
  requiresTerminalId?: string;
}

export interface DataFragmentInfo {
  id: string;
  title: string;
  lore: string;
  position: [number, number, number];
  collected: boolean;
}

export interface OracleMessage {
  id: string;
  text: string;
  tone: "info" | "warning" | "success" | "danger";
}

interface GameState {
  phase: GamePhase;
  level: number;
  levelName: string;
  sessionRunId: number;

  // Player vitals & stats
  health: number;
  energy: number;
  traceLevel: number;
  inSafeZone: boolean;
  xp: number;
  credits: number;
  elapsedSeconds: number;

  // Interactions
  nearbyTerminalId: string | null;
  activeTerminalId: string | null;
  nearbyFragmentId: string | null;
  nearExitPortal: boolean;
  pulseCooldown: number;
  pulseActiveTimer: number;

  // World progression
  terminals: TerminalInfo[];
  fragments: DataFragmentInfo[];
  firewallDisabled: boolean;
  portalUnlocked: boolean;

  // Enemy state
  sentinelState: SentinelState;
  sentinelDistance: number;

  // ORACLE narrative feed
  oracleMessage: OracleMessage;

  // Camera & Graphics Settings
  cameraMode: CameraMode;
  touchControls: TouchControlsMode;
  mouseSensitivity: number;
  graphicsQuality: GraphicsQuality;
  showAtmosphericFog: boolean;
  showDynamicLights: boolean;
  showVistaBackdrop: boolean;
  soundEnabled: boolean;

  // Actions
  setPhase: (phase: GamePhase) => void;
  startNewGame: () => void;
  startLevel: (levelNumber: number, preserveScore?: boolean) => void;
  nextLevel: () => void;
  toggleCameraMode: () => void;
  setCameraMode: (mode: CameraMode) => void;
  setNearbyTerminal: (id: string | null) => void;
  setNearbyFragment: (id: string | null) => void;
  setNearExitPortal: (near: boolean) => void;
  openTerminal: (id: string) => void;
  triggerPrimaryInteract: () => "terminal" | "portal_enter" | "portal_locked" | "none";
  completeTerminalHack: (id: string) => void;
  collectFragment: (id: string) => void;
  setEnergy: (energy: number) => void;
  adjustTrace: (delta: number) => void;
  setInSafeZone: (safe: boolean) => void;
  damagePlayer: (amount: number) => void;
  setSentinelTelemetry: (state: SentinelState, distance: number) => void;
  triggerScannerPulse: () => void;
  tickTimers: (dt: number) => void;
  setOracleMessage: (text: string, tone?: OracleMessage["tone"]) => void;
  updateSettings: (
    partial: Partial<{
      cameraMode: CameraMode;
      touchControls: TouchControlsMode;
      mouseSensitivity: number;
      graphicsQuality: GraphicsQuality;
      showAtmosphericFog: boolean;
      showDynamicLights: boolean;
      showVistaBackdrop: boolean;
      soundEnabled: boolean;
    }>
  ) => void;
}

function buildLevelState(levelNumber: number) {
  const cfg = getLevelConfig(levelNumber);
  return {
    level: cfg.level,
    levelName: cfg.name,
    terminals: cfg.terminals.map((t) => ({ ...t, hacked: false })),
    fragments: cfg.fragments.map((f) => ({ ...f, collected: false })),
    oracleIntro: cfg.oracleIntro,
  };
}

const initialLevel1 = buildLevelState(1);

export const useGameStore = create<GameState>((set, get) => ({
  phase: "menu",
  level: initialLevel1.level,
  levelName: initialLevel1.levelName,
  sessionRunId: 1,

  health: 100,
  energy: 100,
  traceLevel: 0,
  inSafeZone: false,
  xp: 0,
  credits: 150,
  elapsedSeconds: 0,

  nearbyTerminalId: null,
  activeTerminalId: null,
  nearbyFragmentId: null,
  nearExitPortal: false,
  pulseCooldown: 0,
  pulseActiveTimer: 0,

  terminals: initialLevel1.terminals,
  fragments: initialLevel1.fragments,
  firewallDisabled: false,
  portalUnlocked: false,

  sentinelState: "PATROL",
  sentinelDistance: 99,

  oracleMessage: {
    id: "init",
    text: initialLevel1.oracleIntro,
    tone: "info",
  },

  cameraMode: "first_person",
  touchControls: "auto",
  mouseSensitivity: 1.0,
  graphicsQuality: "high",
  showAtmosphericFog: true,
  showDynamicLights: true,
  showVistaBackdrop: true,
  soundEnabled: true,

  setPhase: (phase) => set({ phase }),

  startNewGame: () => get().startLevel(1, false),

  startLevel: (levelNumber, preserveScore = false) => {
    const state = get();
    const lvl = buildLevelState(levelNumber);
    set({
      phase: "playing",
      level: lvl.level,
      levelName: lvl.levelName,
      sessionRunId: state.sessionRunId + 1,
      health: 100,
      energy: 100,
      traceLevel: 0,
      inSafeZone: false,
      xp: preserveScore ? state.xp : 0,
      credits: preserveScore ? state.credits : 150,
      elapsedSeconds: 0,
      nearbyTerminalId: null,
      activeTerminalId: null,
      nearbyFragmentId: null,
      nearExitPortal: false,
      pulseCooldown: 0,
      pulseActiveTimer: 0,
      terminals: lvl.terminals,
      fragments: lvl.fragments,
      firewallDisabled: false,
      portalUnlocked: false,
      sentinelState: "PATROL",
      sentinelDistance: 99,
      oracleMessage: {
        id: `start-${Date.now()}`,
        text: lvl.oracleIntro,
        tone: "info",
      },
    });
  },

  nextLevel: () => {
    const state = get();
    const next = state.level < 5 ? state.level + 1 : 1;
    state.startLevel(next, state.level < 5);
  },

  toggleCameraMode: () =>
    set((state) => ({
      cameraMode:
        state.cameraMode === "first_person" ? "third_person" : "first_person",
      oracleMessage: {
        id: `cam-${Date.now()}`,
        text:
          state.cameraMode === "first_person"
            ? "CAMERA // Switched to THIRD-PERSON tactical operative view."
            : "CAMERA // Switched to FIRST-PERSON neural visor view.",
        tone: "info",
      },
    })),

  setCameraMode: (cameraMode) => set({ cameraMode }),

  setNearbyTerminal: (id) => set({ nearbyTerminalId: id }),
  setNearbyFragment: (id) => set({ nearbyFragmentId: id }),
  setNearExitPortal: (near) => set({ nearExitPortal: near }),

  openTerminal: (id) => {
    const { terminals } = get();
    const target = terminals.find((t) => t.id === id);
    if (!target || target.hacked) return;

    if (target.requiresTerminalId) {
      const req = terminals.find((t) => t.id === target.requiresTerminalId);
      if (req && !req.hacked) {
        set({
          oracleMessage: {
            id: `locked-${Date.now()}`,
            text: `ORACLE // Access denied. Breach ${req.label} first to bypass upstream encryption.`,
            tone: "warning",
          },
        });
        return;
      }
    }

    set({ phase: "hacking", activeTerminalId: id });
  },

  triggerPrimaryInteract: () => {
    const state = get();
    if (state.phase !== "playing") return "none";
    if (state.nearbyTerminalId) {
      state.openTerminal(state.nearbyTerminalId);
      return "terminal";
    }
    if (state.nearExitPortal) {
      if (state.portalUnlocked) {
        state.setPhase("mission_complete");
        return "portal_enter";
      }
      state.setOracleMessage(
        "ORACLE // Extraction Portal locked. Breach all 3 security terminals first.",
        "warning"
      );
      return "portal_locked";
    }
    return "none";
  },

  completeTerminalHack: (id) => {
    const state = get();
    const updated = state.terminals.map((t) =>
      t.id === id ? { ...t, hacked: true } : t
    );

    const hackedCount = updated.filter((t) => t.hacked).length;
    // Barrier opens once Terminal 2 (index 1) is bypassed
    const firewallDisabled = updated.length >= 2 ? updated[1].hacked : true;
    const portalUnlocked = updated.every((t) => t.hacked);

    let msg = "ORACLE // Security node breached. Proceed to next terminal.";
    if (hackedCount === 1) {
      msg = `ORACLE // ${updated[0].label} bypassed! Node 02 (${updated[1]?.label}) is now unlocked.`;
    } else if (hackedCount === 2) {
      msg = `ORACLE // Security Barrier OFFLINE! Ascend to ${updated[2]?.label} on the upper core deck.`;
    } else if (portalUnlocked) {
      msg =
        "ORACLE // All security nodes breached! Extraction Portal is ACTIVE at the north deck.";
    }

    set({
      phase: "playing",
      activeTerminalId: null,
      terminals: updated,
      firewallDisabled,
      portalUnlocked,
      xp: state.xp + 250,
      credits: state.credits + 100,
      traceLevel: Math.min(100, state.traceLevel + 6),
      oracleMessage: {
        id: `hack-${Date.now()}`,
        text: msg,
        tone: "success",
      },
    });
  },

  collectFragment: (id) => {
    const state = get();
    const frag = state.fragments.find((f) => f.id === id);
    if (!frag || frag.collected) return;

    const updated = state.fragments.map((f) =>
      f.id === id ? { ...f, collected: true } : f
    );

    set({
      fragments: updated,
      xp: state.xp + 120,
      credits: state.credits + 50,
      oracleMessage: {
        id: `frag-${Date.now()}`,
        text: `${frag.title}: "${frag.lore}"`,
        tone: "info",
      },
    });
  },

  setEnergy: (energy) => set({ energy: Math.max(0, Math.min(100, energy)) }),

  adjustTrace: (delta) => {
    const state = get();
    if (state.phase !== "playing") return;
    const next = Math.max(0, Math.min(100, state.traceLevel + delta));
    if (next >= 100) {
      set({
        traceLevel: 100,
        phase: "game_over",
        oracleMessage: {
          id: `trace-max-${Date.now()}`,
          text: "SENTINEL // TRACE 100% — INTRUDER SIGNATURE LOCKED. CONNECTION TERMINATED.",
          tone: "danger",
        },
      });
    } else {
      set({ traceLevel: next });
    }
  },

  setInSafeZone: (safe) => set({ inSafeZone: safe }),

  damagePlayer: (amount) => {
    const state = get();
    if (state.phase !== "playing") return;
    const nextHealth = Math.max(0, state.health - amount);
    if (nextHealth <= 0) {
      set({
        health: 0,
        phase: "game_over",
        oracleMessage: {
          id: `hp-zero-${Date.now()}`,
          text: "SENTINEL // INTEGRITY CRITICAL. NEURAL LINK SEVERED.",
          tone: "danger",
        },
      });
    } else {
      set({ health: nextHealth });
    }
  },

  setSentinelTelemetry: (sentinelState, sentinelDistance) =>
    set({ sentinelState, sentinelDistance }),

  triggerScannerPulse: () => {
    const state = get();
    if (state.pulseCooldown > 0 || state.energy < 25) return;
    set({
      energy: state.energy - 25,
      pulseCooldown: 6,
      pulseActiveTimer: 3.5,
      oracleMessage: {
        id: `pulse-${Date.now()}`,
        text: "ORACLE // Recon Pulse emitted. Hostile patrol vectors and encrypted nodes highlighted.",
        tone: "info",
      },
    });
  },

  tickTimers: (dt) => {
    const state = get();
    if (state.phase !== "playing") return;
    set({
      elapsedSeconds: state.elapsedSeconds + dt,
      pulseCooldown: Math.max(0, state.pulseCooldown - dt),
      pulseActiveTimer: Math.max(0, state.pulseActiveTimer - dt),
    });
  },

  setOracleMessage: (text, tone = "info") =>
    set({
      oracleMessage: {
        id: `msg-${Date.now()}`,
        text,
        tone,
      },
    }),

  updateSettings: (partial) => set((state) => ({ ...state, ...partial })),
}));
