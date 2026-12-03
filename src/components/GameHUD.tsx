"use client";

import {
  ShieldAlert,
  Cpu,
  Radio,
  Database,
  CheckCircle2,
  Circle,
  Eye,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const levelName = useGameStore((s) => s.levelName);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const health = useGameStore((s) => s.health);
  const energy = useGameStore((s) => s.energy);
  const traceLevel = useGameStore((s) => s.traceLevel);
  const inSafeZone = useGameStore((s) => s.inSafeZone);
  const terminals = useGameStore((s) => s.terminals);
  const fragments = useGameStore((s) => s.fragments);
  const portalUnlocked = useGameStore((s) => s.portalUnlocked);
  const nearbyTerminalId = useGameStore((s) => s.nearbyTerminalId);
  const nearExitPortal = useGameStore((s) => s.nearExitPortal);
  const sentinelState = useGameStore((s) => s.sentinelState);
  const sentinelDistance = useGameStore((s) => s.sentinelDistance);
  const pulseCooldown = useGameStore((s) => s.pulseCooldown);
  const oracleMessage = useGameStore((s) => s.oracleMessage);
  const xp = useGameStore((s) => s.xp);
  const credits = useGameStore((s) => s.credits);

  if (phase !== "playing" && phase !== "hacking") return null;

  const hackedCount = terminals.filter((t) => t.hacked).length;
  const collectedCount = fragments.filter((f) => f.collected).length;
  const progressPct = Math.round(
    ((hackedCount + (portalUnlocked ? 0.5 : 0)) / (terminals.length + 0.5)) * 100
  );

  const nearbyTerminal = terminals.find((t) => t.id === nearbyTerminalId);
  const traceDanger = traceLevel >= 70;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-5">
      <div className="scanlines fixed inset-0 opacity-25" />

      {/* Top Row: Operative Vitals + Mission Objectives */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="neon-border-cyan w-76 rounded-lg border border-cyan-500/40 bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.2em] text-cyan-300">
                ZERO // OPERATIVE
              </p>
              <p className="text-[11px] text-emerald-400">
                ● NEURAL LINK ONLINE
              </p>
            </div>
            <div className="text-right text-[11px] text-slate-400">
              <div>XP {xp}</div>
              <div className="text-amber-300">{credits} CR</div>
            </div>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div>
              <div className="mb-1 flex justify-between text-slate-300">
                <span>INTEGRITY</span>
                <span className="font-bold text-cyan-300">
                  {Math.round(health)} HP
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${health}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-slate-300">
                <span>ENERGY</span>
                <span className="font-bold text-sky-300">
                  {Math.round(energy)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-300 transition-all"
                  style={{ width: `${energy}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="flex items-center gap-1 text-slate-300">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                  TRACE LEVEL
                </span>
                <span
                  className={`font-bold ${
                    traceDanger
                      ? "animate-pulse text-rose-400"
                      : traceLevel > 35
                        ? "text-amber-300"
                        : "text-cyan-300"
                  }`}
                >
                  {Math.round(traceLevel)}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all ${
                    traceDanger
                      ? "bg-rose-500"
                      : traceLevel > 35
                        ? "bg-amber-400"
                        : "bg-cyan-400"
                  }`}
                  style={{ width: `${traceLevel}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
            <span
              className={`rounded px-2 py-0.5 font-semibold ${
                sentinelState === "ATTACK" || sentinelState === "DETECTED"
                  ? "bg-rose-500/20 text-rose-300"
                  : sentinelState === "SUSPICIOUS"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-slate-800 text-slate-300"
              }`}
            >
              SENTINEL: {sentinelState} ({sentinelDistance.toFixed(1)}m)
            </span>
            {inSafeZone && (
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300">
                SAFE NODE
              </span>
            )}
          </div>
        </div>

        {/* Top-Right: Mission Objectives */}
        <div className="neon-border-cyan w-80 rounded-lg border border-cyan-500/40 bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
            <span className="font-display text-xs font-bold tracking-[0.14em] text-cyan-300">
              {levelName}
            </span>
            <span className="text-xs font-bold text-cyan-400">
              {progressPct}%
            </span>
          </div>

          <div className="mt-2.5 space-y-1.5 text-xs">
            {terminals.map((t) => (
              <div
                key={t.id}
                className={`flex items-center gap-2 ${
                  t.hacked
                    ? "text-emerald-400 line-through opacity-75"
                    : "text-slate-200"
                }`}
              >
                {t.hacked ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                )}
                <span>Hack {t.label}</span>
              </div>
            ))}
            <div
              className={`flex items-center gap-2 ${
                portalUnlocked ? "font-semibold text-cyan-300" : "text-slate-500"
              }`}
            >
              <Cpu className="h-3.5 w-3.5 shrink-0" />
              <span>Enter Extraction Portal (North Deck)</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
            <span className="flex items-center gap-1.5 text-purple-300">
              <Database className="h-3.5 w-3.5" />
              FRAGMENTS 0{collectedCount}/0{fragments.length}
            </span>
            <span className="flex items-center gap-1 text-cyan-300">
              <Eye className="h-3.5 w-3.5" />
              [V] {cameraMode === "first_person" ? "1ST PERSON" : "3RD PERSON"}
            </span>
          </div>
        </div>
      </div>

      {/* Center Crosshair */}
      {phase === "playing" && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <div
            className={`h-2.5 w-2.5 rounded-full border transition-all ${
              nearbyTerminal || nearExitPortal
                ? "scale-150 border-cyan-300 bg-cyan-400/50 shadow-[0_0_12px_#00f0ff]"
                : "border-cyan-400/70 bg-transparent"
            }`}
          />
        </div>
      )}

      {/* Bottom Row: Interaction Prompt + ORACLE Transmission */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        {phase === "playing" && nearbyTerminal && (
          <div className="neon-border-cyan rounded-md border border-cyan-400/70 bg-slate-950/90 px-5 py-2 text-xs font-bold tracking-wider text-cyan-200">
            PRESS{" "}
            <span className="rounded bg-cyan-500/30 px-1.5 py-0.5 text-cyan-100">
              E
            </span>{" "}
            TO HACK {nearbyTerminal.label}
          </div>
        )}

        {phase === "playing" && nearExitPortal && (
          <div className="neon-border-cyan rounded-md border border-cyan-400/70 bg-slate-950/90 px-5 py-2 text-xs font-bold tracking-wider text-cyan-200">
            {portalUnlocked
              ? "PRESS [E] TO ENTER EXTRACTION PORTAL"
              : "EXTRACTION PORTAL LOCKED — BREACH ALL 3 TERMINALS"}
          </div>
        )}

        <div className="flex w-full max-w-3xl items-center justify-between gap-4 rounded-lg border border-slate-800/90 bg-slate-950/85 px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-3 text-xs">
            <Radio
              className={`h-4 w-4 shrink-0 ${
                oracleMessage.tone === "danger"
                  ? "text-rose-400"
                  : oracleMessage.tone === "warning"
                    ? "text-amber-400"
                    : oracleMessage.tone === "success"
                      ? "text-emerald-400"
                      : "text-cyan-400"
              }`}
            />
            <span
              className={
                oracleMessage.tone === "danger"
                  ? "text-rose-200"
                  : oracleMessage.tone === "warning"
                    ? "text-amber-200"
                    : oracleMessage.tone === "success"
                      ? "text-emerald-200"
                      : "text-slate-200"
              }
            >
              {oracleMessage.text}
            </span>
          </div>

          <div className="shrink-0 border-l border-slate-800 pl-3 text-[11px] text-slate-400">
            <span className="text-cyan-300">[F]</span> PULSE{" "}
            {pulseCooldown > 0 ? (
              <span className="text-amber-400">{pulseCooldown.toFixed(0)}s</span>
            ) : (
              <span className="text-emerald-400">READY</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
