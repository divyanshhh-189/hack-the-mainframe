"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Terminal as TerminalIcon,
  X,
  Zap,
  Lock,
  Unlock,
  MousePointerClick,
  Keyboard,
  RotateCcw,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import {
  CircuitPuzzle,
  createPuzzleForTerminal,
  evaluateCircuit,
  getRotatedConnections,
  HackingPuzzle,
} from "@/systems/HackingSystem";
import { soundSystem } from "@/systems/SoundSystem";
import { useTouchMode } from "@/game/useTouchMode";

function CircuitTileView({
  connections,
  energized,
  kind,
  fixed,
  onClick,
}: {
  connections: [boolean, boolean, boolean, boolean];
  energized: boolean;
  kind: string;
  fixed?: boolean;
  onClick: () => void;
}) {
  const stroke = energized ? "#00f0ff" : "#475569";
  const [top, right, bottom, left] = connections;

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onClick}
      disabled={fixed}
      className={`relative flex h-16 w-16 touch-manipulation select-none items-center justify-center rounded-lg border transition-all sm:h-20 sm:w-20 ${
        energized
          ? "border-cyan-400 bg-cyan-950/50 shadow-[0_0_15px_rgba(0,240,255,0.28)]"
          : "border-slate-700 bg-slate-900/90 hover:border-cyan-500/60"
      } ${fixed ? "cursor-default" : "cursor-pointer active:scale-95"}`}
    >
      <svg viewBox="0 0 100 100" className="pointer-events-none h-full w-full">
        {top && (
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="0"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
        {right && (
          <line
            x1="50"
            y1="50"
            x2="100"
            y2="50"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
        {bottom && (
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="100"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
        {left && (
          <line
            x1="50"
            y1="50"
            x2="0"
            y2="50"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
        <circle
          cx="50"
          cy="50"
          r={kind === "source" || kind === "sink" ? "16" : "10"}
          fill={
            kind === "source"
              ? "#10b981"
              : kind === "sink"
                ? energized
                  ? "#00f0ff"
                  : "#ff2a5f"
                : stroke
          }
        />
      </svg>
      {kind === "source" && (
        <span className="pointer-events-none absolute bottom-1 text-[9px] font-bold text-emerald-300">
          SRC
        </span>
      )}
      {kind === "sink" && (
        <span className="pointer-events-none absolute bottom-1 text-[9px] font-bold text-cyan-200">
          EXIT
        </span>
      )}
    </button>
  );
}

export function HackingPanel() {
  const phase = useGameStore((s) => s.phase);
  const activeTerminalId = useGameStore((s) => s.activeTerminalId);
  const setPhase = useGameStore((s) => s.setPhase);
  const completeTerminalHack = useGameStore((s) => s.completeTerminalHack);
  const adjustTrace = useGameStore((s) => s.adjustTrace);
  const isTouchActive = useTouchMode();

  const initialPuzzle = useMemo<HackingPuzzle | null>(() => {
    if (!activeTerminalId) return null;
    return createPuzzleForTerminal(activeTerminalId);
  }, [activeTerminalId]);

  const [codeInput, setCodeInput] = useState("");
  const [seqInput, setSeqInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [circuitTiles, setCircuitTiles] = useState<CircuitPuzzle["tiles"]>([]);
  const [gridPath, setGridPath] = useState<Array<[number, number]>>([[0, 0]]);

  useEffect(() => {
    setCodeInput("");
    setSeqInput("");
    setErrorMsg(null);
    if (initialPuzzle?.type === "circuit") {
      setCircuitTiles(initialPuzzle.tiles.map((t) => ({ ...t })));
    }
    if (initialPuzzle?.type === "firewall_grid") {
      setGridPath([initialPuzzle.start]);
    }
  }, [initialPuzzle]);

  // Keyboard is used ONLY for entering numeric data in Password & Sequence puzzles.
  // Tab / Enter are prevented from triggering or cycling solve buttons — solving is mouse-driven.
  useEffect(() => {
    if (phase !== "hacking" || !initialPuzzle) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        return;
      }

      if (initialPuzzle.type === "password") {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          soundSystem.playClick();
          setErrorMsg(null);
          setCodeInput((prev) => (prev.length < 4 ? prev + e.key : prev));
        } else if (e.key === "Backspace") {
          e.preventDefault();
          soundSystem.playClick();
          setErrorMsg(null);
          setCodeInput((prev) => prev.slice(0, -1));
        }
      } else if (initialPuzzle.type === "sequence") {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          soundSystem.playClick();
          setErrorMsg(null);
          setSeqInput((prev) => (prev.length < 4 ? prev + e.key : prev));
        } else if (e.key === "Backspace") {
          e.preventDefault();
          soundSystem.playClick();
          setErrorMsg(null);
          setSeqInput((prev) => prev.slice(0, -1));
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, initialPuzzle]);

  if (phase !== "hacking" || !activeTerminalId || !initialPuzzle) return null;

  const closeTerminal = () => {
    soundSystem.playClick();
    setPhase("playing");
  };

  const submitPassword = (val: string) => {
    if (initialPuzzle.type !== "password") return;
    if (val === initialPuzzle.answer) {
      soundSystem.playHackSuccess();
      completeTerminalHack(activeTerminalId);
    } else {
      soundSystem.playHackError();
      adjustTrace(10);
      setErrorMsg("INVALID ACCESS KEY // +10% TRACE DETECTED");
      setCodeInput("");
    }
  };

  const handleSequenceSubmit = (val: number) => {
    if (initialPuzzle.type !== "sequence") return;
    if (val === initialPuzzle.answer) {
      soundSystem.playHackSuccess();
      completeTerminalHack(activeTerminalId);
    } else {
      soundSystem.playHackError();
      adjustTrace(10);
      setErrorMsg(
        `FREQUENCY ${Number.isNaN(val) ? "?" : val} MISMATCH // +10% TRACE DETECTED`
      );
      setSeqInput("");
    }
  };

  const handleRotateTile = (row: number, col: number) => {
    if (initialPuzzle.type !== "circuit") return;
    soundSystem.playClick();
    const updated = circuitTiles.map((t) =>
      t.row === row && t.col === col && !t.fixed
        ? { ...t, rotation: (t.rotation + 1) % 4 }
        : t
    );
    setCircuitTiles(updated);

    const { solved } = evaluateCircuit(
      initialPuzzle.rows,
      initialPuzzle.cols,
      updated
    );
    if (solved) {
      soundSystem.playHackSuccess();
      setTimeout(() => completeTerminalHack(activeTerminalId), 320);
    }
  };

  const handleGridCellClick = (r: number, c: number) => {
    if (initialPuzzle.type !== "firewall_grid") return;
    const isBlocked = initialPuzzle.blocked.some(
      ([br, bc]) => br === r && bc === c
    );
    const head = gridPath[gridPath.length - 1];
    const isAdjacent = Math.abs(head[0] - r) + Math.abs(head[1] - c) === 1;
    const alreadyVisited = gridPath.some(([pr, pc]) => pr === r && pc === c);

    if (!isAdjacent || alreadyVisited) return;

    if (isBlocked) {
      soundSystem.playHackError();
      adjustTrace(8);
      setErrorMsg("RESTRICTED FIREWALL CELL HIT // +8% TRACE");
      return;
    }

    soundSystem.playClick();
    setErrorMsg(null);
    const nextPath: Array<[number, number]> = [...gridPath, [r, c]];
    setGridPath(nextPath);

    if (r === initialPuzzle.goal[0] && c === initialPuzzle.goal[1]) {
      soundSystem.playHackSuccess();
      setTimeout(() => completeTerminalHack(activeTerminalId), 300);
    }
  };

  const circuitStatus =
    initialPuzzle.type === "circuit" && circuitTiles.length > 0
      ? evaluateCircuit(initialPuzzle.rows, initialPuzzle.cols, circuitTiles)
      : { solved: false, energized: new Set<string>() };

  const isDataPuzzle =
    initialPuzzle.type === "password" || initialPuzzle.type === "sequence";

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/82 p-4 backdrop-blur-md"
    >
      <div className="neon-border-cyan max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-xl border border-cyan-400/50 bg-[#050b18] p-4 text-slate-100 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-cyan-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <TerminalIcon className="h-5 w-5 shrink-0 text-cyan-400" />
            <h2 className="font-display text-xs font-bold tracking-[0.12em] text-cyan-300 sm:text-sm sm:tracking-[0.14em]">
              {initialPuzzle.title}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              <MousePointerClick className="h-3 w-3" />
              {isTouchActive ? "TOUCH SOLVE" : "MOUSE SOLVE"}
            </span>
            {isDataPuzzle && !isTouchActive && (
              <span className="hidden items-center gap-1 rounded border border-cyan-500/40 bg-cyan-950/50 px-2 py-0.5 text-[10px] font-bold text-cyan-300 sm:flex">
                <Keyboard className="h-3 w-3" />
                0-9 INPUT
              </span>
            )}
            <button
              type="button"
              tabIndex={-1}
              onClick={closeTerminal}
              className="cursor-pointer touch-manipulation rounded border border-slate-700 p-1 text-slate-400 hover:border-rose-500/60 hover:text-rose-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          {initialPuzzle.prompt}
        </p>

        {/* 1. PASSWORD PUZZLE (Mouse Solve + Optional 0-9 Keyboard Entry) */}
        {initialPuzzle.type === "password" && (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-center">
              <div className="mb-2 flex items-center justify-center gap-2 text-xs text-amber-300">
                <Lock className="h-3.5 w-3.5" />
                <span>ENTER 4-DIGIT KEY (MOUSE OR 0-9 KEYS)</span>
              </div>
              <div className="mx-auto flex justify-center gap-3">
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="flex h-12 w-11 items-center justify-center rounded border border-cyan-500/50 bg-slate-950 font-display text-2xl font-bold text-cyan-300"
                  >
                    {codeInput[slot] ?? "_"}
                  </div>
                ))}
              </div>
            </div>

            <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "DEL"].map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      soundSystem.playClick();
                      setErrorMsg(null);
                      if (key === "CLR") {
                        setCodeInput("");
                      } else if (key === "DEL") {
                        setCodeInput((prev) => prev.slice(0, -1));
                      } else if (codeInput.length < 4) {
                        setCodeInput((prev) => prev + key);
                      }
                    }}
                    className={`cursor-pointer touch-manipulation select-none rounded border py-2.5 text-xs font-bold transition active:scale-95 ${
                      key === "CLR" || key === "DEL"
                        ? "border-rose-500/40 bg-rose-950/30 text-rose-300 hover:bg-rose-950/60"
                        : "border-slate-700 bg-slate-900 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-800"
                    }`}
                  >
                    {key}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              tabIndex={-1}
              onClick={() => submitPassword(codeInput)}
              className="w-full cursor-pointer touch-manipulation select-none rounded-lg border border-cyan-400 bg-cyan-500/25 py-3 font-display text-xs font-bold tracking-[0.2em] text-cyan-200 transition hover:bg-cyan-500/40 active:scale-[0.99]"
            >
              CLICK TO SUBMIT CODE
            </button>

            <p className="text-[11px] text-cyan-400/80">{initialPuzzle.hint}</p>
          </div>
        )}

        {/* 2. CIRCUIT CONNECTION PUZZLE (Mouse Only) */}
        {initialPuzzle.type === "circuit" && (
          <div className="mt-5 flex flex-col items-center gap-4">
            <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
              {circuitTiles.map((tile) => {
                const conn = getRotatedConnections(
                  tile.baseConnections,
                  tile.rotation
                );
                const energized = circuitStatus.energized.has(
                  `${tile.row},${tile.col}`
                );
                return (
                  <CircuitTileView
                    key={`${tile.row}-${tile.col}`}
                    connections={conn}
                    energized={energized}
                    kind={tile.kind}
                    fixed={tile.fixed}
                    onClick={() => handleRotateTile(tile.row, tile.col)}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-xs">
              {circuitStatus.solved ? (
                <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <Unlock className="h-4 w-4" />
                  CIRCUIT COMPLETE — BYPASSING SECURITY...
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Zap className="h-4 w-4 text-cyan-400" />
                  Click tiles with mouse to rotate conduits until EXIT lights up
                </span>
              )}
            </div>
          </div>
        )}

        {/* 3. SEQUENCE DECODER PUZZLE (Mouse Choices OR 0-9 Entry + Mouse Submit) */}
        {initialPuzzle.type === "sequence" && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 p-4">
              {initialPuzzle.sequence.map((num, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="rounded border border-cyan-500/40 bg-slate-950 px-3 py-1.5 font-display text-lg font-bold text-cyan-300">
                    {num}
                  </span>
                  <span className="text-slate-500">→</span>
                </div>
              ))}
              <div className="min-w-[64px] rounded border border-emerald-400/70 bg-emerald-950/40 px-3 py-1.5 text-center font-display text-lg font-bold text-emerald-300">
                {seqInput || "?"}
              </div>
            </div>

            {seqInput.length > 0 && (
              <div className="flex gap-2">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => handleSequenceSubmit(Number(seqInput))}
                  className="flex-1 cursor-pointer touch-manipulation select-none rounded-lg border border-emerald-400 bg-emerald-500/25 py-2.5 text-xs font-bold tracking-wider text-emerald-200 hover:bg-emerald-500/40"
                >
                  CLICK TO SUBMIT ({seqInput})
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setSeqInput("")}
                  className="cursor-pointer touch-manipulation select-none rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-300 hover:border-rose-500/50"
                >
                  CLR
                </button>
              </div>
            )}

            <div className="text-center text-[11px] text-slate-400">
              Click the matching frequency directly with your mouse (or type 0-9
              and click Submit):
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {initialPuzzle.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  tabIndex={-1}
                  onClick={() => handleSequenceSubmit(choice)}
                  className="cursor-pointer touch-manipulation select-none rounded-lg border border-cyan-500/45 bg-slate-900 py-3 font-display text-lg font-bold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-95"
                >
                  {choice}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-cyan-400/80">{initialPuzzle.hint}</p>
          </div>
        )}

        {/* 4. FIREWALL GRID MAZE (Mouse Only) */}
        {initialPuzzle.type === "firewall_grid" && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-slate-950/90 p-3.5">
              {Array.from({ length: initialPuzzle.size }).map((_, r) =>
                Array.from({ length: initialPuzzle.size }).map((__, c) => {
                  const isStart =
                    r === initialPuzzle.start[0] &&
                    c === initialPuzzle.start[1];
                  const isGoal =
                    r === initialPuzzle.goal[0] && c === initialPuzzle.goal[1];
                  const isBlocked = initialPuzzle.blocked.some(
                    ([br, bc]) => br === r && bc === c
                  );
                  const inPath = gridPath.some(
                    ([pr, pc]) => pr === r && pc === c
                  );
                  const head = gridPath[gridPath.length - 1];
                  const isHead = head[0] === r && head[1] === c;
                  const isAdjacent =
                    Math.abs(head[0] - r) + Math.abs(head[1] - c) === 1 &&
                    !inPath;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      tabIndex={-1}
                      onClick={() => handleGridCellClick(r, c)}
                      className={`flex h-12 w-12 touch-manipulation select-none items-center justify-center rounded border text-[10px] font-bold transition ${
                        isBlocked
                          ? "cursor-pointer border-rose-500/60 bg-rose-950/60 text-rose-300 hover:bg-rose-900/70"
                          : isHead
                            ? "border-cyan-300 bg-cyan-500/40 text-white shadow-[0_0_12px_#00f0ff]"
                            : inPath
                              ? "border-emerald-400/70 bg-emerald-500/25 text-emerald-200"
                              : isGoal
                                ? isAdjacent
                                  ? "animate-pulse cursor-pointer border-cyan-300 bg-cyan-500/30 text-cyan-100"
                                  : "border-cyan-500/50 bg-cyan-950/40 text-cyan-300"
                                : isAdjacent
                                  ? "cursor-pointer border-cyan-400/70 bg-slate-800 text-cyan-200 hover:bg-cyan-500/25"
                                  : "border-slate-800 bg-slate-900/70 text-slate-600"
                      }`}
                    >
                      {isStart
                        ? "SRC"
                        : isGoal
                          ? "CORE"
                          : isBlocked
                            ? "ICE"
                            : isAdjacent
                              ? "•"
                              : ""}
                    </button>
                  );
                })
              )}
            </div>
            <div className="flex w-full items-center justify-between text-[11px] text-slate-400">
              <span>Click adjacent glowing cells with mouse to reach CORE</span>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => {
                  soundSystem.playClick();
                  setGridPath([initialPuzzle.start]);
                  setErrorMsg(null);
                }}
                className="flex cursor-pointer touch-manipulation select-none items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-slate-300 hover:border-cyan-400/60"
              >
                <RotateCcw className="h-3 w-3" />
                RESET
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded border border-rose-500/50 bg-rose-950/40 px-3 py-2 text-center text-xs font-semibold text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
