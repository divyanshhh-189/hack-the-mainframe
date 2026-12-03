"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { BoxCollider, LevelConfig } from "./levels/levelRegistry";
import { useGameStore } from "@/store/gameStore";
import {
  getMetalGrateTexture,
  getServerPanelTexture,
} from "./ProceduralTextures";

function VistaBackdrop({
  imageUrl,
  primaryColor,
}: {
  imageUrl: string;
  primaryColor: string;
}) {
  const texture = useTexture(imageUrl);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <group position={[0, 14, -56]}>
      {/* Main panoramic concept-art vista */}
      <mesh>
        <planeGeometry args={[88, 44]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {/* Subtle glowing architectural frame */}
      <mesh position={[0, -21.8, 0.2]}>
        <boxGeometry args={[88, 0.35, 0.2]} />
        <meshBasicMaterial color={primaryColor} />
      </mesh>
    </group>
  );
}

function CyberPlatform({
  box,
  accentColor,
  grateTexture,
}: {
  box: BoxCollider;
  accentColor: string;
  grateTexture: THREE.CanvasTexture | null;
}) {
  const [w, h, d] = box.size;
  return (
    <group position={box.center}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color="#0b1322"
          map={grateTexture ?? undefined}
          metalness={0.78}
          roughness={0.32}
        />
      </mesh>
      <lineSegments position={[0, h / 2 + 0.015, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(w, 0.02, d)]} />
        <lineBasicMaterial color={accentColor} transparent opacity={0.65} />
      </lineSegments>
    </group>
  );
}

function CyberWall({
  box,
  accentColor,
  panelTexture,
}: {
  box: BoxCollider;
  accentColor: string;
  panelTexture: THREE.CanvasTexture | null;
}) {
  const [w, h, d] = box.size;
  return (
    <group position={box.center}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color="#0a101d"
          map={panelTexture ?? undefined}
          metalness={0.85}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[w + 0.04, 0.09, d + 0.04]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

function GatewayProps({ color }: { color: string }) {
  return (
    <group>
      {/* Glowing tunnel arch rings overhead */}
      {[-6, -15, -25, -35].map((z, idx) => (
        <mesh key={idx} position={[0, 7.5, z]}>
          <torusGeometry args={[15.5 - idx * 0.8, 0.14, 12, 48, Math.PI]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.8}
          />
        </mesh>
      ))}
      {/* Weathered Satellite Dishes on side towers */}
      {[
        { pos: [-16, 6.5, -6] as [number, number, number], rotY: 0.7 },
        { pos: [16, 7.5, -10] as [number, number, number], rotY: -0.75 },
      ].map((dish, i) => (
        <group key={i} position={dish.pos} rotation={[0.35, dish.rotY, 0]}>
          <mesh>
            <coneGeometry args={[2.6, 1.3, 18, 1, true]} />
            <meshStandardMaterial
              color="#334155"
              metalness={0.7}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.6, 8]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FortressProps({ color }: { color: string }) {
  const camRef1 = useRef<THREE.Group>(null);
  const camRef2 = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (camRef1.current) camRef1.current.rotation.y = Math.sin(t * 1.1) * 0.45;
    if (camRef2.current) camRef2.current.rotation.y = -Math.sin(t * 1.1) * 0.45;
  });

  return (
    <group>
      {/* Ceiling steel corridor ribs */}
      {[4, -4, -12, -20, -28].map((z, i) => (
        <mesh key={i} position={[0, 6.2, z]}>
          <boxGeometry args={[26, 0.45, 0.6]} />
          <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* Swiveling Security Cameras */}
      <group ref={camRef1} position={[-11.8, 4.6, -6]}>
        <mesh>
          <boxGeometry args={[0.7, 0.4, 1.1]} />
          <meshStandardMaterial color="#1f2937" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.58]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
      <group ref={camRef2} position={[11.8, 4.6, -14]}>
        <mesh>
          <boxGeometry args={[0.7, 0.4, 1.1]} />
          <meshStandardMaterial color="#1f2937" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.58]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    </group>
  );
}

function VaultProps({ color }: { color: string }) {
  const holoRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (holoRef.current) {
      holoRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.6) * 0.25;
    }
  });

  return (
    <group>
      {/* Glowing Violet Server Columns */}
      {[
        [-13, 6, -3],
        [13, 6, -3],
        [-13, 6, -15],
        [13, 6, -15],
      ].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh>
            <cylinderGeometry args={[1.2, 1.2, 12, 16]} />
            <meshStandardMaterial
              color="#1e1b4b"
              emissive={color}
              emissiveIntensity={0.45}
              metalness={0.8}
            />
          </mesh>
        </group>
      ))}

      {/* Floating Holographic Data Screens */}
      <group ref={holoRef}>
        {[
          { pos: [-8, 5.2, -16] as [number, number, number], rotY: 0.4 },
          { pos: [8, 5.5, -18] as [number, number, number], rotY: -0.4 },
          { pos: [0, 6.5, -24] as [number, number, number], rotY: 0 },
        ].map((scr, idx) => (
          <mesh key={idx} position={scr.pos} rotation={[0, scr.rotY, 0]}>
            <planeGeometry args={[3.6, 2.0]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CoreProps({ color }: { color: string }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.65;
      coreRef.current.rotation.x = t * 0.35;
    }
    if (ringARef.current) ringARef.current.rotation.z = t * 0.8;
    if (ringBRef.current) ringBRef.current.rotation.x = -t * 0.9;
  });

  return (
    <group position={[0, 9.5, -26]}>
      {/* Suspended Polyhedral AI Core Sphere */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[3.2, 1]} />
        <meshStandardMaterial
          color="#451a03"
          emissive={color}
          emissiveIntensity={1.9}
          wireframe={false}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ringARef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.4, 0.16, 12, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[6.4, 0.12, 12, 48]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

function MainframeProps({ color }: { color: string }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.7;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.55;
  });

  return (
    <group>
      {/* Massive Central Emerald Data Reactor Beam */}
      <mesh position={[0, 12, -35.8]}>
        <cylinderGeometry args={[2.2, 2.8, 28, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.26} />
      </mesh>
      <mesh position={[0, 12, -35.8]}>
        <cylinderGeometry args={[0.9, 1.1, 28, 16]} />
        <meshBasicMaterial color="#a7f3d0" transparent opacity={0.65} />
      </mesh>

      {/* Concentric Overhead Matrix Rings */}
      <mesh
        ref={ring1Ref}
        position={[0, 9.5, -31]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[8.2, 0.2, 12, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh
        ref={ring2Ref}
        position={[0, 13.5, -31]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[11.0, 0.22, 12, 48]} />
        <meshBasicMaterial color="#34d399" />
      </mesh>
    </group>
  );
}

function CyberParticles({
  count,
  color,
}: {
  count: number;
  color: string;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = Math.random() * 16 + 0.5;
      arr[i * 3 + 2] = Math.random() * 54 - 40;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.015;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.1}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

export function LevelEnvironment({ config }: { config: LevelConfig }) {
  const firewallDisabled = useGameStore((s) => s.firewallDisabled);
  const portalUnlocked = useGameStore((s) => s.portalUnlocked);
  const nearExitPortal = useGameStore((s) => s.nearExitPortal);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const showDynamicLights = useGameStore((s) => s.showDynamicLights);
  const showVistaBackdrop = useGameStore((s) => s.showVistaBackdrop);

  const portalRingRef = useRef<THREE.Mesh>(null);
  const laserGroupRef = useRef<THREE.Group>(null);

  const useTextures = graphicsQuality !== "low";
  const grateTexture = useMemo(
    () => (useTextures ? getMetalGrateTexture(config.theme.primary) : null),
    [useTextures, config.theme.primary]
  );
  const panelTexture = useMemo(
    () => (useTextures ? getServerPanelTexture(config.theme.primary) : null),
    [useTextures, config.theme.primary]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z = t * (portalUnlocked ? 1.8 : 0.35);
    }
    if (laserGroupRef.current && !firewallDisabled) {
      laserGroupRef.current.position.y =
        config.barrier.center[1] + Math.sin(t * 6) * 0.03;
    }
  });

  const particleCount =
    graphicsQuality === "ultra"
      ? 550
      : graphicsQuality === "high"
        ? 320
        : graphicsQuality === "medium"
          ? 180
          : 80;

  const { theme } = config;

  return (
    <group>
      {/* Distant Uploaded Concept Art Vista Backdrop */}
      {showVistaBackdrop && (
        <VistaBackdrop
          imageUrl={config.imageUrl}
          primaryColor={theme.primary}
        />
      )}

      {/* Abyssal Digital Grid Plane */}
      <gridHelper
        args={[130, 64, theme.primary, theme.gridColor]}
        position={[0, -3.5, -12]}
      />

      {/* Platforms & Stairs */}
      {config.platforms.map((p) => (
        <CyberPlatform
          key={p.id}
          box={p}
          accentColor={theme.primary}
          grateTexture={grateTexture}
        />
      ))}

      {/* Cover Pillars & Containment Walls */}
      {config.walls.map((w) => (
        <CyberWall
          key={w.id}
          box={w}
          accentColor={theme.primary}
          panelTexture={panelTexture}
        />
      ))}

      {/* Level-Specific 3D Architecture Inspired by Uploaded Art */}
      {theme.style === "gateway" && <GatewayProps color={theme.primary} />}
      {theme.style === "fortress" && <FortressProps color={theme.primary} />}
      {theme.style === "vault" && <VaultProps color={theme.primary} />}
      {theme.style === "core" && <CoreProps color={theme.primary} />}
      {theme.style === "mainframe" && <MainframeProps color={theme.primary} />}

      <CyberParticles count={particleCount} color={theme.secondary} />

      {/* Safe Zone Node (Trace Scrubber) */}
      <group position={config.safeZone.position}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              config.safeZone.radius - 0.15,
              config.safeZone.radius,
              48,
            ]}
          />
          <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <circleGeometry args={[config.safeZone.radius - 0.15, 48]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
        <Text
          position={[0, 2.6, 0]}
          fontSize={0.22}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
        >
          SAFE NODE // TRACE SCRUBBER
        </Text>
        {showDynamicLights && (
          <pointLight
            position={[0, 1.5, 0]}
            color="#10b981"
            intensity={1.8}
            distance={7}
          />
        )}
      </group>

      {/* Laser Security Barrier */}
      {!firewallDisabled && (
        <group ref={laserGroupRef} position={config.barrier.center}>
          {[-1.3, -0.45, 0.45, 1.3].map((yOffset, i) => (
            <mesh key={i} position={[0, yOffset, 0]}>
              <boxGeometry args={[config.barrier.size[0], 0.08, 0.08]} />
              <meshStandardMaterial
                color="#ff2a5f"
                emissive="#ff2a5f"
                emissiveIntensity={3.5}
              />
            </mesh>
          ))}
          <mesh>
            <boxGeometry
              args={[config.barrier.size[0], config.barrier.size[1], 0.06]}
            />
            <meshBasicMaterial
              color="#ff2a5f"
              transparent
              opacity={0.15}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Text
            position={[0, 1.9, 0.25]}
            fontSize={0.24}
            color="#ff2a5f"
            anchorX="center"
            anchorY="middle"
          >
            SECURITY BARRIER ACTIVE // HACK NODE 02
          </Text>
          {showDynamicLights && (
            <pointLight color="#ff2a5f" intensity={2.6} distance={9} />
          )}
        </group>
      )}

      {/* Extraction / Mainframe Exit Portal */}
      <group position={config.exitPortalPos}>
        <mesh position={[0, 1.9, 0]} ref={portalRingRef}>
          <torusGeometry args={[1.65, 0.09, 16, 48]} />
          <meshStandardMaterial
            color={portalUnlocked ? theme.primary : "#475569"}
            emissive={portalUnlocked ? theme.primary : "#ff2a5f"}
            emissiveIntensity={portalUnlocked ? 3 : 0.7}
          />
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <circleGeometry args={[1.5, 48]} />
          <meshBasicMaterial
            color={portalUnlocked ? theme.primary : "#1e293b"}
            transparent
            opacity={portalUnlocked ? (nearExitPortal ? 0.48 : 0.28) : 0.12}
            side={THREE.DoubleSide}
          />
        </mesh>
        <Text
          position={[0, 3.9, 0]}
          fontSize={0.26}
          color={portalUnlocked ? theme.primary : "#94a3b8"}
          anchorX="center"
          anchorY="middle"
        >
          {portalUnlocked
            ? "EXTRACTION PORTAL // PRESS [E] TO ENTER"
            : "EXTRACTION PORTAL [LOCKED]"}
        </Text>
        {showDynamicLights && (
          <pointLight
            position={[0, 2, 0.5]}
            color={portalUnlocked ? theme.primary : "#ff2a5f"}
            intensity={portalUnlocked ? 4 : 1}
            distance={10}
          />
        )}
      </group>
    </group>
  );
}
