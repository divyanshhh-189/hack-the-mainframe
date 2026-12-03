"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { LevelScene } from "./LevelScene";
import { useGameStore } from "@/store/gameStore";

export function GameCanvas() {
  const [pointerLocked, setPointerLocked] = useState(false);
  const phase = useGameStore((s) => s.phase);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const cameraMode = useGameStore((s) => s.cameraMode);

  const dpr: [number, number] =
    graphicsQuality === "ultra"
      ? [1, 2]
      : graphicsQuality === "high"
        ? [1, 1.5]
        : graphicsQuality === "medium"
          ? [0.9, 1.2]
          : [0.75, 1];

  return (
    <div
      id="game-canvas-surface"
      className="relative h-screen w-screen overflow-hidden bg-[#02050e]"
    >
      <Canvas
        shadows={graphicsQuality !== "low"}
        dpr={dpr}
        camera={{ fov: 72, near: 0.1, far: 160, position: [0, 1.68, 10] }}
        gl={{
          antialias: graphicsQuality !== "low",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
      >
        <LevelScene onLockChange={setPointerLocked} />
      </Canvas>

      {/* Click-to-Lock Mouse Capture Banner while playing without pointer lock */}
      {phase === "playing" && !pointerLocked && (
        <div className="fixed inset-0 z-20 flex cursor-pointer items-center justify-center bg-slate-950/55 backdrop-blur-[2px]">
          <div className="neon-border-cyan rounded-xl border border-cyan-400/50 bg-slate-950/90 px-8 py-6 text-center">
            <p className="font-display text-lg font-bold tracking-[0.2em] text-cyan-300">
              NEURAL LINK READY
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Click anywhere to engage{" "}
              <span className="font-semibold text-cyan-300">
                {cameraMode === "first_person" ? "First-Person" : "Third-Person"}
              </span>{" "}
              Camera
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5 text-xs text-cyan-200/80">
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                WASD Move
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                Shift Sprint
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                Space Jump
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                V Switch 1P/3P
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                E Hack / Enter
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1">
                F Recon Pulse
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
