"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DataFragmentInfo } from "@/store/gameStore";

interface DataFragmentProps {
  fragment: DataFragmentInfo;
  pulseActive: boolean;
}

export function DataFragment({ fragment, pulseActive }: DataFragmentProps) {
  const cubeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cubeRef.current) {
      cubeRef.current.rotation.x = t * 1.1;
      cubeRef.current.rotation.y = t * 1.6;
      cubeRef.current.position.y = Math.sin(t * 2.4) * 0.14;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 1.8;
      ringRef.current.rotation.x = Math.PI / 3;
    }
  });

  if (fragment.collected) return null;

  return (
    <group position={fragment.position}>
      <mesh ref={cubeRef}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#c084fc"
          emissiveIntensity={2.4}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.46, 0.025, 12, 32]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>
      {pulseActive && (
        <mesh position={[0, 3.5, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 7, 8]} />
          <meshBasicMaterial color="#c084fc" transparent opacity={0.5} />
        </mesh>
      )}
      <pointLight color="#c084fc" intensity={1.8} distance={5} />
    </group>
  );
}
