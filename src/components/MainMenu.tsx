"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraphicsQuality,
  TouchControlsMode,
  useGameStore,
} from "@/store/gameStore";
import { LEVELS } from "@/game/levels/levelRegistry";
import { soundSystem } from "@/systems/SoundSystem";

const SECTOR_META = [
  {
    num: "01",
    name: "The Digital Gateway",
    brief: "Breach the entry node and slip past the first sentries.",
    meta: "Threat: Low · Altitude 412 km",
  },
  {
    num: "02",
    name: "Firewall Fortress",
    brief: "Burn through the steel security corridor and laser matrix.",
    meta: "Threat: Medium · Altitude 780 km",
  },
  {
    num: "03",
    name: "Data Vault",
    brief: "Crack the subterranean violet vault and steal the core archive.",
    meta: "Threat: Medium · Altitude 1,240 km",
  },
  {
    num: "04",
    name: "AI Core",
    brief: "Out-think the amber machine mind that watches every move.",
    meta: "Threat: High · Altitude 2,050 km",
  },
  {
    num: "05",
    name: "The Mainframe",
    brief: "Face the Sentinel and seize central Nexus control.",
    meta: "Threat: Extreme · Altitude 35,786 km",
  },
];

const KEY_ITEMS = [
  { id: "wasd", label: "WASD", action: "Move", keys: ["w", "a", "s", "d"] },
  { id: "shift", label: "Shift", action: "Boost", keys: ["shift"] },
  { id: "space", label: "Space", action: "Jump", keys: [" "] },
  { id: "v", label: "V", action: "1P/3P View", keys: ["v"] },
  { id: "e", label: "E", action: "Hack", keys: ["e"] },
  { id: "f", label: "F", action: "Pulse", keys: ["f"] },
];

export function MainMenu() {
  const router = useRouter();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [launchingTitle, setLaunchingTitle] = useState<string | null>(null);
  const [hitKeyId, setHitKeyId] = useState<string | null>(null);

  const startLevel = useGameStore((s) => s.startLevel);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const touchControls = useGameStore((s) => s.touchControls);
  const mouseSensitivity = useGameStore((s) => s.mouseSensitivity);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const showAtmosphericFog = useGameStore((s) => s.showAtmosphericFog);
  const showDynamicLights = useGameStore((s) => s.showDynamicLights);
  const showVistaBackdrop = useGameStore((s) => s.showVistaBackdrop);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);

  const currentMeta = SECTOR_META[selectedIdx];
  const currentLevelCfg = LEVELS[selectedIdx] ?? LEVELS[0];
  const ringText = `LAUNCH SECTOR ${currentMeta.num} · ${currentMeta.name.toUpperCase()} · `.replace(
    / /g,
    "\u00a0 "
  );

  const triggerLaunch = () => {
    if (launchingTitle) return;
    soundSystem.playTerminalOpen();
    setLaunchingTitle(`Sector ${currentMeta.num} · ${currentMeta.name}`);
    setTimeout(() => {
      startLevel(selectedIdx + 1, false);
      router.push("/game");
    }, 650);
  };

  const triggerKeyVisual = (id: string) => {
    soundSystem.playClick();
    setHitKeyId(id);
    if (id === "v") {
      toggleCameraMode();
    }
    setTimeout(() => {
      setHitKeyId((prev) => (prev === id ? null : prev));
    }, 180);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const matched = KEY_ITEMS.find((item) => item.keys.includes(k));
      if (matched) {
        if (k === " " && e.target === document.body) {
          e.preventDefault();
        }
        setHitKeyId(matched.id);
        if (k === "v") {
          useGameStore.getState().toggleCameraMode();
          soundSystem.playClick();
        }
        setTimeout(() => {
          setHitKeyId((prev) => (prev === matched.id ? null : prev));
        }, 180);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const viewLabel = cameraMode === "first_person" ? "1st Person" : "3rd Person";
  const viewShort = cameraMode === "first_person" ? "1st" : "3rd";
  const gpuLabel =
    graphicsQuality.charAt(0).toUpperCase() + graphicsQuality.slice(1);

  return (
    <div className="manifest-root">
      {/* ---------- HERO ---------- */}
      <section className="m-hero" id="briefing">
        <svg
          className="m-arcs"
          viewBox="0 0 400 400"
          fill="none"
          stroke="#00f0ff"
          strokeOpacity=".45"
          aria-hidden="true"
        >
          <circle cx="200" cy="200" r="190" />
          <circle cx="200" cy="200" r="140" strokeDasharray="3 7" />
          <circle cx="200" cy="200" r="90" stroke="#a855f7" />
          <circle cx="330" cy="92" r="7" fill="#00f0ff" stroke="none" />
        </svg>

        <header className="m-header">
          <div className="m-brand">
            <b>Orbital Uplink // Zero Protocol 2089</b>
            <span>Deep-space relay: SAT-09 online</span>
          </div>
          <div className="m-chips">
            <span>
              View: <b>{viewLabel}</b>
            </span>
            <span>
              Sectors: <b>05 Active</b>
            </span>
            <span>
              GPU: <b>{gpuLabel}</b>
            </span>
          </div>
        </header>

        <div className="m-hero-main">
          <div>
            <div className="m-tag">Deep-space cyber-infiltration // 3D engine</div>
            <h1>
              Hack the <em>Mainframe</em>
            </h1>
            <div className="m-sub">
              <span>Break the code</span>
              <span>Bypass the orbital grid</span>
              <span>Seize Nexus control</span>
            </div>
            <nav className="m-nav" aria-label="Sections">
              <a href="#briefing">Briefing</a>
              <a href="#map">Star Map</a>
              <a href="#systems">Systems</a>
              <a href="#dossier">Dossier</a>
              <a href="#controls">Controls</a>
            </nav>
          </div>

          <button
            className="m-badge"
            id="launch"
            type="button"
            onClick={triggerLaunch}
            aria-label={`Launch Sector ${currentMeta.num}, drop in`}
          >
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path
                  id="m-ring"
                  d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
                />
              </defs>
              <text>
                <textPath
                  href="#m-ring"
                  textLength="498"
                  lengthAdjust="spacing"
                >
                  {ringText}
                </textPath>
              </text>
            </svg>
            <span className="m-core">
              [Drop
              <br />
              in]
            </span>
          </button>
        </div>

        <div className="m-foot-strip">
          <span>Scroll for the star map</span>
          <span>Zero · Oracle · Sentinel</span>
        </div>
      </section>

      {/* ---------- SECTORS / STAR MAP ---------- */}
      <section className="m-sectors" id="map">
        <h2 className="m-h2">Star Map</h2>
        <div className="m-strip" role="tablist" aria-label="Sectors">
          {SECTOR_META.map((sec, i) => (
            <button
              key={sec.num}
              type="button"
              role="tab"
              aria-selected={selectedIdx === i}
              onClick={() => {
                soundSystem.playClick();
                setSelectedIdx(i);
              }}
            >
              <span className="m-num">{sec.num}</span>
              <span className="m-nm">{sec.name}</span>
            </button>
          ))}
        </div>

        <div className="m-brief" aria-live="polite">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={currentLevelCfg.imageUrl}
              alt={currentMeta.name}
              className="h-24 w-40 shrink-0 rounded-xl border-2 border-[#02050e] object-cover shadow-lg"
            />
            <div>
              <p>{currentMeta.brief}</p>
              <small>{currentMeta.meta}</small>
            </div>
          </div>

          <button className="m-go" type="button" onClick={triggerLaunch}>
            Launch Sector {currentMeta.num}
          </button>
        </div>
      </section>

      {/* ---------- SYSTEMS + DOSSIER ---------- */}
      <section className="m-light" id="systems">
        <div className="m-systems">
          <h2 className="m-h2">Flight &amp; Camera Deck</h2>

          {/* 1P / 3P Segmented Toggle */}
          <div className="m-seg" role="group" aria-label="View">
            <button
              type="button"
              aria-pressed={cameraMode === "first_person"}
              onClick={() => {
                soundSystem.playClick();
                updateSettings({ cameraMode: "first_person" });
              }}
            >
              1st Person
            </button>
            <button
              type="button"
              aria-pressed={cameraMode === "third_person"}
              onClick={() => {
                soundSystem.playClick();
                updateSettings({ cameraMode: "third_person" });
              }}
            >
              3rd Person
            </button>
          </div>

          <div className="m-stats">
            <div>
              <span className="m-big">{viewShort}</span>
              <small>View</small>
            </div>
            <div>
              <span className="m-big">05</span>
              <small>Sectors active</small>
            </div>
            <div>
              <span className="m-big">{gpuLabel}</span>
              <small>GPU</small>
            </div>
          </div>

          {/* Interactive Graphics & Engine Controls */}
          <div className="mt-2 max-w-[540px] space-y-4 rounded-2xl border border-cyan-500/25 bg-[#0b1428] p-5 text-xs">
            <div>
              <span className="mb-2 block font-bold tracking-wider text-cyan-300">
                MOBILE TOUCH CONTROLS (JOYSTICK + TOUCH LOOK)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["auto", "on", "off"] as TouchControlsMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      soundSystem.playClick();
                      updateSettings({ touchControls: mode });
                    }}
                    className={`cursor-pointer rounded-lg border py-2 font-bold uppercase transition ${
                      touchControls === mode
                        ? "border-cyan-400 bg-cyan-500/25 text-cyan-200"
                        : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block font-bold tracking-wider text-cyan-300">
                GRAPHICS QUALITY PRESET
              </span>
              <div className="grid grid-cols-4 gap-2">
                {(["low", "medium", "high", "ultra"] as GraphicsQuality[]).map(
                  (q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        soundSystem.playClick();
                        updateSettings({ graphicsQuality: q });
                      }}
                      className={`cursor-pointer rounded-lg border py-2 font-bold uppercase transition ${
                        graphicsQuality === q
                          ? "border-cyan-400 bg-cyan-500/25 text-cyan-200"
                          : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                      }`}
                    >
                      {q}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-slate-300">
                <span className="font-bold tracking-wider">
                  MOUSE SENSITIVITY
                </span>
                <span className="font-bold text-cyan-300">
                  {mouseSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.2"
                step="0.1"
                value={mouseSensitivity}
                onChange={(e) =>
                  updateSettings({
                    mouseSensitivity: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => {
                  soundSystem.playClick();
                  updateSettings({ showAtmosphericFog: !showAtmosphericFog });
                }}
                className={`cursor-pointer rounded-lg border py-2 font-semibold ${
                  showAtmosphericFog
                    ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-200"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                FOG: {showAtmosphericFog ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundSystem.playClick();
                  updateSettings({ showDynamicLights: !showDynamicLights });
                }}
                className={`cursor-pointer rounded-lg border py-2 font-semibold ${
                  showDynamicLights
                    ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-200"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                LIGHTS: {showDynamicLights ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundSystem.playClick();
                  updateSettings({ showVistaBackdrop: !showVistaBackdrop });
                }}
                className={`cursor-pointer rounded-lg border py-2 font-semibold ${
                  showVistaBackdrop
                    ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-200"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                VISTAS: {showVistaBackdrop ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  soundSystem.setEnabled(next);
                  updateSettings({ soundEnabled: next });
                }}
                className={`cursor-pointer rounded-lg border py-2 font-semibold ${
                  soundEnabled
                    ? "border-emerald-400/60 bg-emerald-950/50 text-emerald-300"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                AUDIO: {soundEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </div>

        <div className="m-dossier" id="dossier">
          <h2 className="m-h2">Orbital Command Dossier</h2>
          <p>
            Built 100% offline-capable with Next.js App Router, TypeScript,
            Three.js, React Three Fiber, Drei, Zustand, Tailwind CSS, procedural
            PBR textures, and a zero-dependency Web Audio synth engine.
          </p>
          <dl>
            <div>
              <dt>Operative codename</dt>
              <dd>Zero (1P / 3P Toggleable)</dd>
            </div>
            <div>
              <dt>AI co-pilot</dt>
              <dd>Oracle</dd>
            </div>
            <div>
              <dt>Adversary</dt>
              <dd>Nexus Orbital Mainframe // Sentinel</dd>
            </div>
            <div>
              <dt>Puzzle control</dt>
              <dd>Touch / Mouse Solve · Keyboard 0-9 Data Entry</dd>
            </div>
            <div>
              <dt>Mobile play</dt>
              <dd>Dual-Thumb Virtual Joystick + Touch Look</dd>
            </div>
            <div>
              <dt>Sectors</dt>
              <dd>5 Themed 3D Levels</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ---------- CONTROLS ---------- */}
      <section className="m-controls" id="controls">
        <h2 className="m-h2">Operative Controls</h2>
        <div className="m-keys">
          {KEY_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => triggerKeyVisual(item.id)}
              className={`m-key ${hitKeyId === item.id ? "hit" : ""}`}
            >
              <kbd>{item.label}</kbd>
              <span>{item.action}</span>
            </button>
          ))}
        </div>
        <div className="m-legal flex flex-wrap items-center justify-between gap-3 border-t border-cyan-500/20 pt-6">
          <span>
            Orbital Uplink // Zero Protocol 2089 · Deep-space relay: SAT-09 online
          </span>
          <span className="text-slate-300">
            Created &amp; Developed by{" "}
            <strong className="text-[#00f0ff]">Divyansh Sharma</strong>
          </span>
        </div>
      </section>

      {/* Circular Wipe Launch Toast */}
      <div
        className={`m-toast ${launchingTitle ? "on" : ""}`}
        role="status"
        aria-live="polite"
      >
        <div>
          <span>{launchingTitle ?? ""}</span>
          <small>Entering the grid…</small>
        </div>
      </div>
    </div>
  );
}
