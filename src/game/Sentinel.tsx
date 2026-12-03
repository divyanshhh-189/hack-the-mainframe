"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SentinelState, useGameStore } from "@/store/gameStore";
import { soundSystem } from "@/systems/SoundSystem";

interface SentinelProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  waypoints: [number, number, number][];
  speedMultiplier?: number;
  reportTelemetry?: boolean;
}

export function Sentinel({
  playerPositionRef,
  waypoints,
  speedMultiplier = 1.0,
  reportTelemetry = true,
}: SentinelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coneMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const waypointIdxRef = useRef(0);
  const fsmStateRef = useRef<SentinelState>("PATROL");
  const alertCooldownRef = useRef(0);
  const attackCooldownRef = useRef(0);
  const telemetryTimerRef = useRef(0);

  const posVec = useRef(new THREE.Vector3(...waypoints[0]));
  const targetVec = useRef(new THREE.Vector3());
  const dirVec = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3(0, 0, 1));

  useEffect(() => {
    waypointIdxRef.current = 0;
    fsmStateRef.current = "PATROL";
    posVec.current.set(...waypoints[0]);
  }, [waypoints]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    if (store.phase !== "playing" || !groupRef.current) return;

    const playerPos = playerPositionRef.current;
    const dronePos = posVec.current;
    const t = state.clock.elapsedTime;

    const dx = playerPos.x - dronePos.x;
    const dz = playerPos.z - dronePos.z;
    const dist = Math.hypot(dx, dz);

    const inSafe = store.inSafeZone;

    groupRef.current.getWorldDirection(forwardVec.current);
    dirVec.current.set(dx, 0, dz).normalize();
    const dot =
      forwardVec.current.x * dirVec.current.x +
      forwardVec.current.z * dirVec.current.z;
    const inScanCone = dist < 11.5 && dot > 0.35;

    let nextState: SentinelState = "PATROL";
    if (!inSafe) {
      if (dist < 3.4) {
        nextState = "ATTACK";
      } else if (dist < 7.5 || inScanCone) {
        nextState = "DETECTED";
      } else if (dist < 12.5) {
        nextState = "SUSPICIOUS";
      }
    }

    if (nextState !== fsmStateRef.current) {
      if (
        (nextState === "DETECTED" || nextState === "ATTACK") &&
        alertCooldownRef.current <= 0
      ) {
        soundSystem.playAlert();
        alertCooldownRef.current = 2.0;
      }
      fsmStateRef.current = nextState;
    }

    alertCooldownRef.current = Math.max(0, alertCooldownRef.current - dt);
    attackCooldownRef.current = Math.max(0, attackCooldownRef.current - dt);

    let moveSpeed = 3.2 * speedMultiplier;
    if (nextState === "PATROL") {
      const wp = waypoints[waypointIdxRef.current];
      targetVec.current.set(wp[0], wp[1], wp[2]);
      if (dronePos.distanceTo(targetVec.current) < 0.45) {
        waypointIdxRef.current = (waypointIdxRef.current + 1) % waypoints.length;
      }
    } else if (nextState === "SUSPICIOUS") {
      moveSpeed = 3.8 * speedMultiplier;
      targetVec.current.set(
        THREE.MathUtils.clamp(playerPos.x, -12, 12),
        2.1,
        THREE.MathUtils.clamp(playerPos.z, -16, 10)
      );
    } else {
      moveSpeed = (nextState === "ATTACK" ? 5.1 : 4.3) * speedMultiplier;
      targetVec.current.set(
        THREE.MathUtils.clamp(playerPos.x, -13, 13),
        2.1,
        THREE.MathUtils.clamp(playerPos.z, -16.5, 11)
      );
    }

    dirVec.current.subVectors(targetVec.current, dronePos);
    dirVec.current.y = 0;
    if (dirVec.current.lengthSq() > 0.01) {
      dirVec.current.normalize();
      dronePos.x += dirVec.current.x * moveSpeed * dt;
      dronePos.z += dirVec.current.z * moveSpeed * dt;

      const targetYaw = Math.atan2(dirVec.current.x, dirVec.current.z);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetYaw,
        0.12
      );
    }

    const hoverY = 2.1 + Math.sin(t * 2.8) * 0.16;
    groupRef.current.position.set(dronePos.x, hoverY, dronePos.z);

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 1.8;
      ring1Ref.current.rotation.y = t * 1.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 2.1;
      ring2Ref.current.rotation.x = Math.PI / 2.4;
    }

    const stateColor =
      nextState === "ATTACK"
        ? "#ff003c"
        : nextState === "DETECTED"
          ? "#ff2a5f"
          : nextState === "SUSPICIOUS"
            ? "#ffb020"
            : "#f43f5e";

    if (eyeMatRef.current) {
      eyeMatRef.current.color.set(stateColor);
      eyeMatRef.current.emissive.set(stateColor);
    }
    if (coneMatRef.current) {
      coneMatRef.current.color.set(stateColor);
    }

    if (inSafe) {
      if (reportTelemetry) store.adjustTrace(-9.5 * dt);
    } else if (nextState === "ATTACK") {
      store.adjustTrace(17 * dt);
      if (attackCooldownRef.current <= 0) {
        store.damagePlayer(12);
        soundSystem.playHackError();
        attackCooldownRef.current = 1.1;
      }
    } else if (nextState === "DETECTED") {
      store.adjustTrace(10.5 * dt);
    } else if (nextState === "SUSPICIOUS") {
      store.adjustTrace(3.2 * dt);
    } else if (reportTelemetry) {
      store.adjustTrace(-1.5 * dt);
    }

    if (reportTelemetry) {
      telemetryTimerRef.current += dt;
      if (telemetryTimerRef.current > 0.1) {
        telemetryTimerRef.current = 0;
        store.setSentinelTelemetry(nextState, dist);
      }
    }
  });

  const pulseActive = useGameStore((s) => s.pulseActiveTimer > 0);

  return (
    <group ref={groupRef} position={waypoints[0]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#090d16" metalness={0.9} roughness={0.2} />
      </mesh>

      <mesh position={[0, 0, 0.45]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial
          ref={eyeMatRef}
          color="#ff2a5f"
          emissive="#ff2a5f"
          emissiveIntensity={3.2}
        />
      </mesh>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.78, 0.035, 10, 32]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#ff2a5f"
          emissiveIntensity={0.8}
          metalness={0.8}
        />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[0.96, 0.025, 10, 32]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive="#38bdf8"
          emissiveIntensity={0.6}
          metalness={0.8}
        />
      </mesh>

      <mesh position={[0, -0.45, 3.8]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
        <coneGeometry args={[2.2, 7.2, 24, 1, true]} />
        <meshBasicMaterial
          ref={coneMatRef}
          color="#ff2a5f"
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {pulseActive && (
        <mesh position={[0, 4, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 8, 8]} />
          <meshBasicMaterial color="#ff2a5f" transparent opacity={0.55} />
        </mesh>
      )}

      <pointLight color="#ff2a5f" intensity={2.6} distance={9} />
    </group>
  );
}
