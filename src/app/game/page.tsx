"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { GameHUD } from "@/components/GameHUD";
import { MobileControls } from "@/components/MobileControls";
import { HackingPanel } from "@/components/HackingPanel";
import { PauseMenu } from "@/components/PauseMenu";
import { MissionComplete } from "@/components/MissionComplete";
import { useGameStore } from "@/store/gameStore";
import { soundSystem } from "@/systems/SoundSystem";

const GameCanvas = dynamic(
  () => import("@/game/GameCanvas").then((mod) => mod.GameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-[#02040c] text-xs font-bold tracking-[0.25em] text-cyan-300">
        INITIALIZING 3D NEURAL GRID...
      </div>
    ),
  }
);

export default function GamePage() {
  const phase = useGameStore((s) => s.phase);
  const startNewGame = useGameStore((s) => s.startNewGame);

  // If user navigated directly to /game, initialize a fresh infiltration session
  useEffect(() => {
    if (phase === "menu") {
      startNewGame();
    }
    return () => {
      soundSystem.stopAmbient();
    };
  }, [phase, startNewGame]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#02050e]">
      <GameCanvas />
      <GameHUD />
      <MobileControls />
      <HackingPanel />
      <PauseMenu />
      <MissionComplete />
    </main>
  );
}
