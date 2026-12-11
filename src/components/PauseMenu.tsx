"use client";

import Link from "next/link";
import {
  CameraMode,
  GraphicsQuality,
  TouchControlsMode,
  useGameStore,
} from "@/store/gameStore";
import { soundSystem } from "@/systems/SoundSystem";

export function PauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const level = useGameStore((s) => s.level);
  const setPhase = useGameStore((s) => s.setPhase);
  const startLevel = useGameStore((s) => s.startLevel);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const touchControls = useGameStore((s) => s.touchControls);
  const mouseSensitivity = useGameStore((s) => s.mouseSensitivity);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const showAtmosphericFog = useGameStore((s) => s.showAtmosphericFog);
  const showDynamicLights = useGameStore((s) => s.showDynamicLights);
  const showVistaBackdrop = useGameStore((s) => s.showVistaBackdrop);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const updateSettings = useGameStore((s) => s.updateSettings);

  if (phase !== "paused") return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 p-4 backdrop-blur-md">
      <div className="neon-border-cyan max-h-[92svh] w-full max-w-md overflow-y-auto rounded-xl border border-cyan-400/50 bg-[#050b18] p-5 sm:p-6">
        <h2 className="font-display text-center text-xl font-bold tracking-[0.2em] text-cyan-300">
          SYSTEM PAUSED
        </h2>

        <div className="mt-5 space-y-4 text-xs">
          {/* Camera Perspective */}
          <div>
            <span className="mb-1.5 block text-slate-300">
              CAMERA PERSPECTIVE ([V])
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "first_person", label: "FIRST-PERSON" },
                  { id: "third_person", label: "THIRD-PERSON" },
                ] as Array<{ id: CameraMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundSystem.playClick();
                    updateSettings({ cameraMode: opt.id });
                  }}
                  className={`cursor-pointer rounded border py-1.5 font-bold transition ${
                    cameraMode === opt.id
                      ? "border-cyan-400 bg-cyan-500/25 text-cyan-200"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Touch Controls */}
          <div>
            <span className="mb-1.5 block text-slate-300">
              MOBILE TOUCH CONTROLS
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(["auto", "on", "off"] as TouchControlsMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    soundSystem.playClick();
                    updateSettings({ touchControls: mode });
                  }}
                  className={`cursor-pointer rounded border py-1.5 uppercase transition ${
                    touchControls === mode
                      ? "border-cyan-400 bg-cyan-500/25 font-bold text-cyan-200"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Mouse Sensitivity */}
          <div>
            <div className="mb-1 flex justify-between text-slate-300">
              <span>CAMERA SENSITIVITY</span>
              <span className="text-cyan-300">
                {mouseSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.2"
              step="0.1"
              value={mouseSensitivity}
              onChange={(e) =>
                updateSettings({ mouseSensitivity: parseFloat(e.target.value) })
              }
              className="w-full accent-cyan-400"
            />
          </div>

          {/* Graphics Quality */}
          <div>
            <span className="mb-1.5 block text-slate-300">
              GRAPHICS QUALITY
            </span>
            <div className="grid grid-cols-4 gap-2">
              {(["low", "medium", "high", "ultra"] as GraphicsQuality[]).map(
                (q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      soundSystem.playClick();
                      updateSettings({ graphicsQuality: q });
                    }}
                    className={`cursor-pointer rounded border py-1.5 uppercase transition ${
                      graphicsQuality === q
                        ? "border-cyan-400 bg-cyan-500/25 font-bold text-cyan-200"
                        : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {q}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Environment Feature Toggles */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
            <button
              type="button"
              onClick={() =>
                updateSettings({ showAtmosphericFog: !showAtmosphericFog })
              }
              className={`cursor-pointer rounded border px-2 py-1.5 font-semibold ${
                showAtmosphericFog
                  ? "border-cyan-500/50 bg-cyan-950/40 text-cyan-200"
                  : "border-slate-700 bg-slate-900 text-slate-500"
              }`}
            >
              FOG: {showAtmosphericFog ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ showDynamicLights: !showDynamicLights })
              }
              className={`cursor-pointer rounded border px-2 py-1.5 font-semibold ${
                showDynamicLights
                  ? "border-cyan-500/50 bg-cyan-950/40 text-cyan-200"
                  : "border-slate-700 bg-slate-900 text-slate-500"
              }`}
            >
              LIGHTS: {showDynamicLights ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ showVistaBackdrop: !showVistaBackdrop })
              }
              className={`cursor-pointer rounded border px-2 py-1.5 font-semibold ${
                showVistaBackdrop
                  ? "border-cyan-500/50 bg-cyan-950/40 text-cyan-200"
                  : "border-slate-700 bg-slate-900 text-slate-500"
              }`}
            >
              VISTA: {showVistaBackdrop ? "ON" : "OFF"}
            </button>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-slate-300">SYNTH AUDIO</span>
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                soundSystem.setEnabled(next);
                updateSettings({ soundEnabled: next });
              }}
              className={`cursor-pointer rounded border px-3 py-1 font-bold ${
                soundEnabled
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-400"
              }`}
            >
              {soundEnabled ? "ENABLED" : "MUTED"}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 text-xs font-bold tracking-widest">
          <button
            type="button"
            onClick={() => setPhase("playing")}
            className="cursor-pointer rounded border border-cyan-400 bg-cyan-500/25 py-2.5 text-cyan-200 hover:bg-cyan-500/40"
          >
            RESUME INFILTRATION
          </button>
          <button
            type="button"
            onClick={() => startLevel(level, false)}
            className="cursor-pointer rounded border border-slate-700 bg-slate-900 py-2.5 text-slate-200 hover:border-cyan-500/50"
          >
            RESTART LAYER 0{level}
          </button>
          <Link
            href="/"
            onClick={() => soundSystem.stopAmbient()}
            className="rounded border border-rose-500/40 bg-rose-950/30 py-2.5 text-center text-rose-300 hover:bg-rose-950/60"
          >
            DISCONNECT TO MENU
          </Link>
        </div>
      </div>
    </div>
  );
}
