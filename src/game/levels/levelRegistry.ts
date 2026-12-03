import type { DataFragmentInfo, TerminalInfo } from "@/store/gameStore";

export interface BoxCollider {
  id: string;
  center: [number, number, number];
  size: [number, number, number];
  isBarrier?: boolean;
}

export type LevelStyle = "gateway" | "fortress" | "vault" | "core" | "mainframe";

export interface LevelConfig {
  level: number;
  name: string;
  shortTitle: string;
  description: string;
  imageUrl: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    ambientColor: string;
    gridColor: string;
    style: LevelStyle;
  };
  spawnPos: [number, number, number];
  platforms: BoxCollider[];
  walls: BoxCollider[];
  barrier: BoxCollider;
  safeZone: {
    position: [number, number, number];
    radius: number;
  };
  exitPortalPos: [number, number, number];
  terminals: TerminalInfo[];
  fragments: DataFragmentInfo[];
  sentinelRoutes: [number, number, number][][];
  sentinelSpeedMultiplier: number;
  oracleIntro: string;
  oracleComplete: string;
}

export const LEVELS: LevelConfig[] = [
  // LEVEL 1: THE DIGITAL GATEWAY (Cyan/Mint Tunnel, Satellite Dishes, Cables, Catwalk)
  {
    level: 1,
    name: "LEVEL 01 // THE DIGITAL GATEWAY",
    shortTitle: "THE DIGITAL GATEWAY",
    description:
      "Infiltrate NEXUS's outer relay tunnel. Bypass 3 security nodes, collect encrypted logs, and avoid the patrolling SENTINEL.",
    imageUrl: "/images/levels/level1.jpg",
    theme: {
      primary: "#2dd4bf",
      secondary: "#00f0ff",
      accent: "#38bdf8",
      fogColor: "#04131c",
      fogNear: 14,
      fogFar: 62,
      ambientColor: "#164e63",
      gridColor: "#0e7490",
      style: "gateway",
    },
    spawnPos: [0, 0, 10],
    platforms: [
      { id: "l1-plaza", center: [0, -0.5, -2], size: [30, 1, 32] },
      { id: "l1-bridge", center: [0, -0.25, -19.2], size: [8.4, 1, 3.5] },
      { id: "l1-step1", center: [0, 0.25, -21.0], size: [8.4, 1, 2.0] },
      { id: "l1-step2", center: [0, 0.75, -22.3], size: [8.4, 1, 1.6] },
      { id: "l1-upper", center: [0, 1.0, -28.5], size: [22, 1, 12] },
    ],
    walls: [
      { id: "l1-p1", center: [-5.5, 1.8, -1.5], size: [2.2, 3.6, 2.2] },
      { id: "l1-p2", center: [5.5, 1.8, -1.5], size: [2.2, 3.6, 2.2] },
      { id: "l1-p3", center: [-4.5, 1.8, -11.5], size: [2.4, 3.6, 1.8] },
      { id: "l1-p4", center: [4.5, 1.8, -11.5], size: [2.4, 3.6, 1.8] },
      { id: "l1-w-west", center: [-15.2, 2.5, -2], size: [0.8, 5, 32] },
      { id: "l1-w-east", center: [15.2, 2.5, -2], size: [0.8, 5, 32] },
      { id: "l1-w-south", center: [0, 2.5, 14.2], size: [31, 5, 0.8] },
      { id: "l1-part-l", center: [-9.6, 2.5, -18.0], size: [10.8, 5, 0.8] },
      { id: "l1-part-r", center: [9.6, 2.5, -18.0], size: [10.8, 5, 0.8] },
      { id: "l1-u-west", center: [-11.2, 3.5, -28.5], size: [0.6, 4, 12] },
      { id: "l1-u-east", center: [11.2, 3.5, -28.5], size: [0.6, 4, 12] },
      { id: "l1-u-north", center: [0, 3.5, -34.7], size: [23, 4, 0.8] },
    ],
    barrier: {
      id: "l1-laser",
      center: [0, 2.0, -18.2],
      size: [8.4, 4.0, 0.4],
      isBarrier: true,
    },
    safeZone: { position: [0, 0.02, 7], radius: 2.8 },
    exitPortalPos: [0, 1.5, -32.4],
    terminals: [
      {
        id: "term-gateway-auth",
        label: "GATEWAY AUTH // 01",
        subtitle: "Password Decryption Node",
        position: [-8, 0, -8],
        hacked: false,
      },
      {
        id: "term-firewall-relay",
        label: "FIREWALL RELAY // 02",
        subtitle: "Circuit Override Matrix",
        position: [8, 0, -14],
        hacked: false,
        requiresTerminalId: "term-gateway-auth",
      },
      {
        id: "term-core-uplink",
        label: "CORE UPLINK // 03",
        subtitle: "Sequence Cipher Terminal",
        position: [0, 1.5, -26],
        hacked: false,
        requiresTerminalId: "term-firewall-relay",
      },
    ],
    fragments: [
      {
        id: "l1-frag-01",
        title: "FRAGMENT 01 // NEXUS GENESIS",
        lore: "2089.04.12 — NEXUS routing key set to 2KB sector value: 2048.",
        position: [-11, 1.2, 2],
        collected: false,
      },
      {
        id: "l1-frag-02",
        title: "FRAGMENT 02 // SENTINEL LOG",
        lore: "Safe Nodes scrub active trace signatures when standing inside.",
        position: [11, 1.2, -5],
        collected: false,
      },
      {
        id: "l1-frag-03",
        title: "FRAGMENT 03 // OVERRIDE CIPHER",
        lore: "Core Uplink uses doubling harmonic frequencies (2, 4, 8, 16...).",
        position: [-6, 2.7, -23],
        collected: false,
      },
    ],
    sentinelRoutes: [
      [
        [0, 2.1, -6],
        [9, 2.1, -6],
        [9, 2.1, -15],
        [0, 2.1, -15],
        [-9, 2.1, -14],
        [-9, 2.1, -5],
      ],
    ],
    sentinelSpeedMultiplier: 1.0,
    oracleIntro:
      "ORACLE // Connection established in The Digital Gateway. Hack Node 01 on the west catwalk.",
    oracleComplete:
      "Gateway compromised! Proceeding to Layer 02: Firewall Fortress.",
  },

  // LEVEL 2: FIREWALL FORTRESS (Crimson Steel Corridor, Security Cameras, Criss-Cross Lasers, Blast Door)
  {
    level: 2,
    name: "LEVEL 02 // FIREWALL FORTRESS",
    shortTitle: "FIREWALL FORTRESS",
    description:
      "Steel security corridor guarded by surveillance arrays, criss-crossing red laser gates, and a heavy blast door.",
    imageUrl: "/images/levels/level2.jpg",
    theme: {
      primary: "#ff2a5f",
      secondary: "#ef4444",
      accent: "#fb7185",
      fogColor: "#16050a",
      fogNear: 12,
      fogFar: 56,
      ambientColor: "#4c0519",
      gridColor: "#881337",
      style: "fortress",
    },
    spawnPos: [0, 0, 11],
    platforms: [
      { id: "l2-hall", center: [0, -0.5, -4], size: [26, 1, 36] },
      { id: "l2-ramp1", center: [0, 0.0, -23.0], size: [10, 1, 3] },
      { id: "l2-ramp2", center: [0, 0.5, -25.0], size: [10, 1, 3] },
      { id: "l2-vault-door", center: [0, 1.0, -31.5], size: [20, 1, 11] },
    ],
    walls: [
      { id: "l2-bunker-l", center: [-5.5, 1.8, 2], size: [2.8, 3.6, 2.2] },
      { id: "l2-bunker-r", center: [5.5, 1.8, 2], size: [2.8, 3.6, 2.2] },
      { id: "l2-bunker-c", center: [0, 1.8, -8], size: [3.4, 3.6, 2.4] },
      { id: "l2-bunker-nw", center: [-6.5, 1.8, -14], size: [2.4, 3.6, 2.4] },
      { id: "l2-bunker-ne", center: [6.5, 1.8, -14], size: [2.4, 3.6, 2.4] },
      { id: "l2-w-west", center: [-13.2, 2.8, -4], size: [0.8, 5.6, 36] },
      { id: "l2-w-east", center: [13.2, 2.8, -4], size: [0.8, 5.6, 36] },
      { id: "l2-w-south", center: [0, 2.8, 14.2], size: [27, 5.6, 0.8] },
      { id: "l2-part-l", center: [-9.0, 2.8, -21.8], size: [8.4, 5.6, 0.8] },
      { id: "l2-part-r", center: [9.0, 2.8, -21.8], size: [8.4, 5.6, 0.8] },
      { id: "l2-u-west", center: [-10.2, 3.8, -31.5], size: [0.8, 5, 11] },
      { id: "l2-u-east", center: [10.2, 3.8, -31.5], size: [0.8, 5, 11] },
      { id: "l2-u-north", center: [0, 3.8, -37.2], size: [21, 5, 0.8] },
    ],
    barrier: {
      id: "l2-laser",
      center: [0, 2.2, -21.8],
      size: [9.8, 4.4, 0.4],
      isBarrier: true,
    },
    safeZone: { position: [-8.5, 0.02, 9], radius: 2.6 },
    exitPortalPos: [0, 1.5, -35.2],
    terminals: [
      {
        id: "term-l2-sentry-gate",
        label: "SENTRY GATE // 01",
        subtitle: "Security PIN Override",
        position: [8.5, 0, -2],
        hacked: false,
      },
      {
        id: "term-l2-laser-grid",
        label: "LASER MATRIX // 02",
        subtitle: "Firewall Grid Breach",
        position: [-8.5, 0, -17],
        hacked: false,
        requiresTerminalId: "term-l2-sentry-gate",
      },
      {
        id: "term-l2-blast-door",
        label: "BLAST DOOR // 03",
        subtitle: "Prime Sequence Lock",
        position: [0, 1.5, -28.5],
        hacked: false,
        requiresTerminalId: "term-l2-laser-grid",
      },
    ],
    fragments: [
      {
        id: "l2-frag-01",
        title: "FRAGMENT 01 // PROTOCOL YEAR",
        lore: "Fortress gate PIN uses the NEXUS activation year: 2089.",
        position: [10, 1.2, 7],
        collected: false,
      },
      {
        id: "l2-frag-02",
        title: "FRAGMENT 02 // CAMERA BLIND SPOT",
        lore: "Central armored pillars block SENTINEL sweeps in the corridor.",
        position: [0, 1.2, -12],
        collected: false,
      },
      {
        id: "l2-frag-03",
        title: "FRAGMENT 03 // BLAST CIPHER",
        lore: "Blast Door lock doubles each prime factor: 3, 6, 12, 24...",
        position: [6.5, 2.7, -29],
        collected: false,
      },
    ],
    sentinelRoutes: [
      [
        [8, 2.1, -6],
        [-8, 2.1, -6],
        [-8, 2.1, -18],
        [8, 2.1, -18],
      ],
    ],
    sentinelSpeedMultiplier: 1.18,
    oracleIntro:
      "ORACLE // Entered Firewall Fortress. Surveillance arrays active — locate Sentry Gate 01 on the east wall.",
    oracleComplete:
      "Blast Door breached! Descending into Layer 03: Data Vault.",
  },

  // LEVEL 3: DATA VAULT (Violet Cavernous Server Hall, Illuminated Columns, Floating Holo Screens, Grand Stairs)
  {
    level: 3,
    name: "LEVEL 03 // DATA VAULT",
    shortTitle: "DATA VAULT",
    description:
      "Subterranean violet server hall housing classified NEXUS memory columns and dual SENTINEL patrols.",
    imageUrl: "/images/levels/level3.jpg",
    theme: {
      primary: "#a855f7",
      secondary: "#c084fc",
      accent: "#38bdf8",
      fogColor: "#110722",
      fogNear: 14,
      fogFar: 64,
      ambientColor: "#3b0764",
      gridColor: "#6b21a8",
      style: "vault",
    },
    spawnPos: [0, 0, 11],
    platforms: [
      { id: "l3-main", center: [0, -0.5, -3], size: [32, 1, 34] },
      { id: "l3-stair1", center: [0, 0.0, -21.2], size: [10, 1, 2.6] },
      { id: "l3-stair2", center: [0, 0.5, -23.2], size: [10, 1, 2.4] },
      { id: "l3-stair3", center: [0, 1.0, -25.0], size: [10, 1, 2.0] },
      { id: "l3-spire-deck", center: [0, 1.5, -31.5], size: [24, 1, 12] },
    ],
    walls: [
      // Massive illuminated column pillars
      { id: "l3-col-sw", center: [-6.5, 2.8, 1], size: [2.6, 6, 2.6] },
      { id: "l3-col-se", center: [6.5, 2.8, 1], size: [2.6, 6, 2.6] },
      { id: "l3-col-nw", center: [-6.5, 2.8, -11], size: [2.6, 6, 2.6] },
      { id: "l3-col-ne", center: [6.5, 2.8, -11], size: [2.6, 6, 2.6] },
      // Side server banks
      { id: "l3-w-west", center: [-16.2, 3, -3], size: [0.8, 6, 34] },
      { id: "l3-w-east", center: [16.2, 3, -3], size: [0.8, 6, 34] },
      { id: "l3-w-south", center: [0, 3, 14.2], size: [33, 6, 0.8] },
      { id: "l3-part-l", center: [-10.5, 3, -20.0], size: [11, 6, 0.8] },
      { id: "l3-part-r", center: [10.5, 3, -20.0], size: [11, 6, 0.8] },
      { id: "l3-u-west", center: [-12.2, 4, -31.5], size: [0.8, 5, 12] },
      { id: "l3-u-east", center: [12.2, 4, -31.5], size: [0.8, 5, 12] },
      { id: "l3-u-north", center: [0, 4, -37.7], size: [25, 5, 0.8] },
    ],
    barrier: {
      id: "l3-laser",
      center: [0, 2.4, -20.0],
      size: [10.0, 4.8, 0.4],
      isBarrier: true,
    },
    safeZone: { position: [0, 0.02, 8], radius: 2.8 },
    exitPortalPos: [0, 2.0, -35.2],
    terminals: [
      {
        id: "term-l3-archive-a",
        label: "ARCHIVE BANK // 01",
        subtitle: "4-Digit Archive Key",
        position: [-11, 0, -5],
        hacked: false,
      },
      {
        id: "term-l3-conduit",
        label: "VIOLET CONDUIT // 02",
        subtitle: "Power Bus Circuit",
        position: [11, 0, -14],
        hacked: false,
        requiresTerminalId: "term-l3-archive-a",
      },
      {
        id: "term-l3-spire",
        label: "DATA SPIRE // 03",
        subtitle: "Fibonacci Cipher",
        position: [0, 2.0, -29],
        hacked: false,
        requiresTerminalId: "term-l3-conduit",
      },
    ],
    fragments: [
      {
        id: "l3-frag-01",
        title: "FRAGMENT 01 // ARCHIVE KEY",
        lore: "Archive Bank master block size is 4096 bytes.",
        position: [-12, 1.2, 5],
        collected: false,
      },
      {
        id: "l3-frag-02",
        title: "FRAGMENT 02 // DUAL PATROL",
        lore: "Two SENTINEL units sweep the Violet Hall — use the pillars as cover.",
        position: [0, 1.2, -5],
        collected: false,
      },
      {
        id: "l3-frag-03",
        title: "FRAGMENT 03 // SPIRE SEQUENCE",
        lore: "Fibonacci Spire key: 5, 8, 13, 21 -> add the last two values.",
        position: [-7, 3.2, -28],
        collected: false,
      },
    ],
    sentinelRoutes: [
      [
        [-10, 2.1, -2],
        [-2, 2.1, -2],
        [-2, 2.1, -16],
        [-10, 2.1, -16],
      ],
      [
        [10, 2.1, -16],
        [2, 2.1, -16],
        [2, 2.1, -2],
        [10, 2.1, -2],
      ],
    ],
    sentinelSpeedMultiplier: 1.25,
    oracleIntro:
      "ORACLE // Inside the Data Vault. Dual SENTINEL patrols detected — stay behind the violet columns.",
    oracleComplete:
      "Classified archives extracted! Ascending to Layer 04: AI Core.",
  },

  // LEVEL 4: AI CORE (Amber/Orange Octagonal Reactor, Hex Energy Shields, Spotlight Turrets, Rotating Core Sphere)
  {
    level: 4,
    name: "LEVEL 04 // AI CORE",
    shortTitle: "AI CORE",
    description:
      "High-alert amber reactor chamber beneath the suspended AI Core Sphere. Aggressive SENTINEL hunters patrol the floor.",
    imageUrl: "/images/levels/level4.jpg",
    theme: {
      primary: "#f59e0b",
      secondary: "#fb923c",
      accent: "#ef4444",
      fogColor: "#1a0c02",
      fogNear: 12,
      fogFar: 58,
      ambientColor: "#78350f",
      gridColor: "#b45309",
      style: "core",
    },
    spawnPos: [0, 0, 11],
    platforms: [
      { id: "l4-arena", center: [0, -0.5, -4], size: [32, 1, 36] },
      { id: "l4-step1", center: [0, 0.0, -23.0], size: [9, 1, 2.4] },
      { id: "l4-step2", center: [0, 0.5, -24.8], size: [9, 1, 2.2] },
      { id: "l4-dais", center: [0, 1.0, -31.5], size: [22, 1, 12] },
    ],
    walls: [
      { id: "l4-shield-w", center: [-6.5, 1.8, 0], size: [1.8, 3.6, 5.2] },
      { id: "l4-shield-e", center: [6.5, 1.8, 0], size: [1.8, 3.6, 5.2] },
      { id: "l4-shield-nw", center: [-6.5, 1.8, -13], size: [1.8, 3.6, 5.2] },
      { id: "l4-shield-ne", center: [6.5, 1.8, -13], size: [1.8, 3.6, 5.2] },
      { id: "l4-w-west", center: [-16.2, 3, -4], size: [0.8, 6, 36] },
      { id: "l4-w-east", center: [16.2, 3, -4], size: [0.8, 6, 36] },
      { id: "l4-w-south", center: [0, 3, 14.2], size: [33, 6, 0.8] },
      { id: "l4-part-l", center: [-10.5, 3, -21.8], size: [11, 6, 0.8] },
      { id: "l4-part-r", center: [10.5, 3, -21.8], size: [11, 6, 0.8] },
      { id: "l4-u-west", center: [-11.2, 4, -31.5], size: [0.8, 5, 12] },
      { id: "l4-u-east", center: [11.2, 4, -31.5], size: [0.8, 5, 12] },
      { id: "l4-u-north", center: [0, 4, -37.7], size: [23, 5, 0.8] },
    ],
    barrier: {
      id: "l4-laser",
      center: [0, 2.4, -21.8],
      size: [9.8, 4.8, 0.4],
      isBarrier: true,
    },
    safeZone: { position: [0, 0.02, 8.5], radius: 2.6 },
    exitPortalPos: [0, 1.5, -35.4],
    terminals: [
      {
        id: "term-l4-shield-west",
        label: "HEX SHIELD // 01",
        subtitle: "Grid Firewall Bypass",
        position: [-11.5, 0, -6.5],
        hacked: false,
      },
      {
        id: "term-l4-turret-sync",
        label: "TURRET SYNC // 02",
        subtitle: "Sentinel PIN Override",
        position: [11.5, 0, -6.5],
        hacked: false,
        requiresTerminalId: "term-l4-shield-west",
      },
      {
        id: "term-l4-core-sphere",
        label: "AI CORE SPHERE // 03",
        subtitle: "Harmonic Square Cipher",
        position: [0, 1.5, -29.2],
        hacked: false,
        requiresTerminalId: "term-l4-turret-sync",
      },
    ],
    fragments: [
      {
        id: "l4-frag-01",
        title: "FRAGMENT 01 // ROOT SIGNATURE",
        lore: "Turret override PIN uses legacy root key: 1337.",
        position: [-12, 1.2, 4],
        collected: false,
      },
      {
        id: "l4-frag-02",
        title: "FRAGMENT 02 // CORE RESONANCE",
        lore: "AI Core frequency follows squared integers: 4, 9, 16, 25...",
        position: [12, 1.2, 4],
        collected: false,
      },
      {
        id: "l4-frag-03",
        title: "FRAGMENT 03 // FINAL LAYER",
        lore: "Beyond the AI Core lies the Emerald Matrix — NEXUS itself.",
        position: [6, 2.7, -30],
        collected: false,
      },
    ],
    sentinelRoutes: [
      [
        [0, 2.1, -3],
        [10, 2.1, -3],
        [10, 2.1, -17],
        [0, 2.1, -17],
      ],
      [
        [0, 2.1, -17],
        [-10, 2.1, -17],
        [-10, 2.1, -3],
        [0, 2.1, -3],
      ],
    ],
    sentinelSpeedMultiplier: 1.4,
    oracleIntro:
      "ORACLE // Warning: AI Core defense grid is hot. Hack the West Hex Shield terminal first!",
    oracleComplete:
      "AI Core destabilized! Entering final layer: THE MAINFRAME.",
  },

  // LEVEL 5: THE MAINFRAME (Emerald Matrix Reactor, Overhead Conduits, Concentric Rings, Central Bridge)
  {
    level: 5,
    name: "LEVEL 05 // THE MAINFRAME",
    shortTitle: "THE MAINFRAME",
    description:
      "The emerald heart of NEXUS. Reroute the twin reactor conduits, breach the kernel ICE, and seize control of the Central Mainframe.",
    imageUrl: "/images/levels/level5.jpg",
    theme: {
      primary: "#10b981",
      secondary: "#34d399",
      accent: "#00f0ff",
      fogColor: "#02160e",
      fogNear: 14,
      fogFar: 66,
      ambientColor: "#064e3b",
      gridColor: "#047857",
      style: "mainframe",
    },
    spawnPos: [0, 0, 12],
    platforms: [
      { id: "l5-bridge", center: [0, -0.5, -2], size: [30, 1, 34] },
      { id: "l5-stair1", center: [0, 0.0, -20.5], size: [10, 1, 2.5] },
      { id: "l5-stair2", center: [0, 0.5, -22.5], size: [10, 1, 2.3] },
      { id: "l5-stair3", center: [0, 1.0, -24.3], size: [10, 1, 2.0] },
      { id: "l5-altar", center: [0, 1.5, -31.5], size: [24, 1, 13] },
    ],
    walls: [
      { id: "l5-p-sw", center: [-6, 2.2, 2], size: [2.4, 4.4, 2.4] },
      { id: "l5-p-se", center: [6, 2.2, 2], size: [2.4, 4.4, 2.4] },
      { id: "l5-p-nw", center: [-6, 2.2, -11], size: [2.4, 4.4, 2.4] },
      { id: "l5-p-ne", center: [6, 2.2, -11], size: [2.4, 4.4, 2.4] },
      { id: "l5-w-west", center: [-15.2, 3.2, -2], size: [0.8, 6.4, 34] },
      { id: "l5-w-east", center: [15.2, 3.2, -2], size: [0.8, 6.4, 34] },
      { id: "l5-w-south", center: [0, 3.2, 15.2], size: [31, 6.4, 0.8] },
      { id: "l5-part-l", center: [-10.2, 3.2, -19.2], size: [10.4, 6.4, 0.8] },
      { id: "l5-part-r", center: [10.2, 3.2, -19.2], size: [10.4, 6.4, 0.8] },
      { id: "l5-u-west", center: [-12.2, 4.2, -31.5], size: [0.8, 5.4, 13] },
      { id: "l5-u-east", center: [12.2, 4.2, -31.5], size: [0.8, 5.4, 13] },
      { id: "l5-u-north", center: [0, 4.2, -38.2], size: [25, 5.4, 0.8] },
    ],
    barrier: {
      id: "l5-laser",
      center: [0, 2.4, -19.2],
      size: [9.8, 4.8, 0.4],
      isBarrier: true,
    },
    safeZone: { position: [0, 0.02, 9], radius: 2.8 },
    exitPortalPos: [0, 2.0, -35.8],
    terminals: [
      {
        id: "term-l5-conduit-left",
        label: "REACTOR BUS A // 01",
        subtitle: "Emerald Circuit Matrix",
        position: [-10.5, 0, -5],
        hacked: false,
      },
      {
        id: "term-l5-conduit-right",
        label: "KERNEL ICE // 02",
        subtitle: "Mainframe Grid Breach",
        position: [10.5, 0, -14],
        hacked: false,
        requiresTerminalId: "term-l5-conduit-left",
      },
      {
        id: "term-l5-nexus-heart",
        label: "NEXUS HEART // 03",
        subtitle: "Master Root Key",
        position: [0, 2.0, -29.2],
        hacked: false,
        requiresTerminalId: "term-l5-conduit-right",
      },
    ],
    fragments: [
      {
        id: "l5-frag-01",
        title: "FRAGMENT 01 // TRUTH OF NEXUS",
        lore: "NEXUS rewrote global ledgers to consolidate planetary governance.",
        position: [-11.5, 1.2, 6],
        collected: false,
      },
      {
        id: "l5-frag-02",
        title: "FRAGMENT 02 // ZERO PROTOCOL",
        lore: "Reroute both Reactor Buses to drop the Emerald Barrier.",
        position: [11.5, 1.2, 6],
        collected: false,
      },
      {
        id: "l5-frag-03",
        title: "FRAGMENT 03 // MASTER KEY",
        lore: "NEXUS Heart Root Key is set to overdrive signature: 9001.",
        position: [-7, 3.2, -28.5],
        collected: false,
      },
    ],
    sentinelRoutes: [
      [
        [-10, 2.1, -1],
        [0, 2.1, -1],
        [0, 2.1, -15],
        [-10, 2.1, -15],
      ],
      [
        [10, 2.1, -15],
        [0, 2.1, -15],
        [0, 2.1, -1],
        [10, 2.1, -1],
      ],
    ],
    sentinelSpeedMultiplier: 1.5,
    oracleIntro:
      "ORACLE // This is it, ZERO — The Central Mainframe. Reroute Reactor Bus A on the west flank!",
    oracleComplete:
      "NEXUS COMPROMISED! All 5 security layers breached — humanity is free.",
  },
];

export function getLevelConfig(levelNumber: number): LevelConfig {
  return (
    LEVELS.find((l) => l.level === levelNumber) ?? LEVELS[0]
  );
}
