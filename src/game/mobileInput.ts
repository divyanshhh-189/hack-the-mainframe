// Mutable shared input bridge for high-frequency 60fps mobile joystick & touch-look
// without triggering React/Zustand re-renders on every touchmove frame.

export const mobileInput = {
  moveX: 0, // -1 (left) to +1 (right)
  moveY: 0, // -1 (backward) to +1 (forward)
  sprint: false,
  lookDeltaX: 0,
  lookDeltaY: 0,
  jumpQueued: false,
};

export function detectTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const hasTouch =
    "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0;
  return coarse || (hasTouch && window.innerWidth <= 1024);
}
