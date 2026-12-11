"use client";

import { useEffect, useState } from "react";
import { detectTouchDevice } from "./mobileInput";
import { useGameStore } from "@/store/gameStore";

export function useTouchMode(): boolean {
  const touchControls = useGameStore((s) => s.touchControls);
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    const update = () => setDetected(detectTouchDevice());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (touchControls === "on") return true;
  if (touchControls === "off") return false;
  return detected;
}
