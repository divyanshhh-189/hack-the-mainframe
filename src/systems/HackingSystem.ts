export type PuzzleType = "password" | "circuit" | "sequence" | "firewall_grid";

export interface PasswordPuzzle {
  type: "password";
  title: string;
  prompt: string;
  hint: string;
  answer: string;
}

export interface SequencePuzzle {
  type: "sequence";
  title: string;
  prompt: string;
  sequence: number[];
  answer: number;
  choices: number[];
  hint: string;
}

export interface CircuitTile {
  row: number;
  col: number;
  // Connections in [top, right, bottom, left] order at rotation 0
  baseConnections: [boolean, boolean, boolean, boolean];
  rotation: number; // 0, 1, 2, 3 (90 deg clockwise steps)
  fixed?: boolean;
  kind: "source" | "sink" | "straight" | "corner" | "tee";
}

export interface CircuitPuzzle {
  type: "circuit";
  title: string;
  prompt: string;
  rows: number;
  cols: number;
  tiles: CircuitTile[];
}

export interface FirewallGridPuzzle {
  type: "firewall_grid";
  title: string;
  prompt: string;
  size: number;
  blocked: Array<[number, number]>; // [row, col]
  start: [number, number];
  goal: [number, number];
}

export type HackingPuzzle =
  | PasswordPuzzle
  | SequencePuzzle
  | CircuitPuzzle
  | FirewallGridPuzzle;

/** Rotate [top, right, bottom, left] clockwise `steps` times. */
export function getRotatedConnections(
  base: [boolean, boolean, boolean, boolean],
  steps: number
): [boolean, boolean, boolean, boolean] {
  const s = ((steps % 4) + 4) % 4;
  const res: [boolean, boolean, boolean, boolean] = [...base];
  for (let i = 0; i < 4; i++) {
    res[(i + s) % 4] = base[i];
  }
  return res;
}

/**
 * BFS from source tile (0,0) to sink tile (rows-1, cols-1) checking matching adjacent ports.
 */
export function evaluateCircuit(
  rows: number,
  cols: number,
  tiles: CircuitTile[]
): { solved: boolean; energized: Set<string> } {
  const map = new Map<string, CircuitTile>();
  for (const t of tiles) {
    map.set(`${t.row},${t.col}`, t);
  }

  const energized = new Set<string>();
  const queue: CircuitTile[] = [];
  const start = map.get("0,0");
  if (start) {
    energized.add("0,0");
    queue.push(start);
  }

  const dirs: Array<{
    dr: number;
    dc: number;
    myPort: number;
    otherPort: number;
  }> = [
    { dr: -1, dc: 0, myPort: 0, otherPort: 2 },
    { dr: 0, dc: 1, myPort: 1, otherPort: 3 },
    { dr: 1, dc: 0, myPort: 2, otherPort: 0 },
    { dr: 0, dc: -1, myPort: 3, otherPort: 1 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curConn = getRotatedConnections(cur.baseConnections, cur.rotation);

    for (const d of dirs) {
      if (!curConn[d.myPort]) continue;
      const nr = cur.row + d.dr;
      const nc = cur.col + d.dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

      const key = `${nr},${nc}`;
      if (energized.has(key)) continue;

      const neighbor = map.get(key);
      if (!neighbor) continue;

      const nConn = getRotatedConnections(
        neighbor.baseConnections,
        neighbor.rotation
      );
      if (nConn[d.otherPort]) {
        energized.add(key);
        queue.push(neighbor);
      }
    }
  }

  const sinkKey = `${rows - 1},${cols - 1}`;
  return { solved: energized.has(sinkKey), energized };
}

function makeStandardCircuit(title: string, prompt: string): CircuitPuzzle {
  return {
    type: "circuit",
    title,
    prompt,
    rows: 3,
    cols: 3,
    tiles: [
      {
        row: 0,
        col: 0,
        kind: "source",
        baseConnections: [false, true, true, false],
        rotation: 0,
        fixed: true,
      },
      {
        row: 0,
        col: 1,
        kind: "straight",
        baseConnections: [false, true, false, true],
        rotation: 1,
      },
      {
        row: 0,
        col: 2,
        kind: "corner",
        baseConnections: [false, false, true, true],
        rotation: 2,
      },
      {
        row: 1,
        col: 0,
        kind: "corner",
        baseConnections: [true, true, false, false],
        rotation: 2,
      },
      {
        row: 1,
        col: 1,
        kind: "tee",
        baseConnections: [true, true, true, false],
        rotation: 3,
      },
      {
        row: 1,
        col: 2,
        kind: "straight",
        baseConnections: [true, false, true, false],
        rotation: 1,
      },
      {
        row: 2,
        col: 0,
        kind: "straight",
        baseConnections: [false, true, false, true],
        rotation: 1,
      },
      {
        row: 2,
        col: 1,
        kind: "corner",
        baseConnections: [true, true, false, false],
        rotation: 3,
      },
      {
        row: 2,
        col: 2,
        kind: "sink",
        baseConnections: [true, false, false, true],
        rotation: 0,
        fixed: true,
      },
    ],
  };
}

export function createPuzzleForTerminal(terminalId: string): HackingPuzzle {
  switch (terminalId) {
    // LEVEL 1: THE DIGITAL GATEWAY
    case "term-gateway-auth":
      return {
        type: "password",
        title: "GATEWAY AUTHENTICATION // NODE-01",
        prompt:
          "Click the mouse keypad to enter the 4-digit NEXUS sub-key and unlock the Gateway Relay.",
        hint: "Clue: Powers of two — standard 2KB memory sector size (see Fragment #1).",
        answer: "2048",
      };
    case "term-firewall-relay":
      return makeStandardCircuit(
        "FIREWALL RELAY // CIRCUIT ROUTER",
        "Click circuit tiles to rotate conduits and route power from SRC (top-left) to EXIT (bottom-right)."
      );
    case "term-core-uplink":
      return {
        type: "sequence",
        title: "CORE UPLINK // CIPHER DECODER",
        prompt:
          "Click the matching harmonic frequency (or use the mouse keypad) to breach the Extraction Portal.",
        sequence: [2, 4, 8, 16],
        answer: 32,
        choices: [24, 30, 32, 64],
        hint: "Each packet doubles the previous signal frequency.",
      };

    // LEVEL 2: FIREWALL FORTRESS
    case "term-l2-sentry-gate":
      return {
        type: "password",
        title: "FORTRESS GATE // ACCESS KEY",
        prompt:
          "Enter the 4-digit security override PIN using the mouse keypad.",
        hint: "Clue: Current infiltration year — check Fragment #1 in the east alcove.",
        answer: "2089",
      };
    case "term-l2-laser-grid":
      return {
        type: "firewall_grid",
        title: "LASER MATRIX // PACKET ROUTER",
        prompt:
          "Click adjacent grid cells with your mouse to route from START (0,0) to CORE (4,4) without hitting red firewall nodes.",
        size: 5,
        start: [0, 0],
        goal: [4, 4],
        blocked: [
          [0, 2],
          [1, 1],
          [1, 2],
          [2, 3],
          [3, 1],
          [3, 3],
          [4, 2],
        ],
      };
    case "term-l2-blast-door":
      return {
        type: "sequence",
        title: "BLAST DOOR // PRIME LOCK",
        prompt: "Select the next value in the Fortress cryptographic sequence.",
        sequence: [3, 6, 12, 24],
        answer: 48,
        choices: [36, 42, 48, 54],
        hint: "Multiplier of x2 per security gate.",
      };

    // LEVEL 3: DATA VAULT
    case "term-l3-archive-a":
      return {
        type: "password",
        title: "VAULT ARCHIVE // KEY-ALPHA",
        prompt: "Use the mouse keypad to unlock the classified storage bank.",
        hint: "Clue: Hex-decimal mirror key 4096 (twice 2048).",
        answer: "4096",
      };
    case "term-l3-conduit":
      return makeStandardCircuit(
        "VAULT CONDUIT // VIOLET BUS",
        "Click circuit nodes to restore power to the Central Spire elevator lock."
      );
    case "term-l3-spire":
      return {
        type: "sequence",
        title: "DATA SPIRE // FIBONACCI CIPHER",
        prompt: "Click the next integer in the Vault's Fibonacci key stream.",
        sequence: [5, 8, 13, 21],
        answer: 34,
        choices: [29, 34, 38, 42],
        hint: "Sum the previous two packet values (13 + 21).",
      };

    // LEVEL 4: AI CORE
    case "term-l4-shield-west":
      return {
        type: "firewall_grid",
        title: "HEX SHIELD // CORE BYPASS",
        prompt:
          "Click adjacent safe cells to breach the amber hexagonal defense grid.",
        size: 5,
        start: [0, 0],
        goal: [4, 4],
        blocked: [
          [0, 1],
          [1, 3],
          [2, 1],
          [2, 2],
          [3, 0],
          [3, 3],
          [4, 1],
        ],
      };
    case "term-l4-turret-sync":
      return {
        type: "password",
        title: "TURRET ARRAY // OVERRIDE",
        prompt: "Click the 4-digit SENTINEL deactivation pin.",
        hint: "Clue: Mirror code 1337 — classic root override signature.",
        answer: "1337",
      };
    case "term-l4-core-sphere":
      return {
        type: "sequence",
        title: "AI CORE SPHERE // NEURAL SYNC",
        prompt: "Identify the next squared harmonic to destabilize the AI Core.",
        sequence: [4, 9, 16, 25],
        answer: 36,
        choices: [30, 35, 36, 49],
        hint: "Squares of consecutive integers: 2², 3², 4², 5², ...",
      };

    // LEVEL 5: THE MAINFRAME
    case "term-l5-conduit-left":
      return makeStandardCircuit(
        "MAINFRAME REACTOR // BUS ALPHA",
        "Click nodes to reroute emerald reactor power away from NEXUS defenses."
      );
    case "term-l5-conduit-right":
      return {
        type: "firewall_grid",
        title: "NEXUS KERNEL // ICE BREACH",
        prompt:
          "Click adjacent cells to thread the kernel ICE and reach the Mainframe Core.",
        size: 5,
        start: [0, 0],
        goal: [4, 4],
        blocked: [
          [0, 3],
          [1, 1],
          [1, 3],
          [2, 0],
          [2, 2],
          [3, 2],
          [3, 4],
        ],
      };
    case "term-l5-nexus-heart":
    default:
      return {
        type: "password",
        title: "CENTRAL MAINFRAME // ROOT KEY",
        prompt:
          "Enter the final 4-digit Master Protocol Code to take control of NEXUS.",
        hint: "Clue: 9001 — Overdrive root key hidden in Fragment #3.",
        answer: "9001",
      };
  }
}
