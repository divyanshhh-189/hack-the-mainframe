"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ZeroCharacterProps {
  visible: boolean;
  positionRef: React.MutableRefObject<THREE.Vector3>;
  yawRef: React.MutableRefObject<number>;
  movingRef: React.MutableRefObject<boolean>;
  accentColor: string;
}

export function ZeroCharacter({
  visible,
  positionRef,
  yawRef,
  movingRef,
  accentColor,
}: ZeroCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!rootRef.current || !visible) return;
    const p = positionRef.current;
    rootRef.current.position.set(p.x, p.y, p.z);
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      yawRef.current,
      0.22
    );

    const t = state.clock.elapsedTime;
    const stride = movingRef.current ? Math.sin(t * 10) * 0.48 : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.7;
  });

  if (!visible) return null;

  return (
    <group ref={rootRef}>
      {/* Armored Cyber Torso */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.52, 0.68, 0.28]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Glowing Dorsal Spine Conduit */}
      <mesh position={[0, 1.06, 0.15]}>
        <boxGeometry args={[0.08, 0.52, 0.04]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={2.4}
        />
      </mesh>

      {/* Head & Helmet */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#111827" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Glowing Cyber Visor (faces -Z forward) */}
      <mesh position={[0, 1.58, -0.145]}>
        <boxGeometry args={[0.24, 0.09, 0.04]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={3.0}
        />
      </mesh>

      {/* Left & Right Arms */}
      <mesh ref={leftArmRef} position={[-0.36, 1.02, 0]} castShadow>
        <boxGeometry args={[0.16, 0.58, 0.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.36, 1.02, 0]} castShadow>
        <boxGeometry args={[0.16, 0.58, 0.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Left & Right Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.38, 0]} castShadow>
        <boxGeometry args={[0.18, 0.72, 0.2]} />
        <meshStandardMaterial color="#090f1d" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.38, 0]} castShadow>
        <boxGeometry args={[0.18, 0.72, 0.2]} />
        <meshStandardMaterial color="#090f1d" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Subtle Ground Ring under Operative */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.44, 24]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
