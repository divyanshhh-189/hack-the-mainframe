"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { BoxCollider, getLevelConfig } from "./levels/levelRegistry";
import { useGameStore } from "@/store/gameStore";
import { soundSystem } from "@/systems/SoundSystem";
import { ZeroCharacter } from "./ZeroCharacter";
import { mobileInput } from "./mobileInput";
import { useTouchMode } from "./useTouchMode";

interface PlayerProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  onLockChange: (locked: boolean) => void;
}

const PLAYER_RADIUS = 0.42;
const PLAYER_EYE_HEIGHT = 1.68;
const WALK_SPEED = 5.6;
const SPRINT_SPEED = 8.6;
const JUMP_VELOCITY = 6.8;
const GRAVITY = 18.5;
const TOUCH_LOOK_SENSITIVITY = 0.0042;
const MAX_PITCH = 1.35;

function resolveHorizontalCollisions(
  pos: THREE.Vector3,
  colliders: BoxCollider[],
  footY: number
) {
  for (const box of colliders) {
    const [cx, cy, cz] = box.center;
    const [w, h, d] = box.size;
    const minY = cy - h / 2;
    const maxY = cy + h / 2;

    if (footY >= maxY - 0.1 || footY + PLAYER_EYE_HEIGHT <= minY) continue;

    const minX = cx - w / 2 - PLAYER_RADIUS;
    const maxX = cx + w / 2 + PLAYER_RADIUS;
    const minZ = cz - d / 2 - PLAYER_RADIUS;
    const maxZ = cz + d / 2 + PLAYER_RADIUS;

    if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
      const overlapLeft = pos.x - minX;
      const overlapRight = maxX - pos.x;
      const overlapFront = pos.z - minZ;
      const overlapBack = maxZ - pos.z;

      const minOverlap = Math.min(
        overlapLeft,
        overlapRight,
        overlapFront,
        overlapBack
      );
      if (minOverlap === overlapLeft) pos.x = minX;
      else if (minOverlap === overlapRight) pos.x = maxX;
      else if (minOverlap === overlapFront) pos.z = minZ;
      else pos.z = maxZ;
    }
  }
}

function getSupportFloorY(
  x: number,
  z: number,
  currentFootY: number,
  platforms: BoxCollider[]
): number {
  let highestFloor = -999;
  for (const p of platforms) {
    const [cx, cy, cz] = p.center;
    const [w, h, d] = p.size;
    const topY = cy + h / 2;
    const halfW = w / 2 + PLAYER_RADIUS * 0.6;
    const halfD = d / 2 + PLAYER_RADIUS * 0.6;

    if (
      x >= cx - halfW &&
      x <= cx + halfW &&
      z >= cz - halfD &&
      z <= cz + halfD &&
      topY <= currentFootY + 0.62
    ) {
      if (topY > highestFloor) {
        highestFloor = topY;
      }
    }
  }
  return highestFloor;
}

export function Player({ playerPositionRef, onLockChange }: PlayerProps) {
  const { camera } = useThree();
  const controlsRef =
    useRef<React.ComponentRef<typeof PointerLockControls>>(null);
  const isTouchActive = useTouchMode();

  const keysRef = useRef<Record<string, boolean>>({});
  const footPosRef = useRef(new THREE.Vector3(0, 0, 10));
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const bobPhaseRef = useRef(0);
  const charYawRef = useRef(0);
  const isMovingRef = useRef(false);

  const lookEulerRef = useRef(new THREE.Euler(0, 0, 0, "YXZ"));
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());
  const camDirVec = useRef(new THREE.Vector3());

  const phase = useGameStore((s) => s.phase);
  const level = useGameStore((s) => s.level);
  const sessionRunId = useGameStore((s) => s.sessionRunId);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const mouseSensitivity = useGameStore((s) => s.mouseSensitivity);

  const levelCfg = getLevelConfig(level);

  // Reset player position and touch input when starting or restarting a level
  useEffect(() => {
    const cfg = getLevelConfig(level);
    footPosRef.current.set(...cfg.spawnPos);
    playerPositionRef.current.set(...cfg.spawnPos);
    velYRef.current = 0;
    groundedRef.current = true;
    charYawRef.current = 0;
    mobileInput.moveX = 0;
    mobileInput.moveY = 0;
    mobileInput.sprint = false;
    mobileInput.lookDeltaX = 0;
    mobileInput.lookDeltaY = 0;
    mobileInput.jumpQueued = false;
    camera.position.set(
      cfg.spawnPos[0],
      cfg.spawnPos[1] + PLAYER_EYE_HEIGHT,
      cfg.spawnPos[2]
    );
    camera.rotation.set(0, 0, 0);
  }, [sessionRunId, level, camera, playerPositionRef]);

  // Release pointer lock immediately when entering Hacking Panel, Pause, or End screens
  useEffect(() => {
    if (phase !== "playing") {
      onLockChange(false);
      mobileInput.moveX = 0;
      mobileInput.moveY = 0;
      mobileInput.lookDeltaX = 0;
      mobileInput.lookDeltaY = 0;
      mobileInput.jumpQueued = false;
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    }
  }, [phase, onLockChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      const store = useGameStore.getState();

      if (e.code === "Escape") {
        if (store.phase === "playing") {
          store.setPhase("paused");
        } else if (store.phase === "paused") {
          store.setPhase("playing");
        }
      }

      if (store.phase !== "playing") return;

      if (e.code === "KeyV") {
        soundSystem.playClick();
        store.toggleCameraMode();
      }

      if (e.code === "Space" && groundedRef.current) {
        velYRef.current = JUMP_VELOCITY;
        groundedRef.current = false;
        soundSystem.playJump();
      }

      if (e.code === "KeyE") {
        const res = store.triggerPrimaryInteract();
        if (res === "terminal") soundSystem.playTerminalOpen();
        else if (res === "portal_enter") soundSystem.playHackSuccess();
        else if (res === "portal_locked") soundSystem.playHackError();
      }

      if (e.code === "KeyF") {
        soundSystem.playPulse();
        store.triggerScannerPulse();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    if (store.phase !== "playing") return;

    store.tickTimers(dt);
    const cfg = getLevelConfig(store.level);

    // Apply touch look deltas (from MobileControls right-side drag pad)
    if (mobileInput.lookDeltaX !== 0 || mobileInput.lookDeltaY !== 0) {
      lookEulerRef.current.setFromQuaternion(camera.quaternion);
      lookEulerRef.current.y -=
        mobileInput.lookDeltaX * TOUCH_LOOK_SENSITIVITY * store.mouseSensitivity;
      lookEulerRef.current.x -=
        mobileInput.lookDeltaY * TOUCH_LOOK_SENSITIVITY * store.mouseSensitivity;
      lookEulerRef.current.x = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, lookEulerRef.current.x)
      );
      camera.quaternion.setFromEuler(lookEulerRef.current);
      mobileInput.lookDeltaX = 0;
      mobileInput.lookDeltaY = 0;
    }

    // Mobile queued jump
    if (mobileInput.jumpQueued) {
      mobileInput.jumpQueued = false;
      if (groundedRef.current) {
        velYRef.current = JUMP_VELOCITY;
        groundedRef.current = false;
        soundSystem.playJump();
      }
    }

    const keys = keysRef.current;
    const kbX =
      (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) -
      (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
    const kbY =
      (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0) -
      (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0);

    const inputX = Math.max(-1, Math.min(1, kbX + mobileInput.moveX));
    const inputY = Math.max(-1, Math.min(1, kbY + mobileInput.moveY));
    const inputMag = Math.min(1, Math.hypot(inputX, inputY));
    const isMoving = inputMag > 0.05;
    isMovingRef.current = isMoving;

    const wantsSprint =
      (Boolean(keys["ShiftLeft"] || keys["ShiftRight"]) ||
        mobileInput.sprint ||
        inputMag > 0.88) &&
      isMoving;
    const canSprint = wantsSprint && store.energy > 4;

    if (canSprint) {
      store.setEnergy(store.energy - 22 * dt);
    } else {
      store.setEnergy(store.energy + 14 * dt);
    }

    const speed = (canSprint ? SPRINT_SPEED : WALK_SPEED) * inputMag;

    camera.getWorldDirection(forwardVec.current);
    forwardVec.current.y = 0;
    if (forwardVec.current.lengthSq() > 0.0001) {
      forwardVec.current.normalize();
    } else {
      forwardVec.current.set(0, 0, -1);
    }
    rightVec.current.crossVectors(forwardVec.current, camera.up).normalize();

    moveVec.current.set(0, 0, 0);
    if (isMoving) {
      moveVec.current
        .addScaledVector(forwardVec.current, inputY)
        .addScaledVector(rightVec.current, inputX)
        .normalize();
      charYawRef.current = Math.atan2(-moveVec.current.x, -moveVec.current.z);
      moveVec.current.multiplyScalar(speed * dt);
    } else {
      charYawRef.current = Math.atan2(
        -forwardVec.current.x,
        -forwardVec.current.z
      );
    }

    const foot = footPosRef.current;
    foot.x += moveVec.current.x;
    foot.z += moveVec.current.z;

    const activeColliders = store.firewallDisabled
      ? cfg.walls
      : [...cfg.walls, cfg.barrier];
    resolveHorizontalCollisions(foot, activeColliders, foot.y);

    // Gravity & floor support
    velYRef.current -= GRAVITY * dt;
    foot.y += velYRef.current * dt;

    const floorY = getSupportFloorY(foot.x, foot.z, foot.y, cfg.platforms);
    if (foot.y <= floorY && velYRef.current <= 0) {
      foot.y = floorY;
      velYRef.current = 0;
      groundedRef.current = true;
    } else if (foot.y > floorY + 0.05) {
      groundedRef.current = false;
    }

    if (foot.y < -12) {
      foot.set(...cfg.spawnPos);
      velYRef.current = 0;
      store.damagePlayer(15);
    }

    let bobOffset = 0;
    if (groundedRef.current && moveVec.current.lengthSq() > 0.0001) {
      bobPhaseRef.current += dt * (canSprint ? 13 : 9);
      bobOffset = Math.sin(bobPhaseRef.current) * 0.045;
    }

    if (store.cameraMode === "first_person") {
      camera.position.set(
        foot.x,
        foot.y + PLAYER_EYE_HEIGHT + bobOffset,
        foot.z
      );
    } else {
      camera.getWorldDirection(camDirVec.current);
      const backDist = 4.2;
      const shoulderRight = 0.45;
      const targetCamX =
        foot.x -
        camDirVec.current.x * backDist +
        rightVec.current.x * shoulderRight;
      const targetCamY = Math.max(
        foot.y + 0.85,
        foot.y + 2.15 - camDirVec.current.y * 1.9
      );
      const targetCamZ =
        foot.z -
        camDirVec.current.z * backDist +
        rightVec.current.z * shoulderRight;

      camera.position.set(targetCamX, targetCamY, targetCamZ);
    }

    playerPositionRef.current.set(foot.x, foot.y, foot.z);

    // Safe zone detection
    const safeDist = Math.hypot(
      foot.x - cfg.safeZone.position[0],
      foot.z - cfg.safeZone.position[2]
    );
    const inSafe = safeDist <= cfg.safeZone.radius && foot.y < 0.6;
    if (inSafe !== store.inSafeZone) {
      store.setInSafeZone(inSafe);
    }

    // Terminal proximity check
    let closestTerm: string | null = null;
    for (const term of store.terminals) {
      if (term.hacked) continue;
      const d = Math.hypot(
        foot.x - term.position[0],
        foot.z - term.position[2]
      );
      const dy = Math.abs(foot.y - term.position[1]);
      if (d < 2.9 && dy < 1.6) {
        closestTerm = term.id;
        break;
      }
    }
    if (closestTerm !== store.nearbyTerminalId) {
      store.setNearbyTerminal(closestTerm);
    }

    // Auto-collect Data Fragments
    for (const frag of store.fragments) {
      if (frag.collected) continue;
      const d = Math.hypot(
        foot.x - frag.position[0],
        foot.z - frag.position[2]
      );
      const dy = Math.abs(foot.y + 1 - frag.position[1]);
      if (d < 1.75 && dy < 2.0) {
        soundSystem.playPickup();
        store.collectFragment(frag.id);
      }
    }

    // Extraction Portal proximity check
    const portalDist = Math.hypot(
      foot.x - cfg.exitPortalPos[0],
      foot.z - cfg.exitPortalPos[2]
    );
    const nearPortal = portalDist < 2.8 && foot.y >= 1.0;
    if (nearPortal !== store.nearExitPortal) {
      store.setNearExitPortal(nearPortal);
    }
  });

  return (
    <>
      {phase === "playing" && !isTouchActive && (
        <PointerLockControls
          ref={controlsRef}
          selector="#game-canvas-surface"
          pointerSpeed={mouseSensitivity}
          onLock={() => {
            soundSystem.startAmbient();
            onLockChange(true);
          }}
          onUnlock={() => onLockChange(false)}
        />
      )}

      <ZeroCharacter
        visible={cameraMode === "third_person"}
        positionRef={footPosRef}
        yawRef={charYawRef}
        movingRef={isMovingRef}
        accentColor={levelCfg.theme.primary}
      />
    </>
  );
}
