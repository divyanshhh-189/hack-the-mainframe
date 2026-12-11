"use client";

import Link from "next/link";
import { ShieldCheck, Skull, ArrowRight } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { getLevelConfig } from "@/game/levels/levelRegistry";
import { soundSystem } from "@/systems/SoundSystem";

export function MissionComplete() {
  const phase = useGameStore((s) => s.phase);
  const level = useGameStore((s) => s.level);
  const xp = useGameStore((s) => s.xp);
  const credits = useGameStore((s) => s.credits);
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);
  const fragments = useGameStore((s) => s.fragments);
  const startLevel = useGameStore((s) => s.startLevel);
  const nextLevel = useGameStore((s) => s.nextLevel);

  if (phase !== "mission_complete" && phase !== "game_over") return null;

  const isVictory = phase === "mission_complete";
  const isFinalCampaignClear = isVictory && level >= 5;
  const collected = fragments.filter((f) => f.collected).length;
  const cfg = getLevelConfig(level);
  const nextCfg = level < 5 ? getLevelConfig(level + 1) : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md">
      <div
        className={`max-h-[92svh] w-full max-w-md overflow-y-auto rounded-xl border bg-[#050b18] text-center ${
          isVictory
            ? "neon-border-cyan border-cyan-400/60"
            : "neon-border-crimson border-rose-500/60"
        }`}
      >
        <div className="relative h-32 w-full overflow-hidden border-b border-slate-800">
          <img
            src={cfg.imageUrl}
            alt={cfg.shortTitle}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050b18] via-[#050b18]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-3 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-950/90">
              {isVictory ? (
                <ShieldCheck className="h-7 w-7 text-emerald-400" />
              ) : (
                <Skull className="h-7 w-7 text-rose-400" />
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2
            className={`font-display text-2xl font-black tracking-[0.16em] ${
              isVictory ? "text-cyan-300" : "text-rose-400"
            }`}
          >
            {isFinalCampaignClear
              ? "MAINFRAME CONTROLLED"
              : isVictory
                ? `LAYER 0${level} BREACHED`
                : "TRACE TERMINATED"}
          </h2>

          <p className="mt-2 text-xs text-slate-300">
            {isVictory
              ? cfg.oracleComplete
              : "SENTINEL locked onto your neural signature. Purge trace logs and re-enter the layer."}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-xs">
            <div>
              <div className="text-slate-400">TIME ELAPSED</div>
              <div className="mt-1 font-display text-base font-bold text-cyan-300">
                {elapsedSeconds.toFixed(1)}s
              </div>
            </div>
            <div>
              <div className="text-slate-400">FRAGMENTS</div>
              <div className="mt-1 font-display text-base font-bold text-purple-300">
                {collected} / {fragments.length}
              </div>
            </div>
            <div>
              <div className="text-slate-400">TOTAL XP</div>
              <div className="mt-1 font-display text-base font-bold text-emerald-300">
                +{xp} XP
              </div>
            </div>
            <div>
              <div className="text-slate-400">CREDITS</div>
              <div className="mt-1 font-display text-base font-bold text-amber-300">
                {credits} CR
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 text-xs font-bold tracking-widest">
            {isVictory && nextCfg && (
              <button
                type="button"
                onClick={() => {
                  soundSystem.playTerminalOpen();
                  nextLevel();
                }}
                className="flex cursor-pointer items-center justify-center gap-2 rounded border border-emerald-400 bg-emerald-500/25 py-3 text-emerald-200 hover:bg-emerald-500/40"
              >
                ADVANCE TO LAYER 0{nextCfg.level}: {nextCfg.shortTitle}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => startLevel(level, false)}
              className="cursor-pointer rounded border border-cyan-400 bg-cyan-500/25 py-3 text-cyan-200 hover:bg-cyan-500/40"
            >
              {isVictory ? `REPLAY LAYER 0${level}` : `RETRY LAYER 0${level}`}
            </button>
            <Link
              href="/"
              onClick={() => soundSystem.stopAmbient()}
              className="rounded border border-slate-700 bg-slate-900 py-3 text-slate-300 hover:border-cyan-500/50"
            >
              RETURN TO MAINFRAME MENU
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
