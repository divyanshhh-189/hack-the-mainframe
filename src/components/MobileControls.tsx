"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  Eye,
  Pause,
  Radio,
  Terminal,
  Zap,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { mobileInput } from "@/game/mobileInput";
import { useTouchMode } from "@/game/useTouchMode";
import { soundSystem } from "@/systems/SoundSystem";

const JOY_RADIUS = 46;

export function MobileControls() {
  const phase = useGameStore((s) => s.phase);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const nearbyTerminalId = useGameStore((s) => s.nearbyTerminalId);
  const nearExitPortal = useGameStore((s) => s.nearExitPortal);
  const portalUnlocked = useGameStore((s) => s.portalUnlocked);
  const pulseCooldown = useGameStore((s) => s.pulseCooldown);
  const triggerPrimaryInteract = useGameStore((s) => s.triggerPrimaryInteract);
  const triggerScannerPulse = useGameStore((s) => s.triggerScannerPulse);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const setPhase = useGameStore((s) => s.setPhase);

  const isTouchActive = useTouchMode();

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [sprintLocked, setSprintLocked] = useState(false);

  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const lookPointerIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  if (phase !== "playing" || !isTouchActive) return null;

  const updateJoystick = (clientX: number, clientY: number) => {
    const dx = clientX - joyOriginRef.current.x;
    const dy = clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, JOY_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0 ? Math.sin(angle) * clamped : 0;

    setKnobOffset({ x: kx, y: ky });
    mobileInput.moveX = kx / JOY_RADIUS;
    mobileInput.moveY = -ky / JOY_RADIUS; // Up on screen = +forward
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    mobileInput.moveX = 0;
    mobileInput.moveY = 0;
  };

  const canInteract = Boolean(nearbyTerminalId || nearExitPortal);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Right-half Touch Look Drag Surface */}
      <div
        onPointerDown={(e) => {
          if (lookPointerIdRef.current !== null) return;
          soundSystem.startAmbient();
          lookPointerIdRef.current = e.pointerId;
          lookLastRef.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (lookPointerIdRef.current !== e.pointerId) return;
          const dx = e.clientX - lookLastRef.current.x;
          const dy = e.clientY - lookLastRef.current.y;
          lookLastRef.current = { x: e.clientX, y: e.clientY };
          mobileInput.lookDeltaX += dx;
          mobileInput.lookDeltaY += dy;
        }}
        onPointerUp={(e) => {
          if (lookPointerIdRef.current === e.pointerId) {
            lookPointerIdRef.current = null;
          }
        }}
        onPointerCancel={(e) => {
          if (lookPointerIdRef.current === e.pointerId) {
            lookPointerIdRef.current = null;
          }
        }}
        className="pointer-events-auto fixed inset-y-0 left-[40%] right-0 touch-none"
      />

      {/* Top-Center Utility Buttons: Camera View & Pause */}
      <div className="pointer-events-auto fixed left-1/2 top-3 z-30 flex -translate-x-1/2 items-center gap-2">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            soundSystem.playClick();
            toggleCameraMode();
          }}
          className="flex touch-manipulation items-center gap-1 rounded-full border border-cyan-400/50 bg-slate-950/85 px-3 py-1.5 text-[10px] font-bold text-cyan-200 shadow-lg backdrop-blur-md active:scale-95"
        >
          <Eye className="h-3.5 w-3.5 text-cyan-300" />
          {cameraMode === "first_person" ? "1P" : "3P"}
        </button>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            soundSystem.playClick();
            setPhase("paused");
          }}
          aria-label="Pause Game"
          className="flex touch-manipulation items-center gap-1 rounded-full border border-slate-600/70 bg-slate-950/85 px-3 py-1.5 text-[10px] font-bold text-slate-200 shadow-lg backdrop-blur-md active:scale-95"
        >
          <Pause className="h-3.5 w-3.5" />
          PAUSE
        </button>
      </div>

      {/* Left-Thumb Virtual Analog Joystick */}
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          if (joyPointerIdRef.current !== null) return;
          soundSystem.startAmbient();
          const rect = e.currentTarget.getBoundingClientRect();
          joyOriginRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
          joyPointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (joyPointerIdRef.current !== e.pointerId) return;
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (joyPointerIdRef.current === e.pointerId) {
            resetJoystick();
          }
        }}
        onPointerCancel={(e) => {
          if (joyPointerIdRef.current === e.pointerId) {
            resetJoystick();
          }
        }}
        className="pointer-events-auto fixed bottom-7 left-6 z-30 flex h-32 w-32 touch-none items-center justify-center rounded-full border-2 border-cyan-400/45 bg-slate-950/55 shadow-[0_0_24px_rgba(0,240,255,0.18)] backdrop-blur-sm"
      >
        <div className="h-20 w-20 rounded-full border border-dashed border-cyan-400/25" />
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="absolute h-12 w-12 rounded-full border-2 border-cyan-300 bg-cyan-400/35 shadow-[0_0_16px_rgba(0,240,255,0.5)]"
        />
        <span className="pointer-events-none absolute -top-5 text-[9px] font-bold tracking-widest text-cyan-300/75">
          MOVE
        </span>
      </div>

      {/* Right-Thumb Action Buttons */}
      <div className="pointer-events-auto fixed bottom-6 right-5 z-30 flex flex-col items-end gap-3">
        {/* Contextual HACK / PORTAL Action */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            const res = triggerPrimaryInteract();
            if (res === "terminal") soundSystem.playTerminalOpen();
            else if (res === "portal_enter") soundSystem.playHackSuccess();
            else if (res === "portal_locked") soundSystem.playHackError();
          }}
          className={`flex touch-manipulation items-center gap-2 rounded-full border-2 px-4 py-3 text-xs font-bold tracking-wider shadow-lg transition active:scale-95 ${
            canInteract
              ? "animate-pulse border-cyan-300 bg-cyan-500/40 text-white shadow-[0_0_22px_rgba(0,240,255,0.55)]"
              : "border-slate-700/80 bg-slate-950/70 text-slate-400"
          }`}
        >
          <Terminal className="h-4 w-4" />
          {nearbyTerminalId
            ? "HACK NODE"
            : nearExitPortal
              ? portalUnlocked
                ? "ENTER PORTAL"
                : "PORTAL LOCKED"
              : "HACK"}
        </button>

        {/* Bottom Triad: Pulse, Sprint Toggle, Jump */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              soundSystem.playPulse();
              triggerScannerPulse();
            }}
            className={`flex h-12 w-12 touch-manipulation flex-col items-center justify-center rounded-full border text-[9px] font-bold backdrop-blur-md active:scale-95 ${
              pulseCooldown > 0
                ? "border-amber-500/50 bg-slate-950/75 text-amber-300"
                : "border-cyan-400/60 bg-slate-950/80 text-cyan-200"
            }`}
          >
            <Radio className="h-4 w-4" />
            <span>{pulseCooldown > 0 ? `${pulseCooldown.toFixed(0)}s` : "SCAN"}</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              soundSystem.playClick();
              const next = !sprintLocked;
              setSprintLocked(next);
              mobileInput.sprint = next;
            }}
            className={`flex h-12 w-12 touch-manipulation flex-col items-center justify-center rounded-full border text-[9px] font-bold backdrop-blur-md active:scale-95 ${
              sprintLocked
                ? "border-emerald-400 bg-emerald-500/30 text-emerald-200"
                : "border-slate-600/80 bg-slate-950/80 text-slate-300"
            }`}
          >
            <Zap className="h-4 w-4" />
            <span>BOOST</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              mobileInput.jumpQueued = true;
            }}
            className="flex h-16 w-16 touch-manipulation flex-col items-center justify-center rounded-full border-2 border-cyan-300/80 bg-cyan-500/25 text-[10px] font-bold text-white shadow-[0_0_18px_rgba(0,240,255,0.3)] backdrop-blur-md active:scale-90"
          >
            <ArrowUp className="h-6 w-6" />
            <span>JUMP</span>
          </button>
        </div>
      </div>
    </div>
  );
}
