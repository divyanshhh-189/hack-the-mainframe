import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates an industrial metal-grate floor texture with neon accent lines.
 */
export function getMetalGrateTexture(accentHex: string): THREE.CanvasTexture {
  const key = `grate-${accentHex}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, 256, 256);

  // Grating grid holes
  ctx.fillStyle = "#04070e";
  for (let y = 16; y < 240; y += 20) {
    for (let x = 16; x < 240; x += 20) {
      ctx.fillRect(x, y, 12, 12);
    }
  }

  // Panel seams
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);

  // Subtle accent strip along panel edge
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.fillRect(0, 0, 256, 4);
  ctx.fillRect(0, 252, 256, 4);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * Generates a server-rack / cyber-panel wall texture with blinking LED rows.
 */
export function getServerPanelTexture(accentHex: string): THREE.CanvasTexture {
  const key = `panel-${accentHex}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#070c17";
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal server blades
  for (let y = 12; y < 244; y += 24) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(10, y, 236, 18);

    // Status LED dots
    for (let x = 20; x < 230; x += 18) {
      const lit = (x + y) % 3 !== 0;
      ctx.fillStyle = lit ? accentHex : "#1e293b";
      ctx.globalAlpha = lit ? 0.85 : 1;
      ctx.fillRect(x, y + 6, 8, 4);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
