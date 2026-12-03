"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { TerminalInfo } from "@/store/gameStore";

interface TerminalProps {
  terminal: TerminalInfo;
  isNearby: boolean;
  pulseActive: boolean;
  lockedByUpstream: boolean;
}

export function Terminal({
  terminal,
  isNearby,
  pulseActive,
  lockedByUpstream,
}: TerminalProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const screenRef = useRef<THREE.Mesh>(null);

  const color = terminal.hacked
    ? "#10b981" // emerald when compromised
    : lockedByUpstream
      ? "#ffb020" // amber when awaiting upstream node
      : isNearby
        ? "#00f0ff" // bright cyan when ready
        : "#38bdf8";

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * (terminal.hacked ? 0.5 : 1.4);
      const scale = isNearby ? 1.15 + Math.sin(t * 5) * 0.06 : 1;
      ringRef.current.scale.setScalar(scale);
    }
    if (screenRef.current) {
      screenRef.current.position.y = 1.68 + Math.sin(t * 2.5) * 0.04;
    }
  });

  return (
    <group position={terminal.position}>
      {/* Base Pedestal */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.58, 1.1, 8]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      {/* Emissive Pedestal Collar */}
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.06, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.2}
        />
      </mesh>

      {/* Angled Holographic Screen */}
      <mesh ref={screenRef} position={[0, 1.68, 0]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.15, 0.72, 0.05]} />
        <meshStandardMaterial
          color="#061224"
          emissive={color}
          emissiveIntensity={terminal.hacked ? 0.55 : 0.9}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Floating Holo Ring */}
      <mesh
        ref={ringRef}
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.85, 0.98, 32]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={pulseActive || isNearby ? 0.95 : 0.45}
        />
      </mesh>

      {/* Recon Pulse Beacon */}
      {pulseActive && !terminal.hacked && (
        <mesh position={[0, 5, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 10, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.45} />
        </mesh>
      )}

      {/* Label above terminal */}
      <Text
        position={[0, 2.32, 0]}
        fontSize={0.18}
        color={color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#020617"
      >
        {terminal.hacked
          ? `${terminal.label} [BYPASSED]`
          : lockedByUpstream
            ? `${terminal.label} [LOCKED]`
            : terminal.label}
      </Text>

      <pointLight
        position={[0, 1.8, 0.4]}
        color={color}
        intensity={isNearby ? 3.5 : 1.6}
        distance={6}
      />
    </group>
  );
}
