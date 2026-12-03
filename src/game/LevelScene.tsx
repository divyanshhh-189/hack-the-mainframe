"use client";

import { Suspense, useRef } from "react";
import * as THREE from "three";
import { LevelEnvironment } from "./LevelEnvironment";
import { Terminal } from "./Terminal";
import { DataFragment } from "./DataFragment";
import { Sentinel } from "./Sentinel";
import { Player } from "./Player";
import { getLevelConfig } from "./levels/levelRegistry";
import { useGameStore } from "@/store/gameStore";

interface LevelSceneProps {
  onLockChange: (locked: boolean) => void;
}

export function LevelScene({ onLockChange }: LevelSceneProps) {
  const playerPositionRef = useRef(new THREE.Vector3(0, 0, 10));

  const level = useGameStore((s) => s.level);
  const terminals = useGameStore((s) => s.terminals);
  const fragments = useGameStore((s) => s.fragments);
  const nearbyTerminalId = useGameStore((s) => s.nearbyTerminalId);
  const pulseActive = useGameStore((s) => s.pulseActiveTimer > 0);
  const showAtmosphericFog = useGameStore((s) => s.showAtmosphericFog);

  const cfg = getLevelConfig(level);

  return (
    <>
      <color attach="background" args={[cfg.theme.fogColor]} />
      {showAtmosphericFog && (
        <fog
          attach="fog"
          args={[cfg.theme.fogColor, cfg.theme.fogNear, cfg.theme.fogFar]}
        />
      )}

      <ambientLight intensity={0.48} color={cfg.theme.ambientColor} />
      <hemisphereLight args={[cfg.theme.primary, "#020617", 0.65]} />
      <directionalLight
        position={[14, 24, 10]}
        intensity={1.35}
        color="#e2e8f0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[-16, 12, -26]}
        intensity={0.85}
        color={cfg.theme.secondary}
      />

      <Suspense fallback={null}>
        <LevelEnvironment config={cfg} />
      </Suspense>

      {terminals.map((term) => {
        const lockedByUpstream = Boolean(
          term.requiresTerminalId &&
            !terminals.find((t) => t.id === term.requiresTerminalId)?.hacked
        );
        return (
          <Terminal
            key={term.id}
            terminal={term}
            isNearby={nearbyTerminalId === term.id}
            pulseActive={pulseActive}
            lockedByUpstream={lockedByUpstream}
          />
        );
      })}

      {fragments.map((frag) => (
        <DataFragment
          key={frag.id}
          fragment={frag}
          pulseActive={pulseActive}
        />
      ))}

      {cfg.sentinelRoutes.map((route, idx) => (
        <Sentinel
          key={`${cfg.level}-sentinel-${idx}`}
          playerPositionRef={playerPositionRef}
          waypoints={route}
          speedMultiplier={cfg.sentinelSpeedMultiplier}
          reportTelemetry={idx === 0}
        />
      ))}

      <Player
        playerPositionRef={playerPositionRef}
        onLockChange={onLockChange}
      />
    </>
  );
}
