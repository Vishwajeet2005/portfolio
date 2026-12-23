import type { TimeOfDay } from '../../types';

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rgb: string,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.42})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(
    Math.round(cx - radius),
    Math.round(cy - radius),
    Math.round(radius * 2),
    Math.round(radius * 2),
  );
}

export interface SkyPalette {
  bands: string[];
  hillFar: string;
  hillNear: string;
  cloudMain: string;
  cloudShade: string;
  grassTop: string;
  grassMid: string;
  soil: string;
  lampStrength: number;
  starAlpha: number;
  windowSky: string;
}

export const SKY_PALETTES: Record<TimeOfDay, SkyPalette> = {
  dusk: {
    bands: ['#191c38', '#252346', '#403057', '#6a3e58', '#a35a55', '#d6895a'],
    hillFar: '#272442',
    hillNear: '#1e2135',
    cloudMain: '#d99a7c',
    cloudShade: '#7d5066',
    grassTop: '#3e6347',
    grassMid: '#2d4937',
    soil: '#302220',
    lampStrength: 0.24,
    starAlpha: 0.7,
    windowSky: '#473359',
  },
  day: {
    bands: ['#4a86bc', '#639dce', '#80b6dc', '#a3cbe7', '#c5dfef', '#e1ecf3'],
    hillFar: '#6b94ad',
    hillNear: '#4a7766',
    cloudMain: '#f5f2eb',
    cloudShade: '#c3d5e4',
    grassTop: '#569452',
    grassMid: '#3d7041',
    soil: '#4c3428',
    lampStrength: 0.08,
    starAlpha: 0,
    windowSky: '#8fc2e3',
  },
  night: {
    bands: ['#0d1022', '#11162e', '#171f3e', '#1e284e', '#26315b', '#2f3d68'],
    hillFar: '#161b33',
    hillNear: '#101526',
    grassTop: '#244035',
    grassMid: '#1a2f28',
    soil: '#211818',
    lampStrength: 0.34,
    starAlpha: 1,
    windowSky: '#161e3e',
    cloudMain: '#2b365a',
    cloudShade: '#1b223d',
  },
};

export function drawDitherBand(
  ctx: CanvasRenderingContext2D,
  y: number,
  color: string,
  width: number,
) {
  ctx.fillStyle = color;
  for (let x = 0; x < width; x += 2) {
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect((x + 1) % width, y + 2, 1, 1);
  }
}

/** Exact dark inner slate bounds of the illustrated interior.webp chalkboard! */
export const WORKSHOP_HEATMAP_RECT = { x: 144, y: 137, w: 58, h: 28 };
export const WORKSHOP_TERMINAL_RECT = { x: 138, y: 172, w: 80, h: 18 };
export const PORCH_PILLAR_RECT = { x: 604, y: 218, w: 8, h: 82 };
