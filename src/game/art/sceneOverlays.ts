import type { GitHubContributionDay, RoomId, TimeOfDay } from '../../types';
import { ROOM_ZONES, SWING_PIVOT, type InteractiveProp } from '../houseLayout';
import { WORKSHOP_HEATMAP_RECT, drawGlow, px } from './primitives';

/**
 * Subtle animated lamp/lantern flicker pulses tuned to each pre-rendered
 * pixel scene (exterior-day/dusk/night.webp & interior-day/dusk/night.webp).
 * No flat screen wash — the baked scene variants already switch skies,
 * window glass reflections, and unlit vs lit lanterns!
 */
export function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  scene: 'outside' | 'inside',
  time: number,
) {
  if (timeOfDay === 'day') return;

  const flicker = 0.88 + 0.12 * Math.sin(time * 6.2);
  const strength = timeOfDay === 'night' ? 0.22 * flicker : 0.08 * flicker;

  if (scene === 'outside') {
    // Soft living candlelight breath across all 3 oak tree lanterns, treehouse, porch sconces & path bollards
    drawGlow(ctx, 26, 230, 22, '255, 200, 108', strength);
    drawGlow(ctx, 100, 232, 20, '255, 200, 108', strength * 0.95);
    drawGlow(ctx, 128, 226, 22, '255, 200, 108', strength);
    drawGlow(ctx, 272, 230, 22, '255, 196, 102', strength * 1.1);
    drawGlow(ctx, 368, 230, 22, '255, 196, 102', strength * 1.1);
    drawGlow(ctx, 229, 336, 18, '255, 196, 102', strength * 0.9);
    drawGlow(ctx, 411, 336, 18, '255, 196, 102', strength * 0.9);
    // Treehouse doorway lantern, porthole & side window breath
    drawGlow(ctx, 591, 192, 16, '255, 204, 114', strength * 1.05);
    drawGlow(ctx, 581, 164, 14, '255, 204, 114', strength * 0.85);
    drawGlow(ctx, 613, 188, 12, '255, 204, 114', strength * 0.8);
    // Subtle tiny green arcade LED blinking inside the treehouse porthole window!
    if (Math.sin(time * 3.8) > 0.2) {
      px(ctx, 581, 164, 1, 1, '#79e09b');
    }
  } else {
    drawGlow(ctx, 158, 263, 30, '255, 204, 114', strength * 0.9);
    drawGlow(ctx, 420, 244, 34, '255, 198, 108', strength * 0.85);
    drawGlow(ctx, 552, 250, 28, '255, 198, 104', strength * 1.05);
    drawGlow(ctx, 328, 168, 24, '255, 202, 112', strength * 0.85);
  }
}

function drawOakSwing(
  ctx: CanvasRenderingContext2D,
  angleRad: number,
  hovered: boolean,
  musicPlaying: boolean,
  time: number,
  timeOfDay: TimeOfDay,
) {
  const { x: px0, y: py0, ropeLength } = SWING_PIVOT;
  const seatX = px0 + Math.sin(angleRad) * ropeLength;
  const seatY = py0 + Math.cos(angleRad) * ropeLength;

  // Lighting-matched palettes so the swing sits natively inside Day, Dusk, and Night!
  const pal =
    timeOfDay === 'day'
      ? {
          outline: '#241710',
          ropeL: '#9e744c',
          ropeR: '#8a6441',
          seatMain: '#94613b',
          seatTop: '#c48d5d',
          seatEdge: '#b87f4f',
          leafDark: '#294d26',
          leafMid: '#487a3d',
          leafHi: '#6ca150',
          knot: '#c29768',
          shadowAlpha: 0.24,
        }
      : timeOfDay === 'night'
        ? {
            outline: '#100d15',
            ropeL: '#594238', // subtle warm bounce from adjacent glowing oak lantern!
            ropeR: '#342934',
            seatMain: '#382a2e',
            seatTop: '#5c4138',
            seatEdge: '#805a3a', // soft amber rim light on lantern-facing left edge
            leafDark: '#0f1b17',
            leafMid: '#1d3028',
            leafHi: '#2a4538',
            knot: '#4d3a3b',
            shadowAlpha: 0.34,
          }
        : {
            outline: '#1b120e',
            ropeL: '#78553b',
            ropeR: '#5e422e',
            seatMain: '#70472e',
            seatTop: '#9c6a47',
            seatEdge: '#8f5e3d',
            leafDark: '#1b3320',
            leafMid: '#315933',
            leafHi: '#4a7a42',
            knot: '#8c6647',
            shadowAlpha: 0.3,
          };

  // Soft grass shadow down on the actual LAWN directly beside the oak trunk!
  ctx.save();
  ctx.fillStyle = `rgba(8, 12, 10, ${pal.shadowAlpha})`;
  ctx.fillRect(Math.round(seatX - 8), 290, 16, 2);
  ctx.fillRect(Math.round(seatX - 6), 289, 12, 1);

  if (hovered) {
    drawGlow(ctx, seatX, seatY, 20, '255, 218, 138', timeOfDay === 'night' ? 0.26 : 0.22);
  }

  // Slender shaded dual cords wrapped cleanly around the oak limb beside the trunk
  const topLX = px0 - 4;
  const topRX = px0 + 4;
  const botLX = seatX - 5;
  const botRX = seatX + 5;

  // Soft dark shadow backing behind cords
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(topLX, py0 + 2);
  ctx.lineTo(botLX, seatY);
  ctx.moveTo(topRX, py0 + 2);
  ctx.lineTo(botRX, seatY);
  ctx.stroke();

  // Left rope (warmer rim facing the nearby oak lantern!)
  ctx.strokeStyle = hovered ? '#d9ab72' : pal.ropeL;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(topLX, py0 + 2);
  ctx.lineTo(botLX, seatY);
  ctx.stroke();

  // Right rope (cool trunk-side cord)
  ctx.strokeStyle = hovered ? '#c7975f' : pal.ropeR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(topRX, py0 + 2);
  ctx.lineTo(botRX, seatY);
  ctx.stroke();

  // Hand-shaded cedar plank seat with knots & warm lantern edge bounce
  ctx.save();
  ctx.translate(seatX, seatY);
  ctx.rotate(-angleRad * 0.85);
  px(ctx, -8, -1, 16, 5, pal.outline);
  px(ctx, -7, 0, 14, 3, hovered ? '#a36e45' : pal.seatMain);
  px(ctx, -7, 0, 14, 1, hovered ? '#d49d6a' : pal.seatTop);
  px(ctx, -7, 0, 3, 3, hovered ? '#dba672' : pal.seatEdge);
  px(ctx, -6, -1, 2, 2, pal.knot);
  px(ctx, 4, -1, 2, 2, pal.knot);
  ctx.restore();

  // Braided rope loops wrapped tightly around the real bare oak branch beside the trunk!
  px(ctx, topLX - 1, py0 - 1, 3, 4, pal.outline);
  px(ctx, topLX, py0, 1, 3, pal.knot);
  px(ctx, topRX - 1, py0 - 1, 3, 4, pal.outline);
  px(ctx, topRX, py0, 1, 3, pal.knot);
  ctx.restore();

  // Subtle floating music note hint every few seconds near the oak swing so visitors discover Jukebox!
  if (musicPlaying) {
    const lift = (time * 16) % 24;
    const nx = Math.round(seatX + Math.sin(time * 3) * 5);
    const ny = Math.round(seatY - 12 - lift);
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, 1 - lift / 24);
    px(ctx, nx, ny, 2, 5, '#ffe08a');
    px(ctx, nx - 2, ny + 4, 3, 2, '#ffe08a');
    px(ctx, nx, ny, 4, 2, '#ffe08a');
    ctx.restore();
  } else if (Math.sin(time * 1.4) > 0.45) {
    const drift = ((time * 7) % 10);
    const nx = Math.round(seatX + 9);
    const ny = Math.round(seatY - 12 - drift);
    ctx.save();
    ctx.globalAlpha = 0.55 - drift * 0.035;
    px(ctx, nx, ny, 1, 4, '#ffe5a3');
    px(ctx, nx - 1, ny + 3, 2, 1, '#ffe5a3');
    px(ctx, nx, ny, 3, 1, '#ffe5a3');
    ctx.restore();
  }
}

function drawGoldenSunflower(ctx: CanvasRenderingContext2D, time: number) {
  const sway = Math.round(Math.sin(time * 2.2) * 0.6);
  const bx = 184;
  // Stem & leaves
  px(ctx, bx, 260, 2, 16, '#2f6e36');
  px(ctx, bx - 4, 267, 4, 2, '#4f9c4e');
  px(ctx, bx + 2, 265, 4, 2, '#4f9c4e');
  // Radiant golden bloom petals
  const hx = bx + sway;
  const hy = 256;
  drawGlow(ctx, hx + 1, hy + 1, 14, '255, 224, 102', 0.25 + 0.08 * Math.sin(time * 4));
  px(ctx, hx - 4, hy - 3, 10, 8, '#ffcf4d');
  px(ctx, hx - 3, hy - 4, 8, 10, '#ffe378');
  px(ctx, hx - 2, hy - 1, 6, 4, '#6e3e1f');
  px(ctx, hx - 1, hy, 4, 2, '#8f552b');
  px(ctx, hx, hy, 1, 1, '#f2c15a');
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  phase: number,
) {
  const flap = Math.sin(phase) > 0 ? 1 : 0;
  const bx = Math.round(x);
  const by = Math.round(y);
  px(ctx, bx, by, 1, 2, '#2a1c19');
  if (flap) {
    px(ctx, bx - 2, by - 1, 2, 2, color);
    px(ctx, bx + 1, by - 1, 2, 2, color);
  } else {
    px(ctx, bx - 1, by, 1, 1, color);
    px(ctx, bx + 1, by, 1, 1, color);
  }
}

export const SHOOTING_STAR_DURATION = 1.45;

/** Clip canvas drawing to the open sky above the exterior house roofline, chimney & pine tip. */
function clipExteriorSky(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(640, 0);
  ctx.lineTo(640, 100);
  ctx.lineTo(605, 100);
  ctx.lineTo(591, 70);
  ctx.lineTo(572, 126);
  ctx.lineTo(472, 142);
  ctx.lineTo(466, 126);
  ctx.lineTo(458, 100);
  ctx.lineTo(450, 66.5);
  ctx.lineTo(232, 66.5);
  ctx.lineTo(232, 45.5);
  ctx.lineTo(201, 45.5);
  ctx.lineTo(201, 66.5);
  ctx.lineTo(188, 66.5);
  ctx.lineTo(166, 142);
  ctx.lineTo(0, 142);
  ctx.closePath();
  ctx.clip();
}

/** Animated overlays on top of the bespoke exterior cottage artwork. */
export function drawExteriorOverlay(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  time: number,
  doorOpenProgress: number,
  hoveredPropId: string | null,
  gardenWaterCount: number,
  birdChirpTimer: number,
  swingAngle: number,
  musicPlaying: boolean,
  shootingStarTimer: number,
) {
  drawLightingOverlay(ctx, timeOfDay, 'outside', time);

  // Subtle twinkling stars at dusk & stronger crisp field at night
  if (timeOfDay !== 'day') {
    const baseAlpha = timeOfDay === 'night' ? 0.92 : 0.65;
    const stars = [
      [42, 18], [96, 30], [164, 14], [268, 16], [364, 12], [442, 22],
      [496, 38], [516, 18], [588, 34], [612, 14], [58, 56], [472, 62],
    ];
    for (let i = 0; i < stars.length; i += 1) {
      const [sx, sy] = stars[i];
      const a = baseAlpha * (0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * 2.3 + i * 1.9)));
      ctx.fillStyle = `rgba(248, 248, 255, ${a.toFixed(2)})`;
      ctx.fillRect(
        sx,
        sy,
        timeOfDay === 'night' && i % 3 === 0 ? 2 : 1,
        timeOfDay === 'night' && i % 3 === 0 ? 2 : 1,
      );
    }
    // Special clickable wishing star shines extra bright ONLY at Night!
    if (timeOfDay === 'night') {
      const sGlow = 0.45 + 0.35 * Math.sin(time * 4.2);
      drawGlow(ctx, 165, 15, 12, '170, 214, 255', sGlow);
      px(ctx, 165, 12, 1, 7, '#eef6ff');
      px(ctx, 162, 15, 7, 1, '#eef6ff');
      px(ctx, 164, 14, 3, 3, '#ffffff');
    }
  }

  // Shooting star streak Easter egg — clipped to sky so it passes BEHIND the house roof & chimney
  if (shootingStarTimer > 0) {
    const p = Math.max(0, Math.min(1, 1 - shootingStarTimer / SHOOTING_STAR_DURATION));
    const dx = 350;
    const dy = 98;
    const len = Math.hypot(dx, dy);
    const tailLen = 46;
    const sx = 165 + p * dx;
    const sy = 15 + p * dy;
    const tx = sx - (dx / len) * tailLen;
    const ty = sy - (dy / len) * tailLen;
    const fade = Math.min(1, p * 7) * Math.min(1, (1 - p) * 4.5);

    ctx.save();
    clipExteriorSky(ctx);
    ctx.globalAlpha = fade;
    const grad = ctx.createLinearGradient(sx, sy, tx, ty);
    grad.addColorStop(0, 'rgba(255, 250, 224, 0.96)');
    grad.addColorStop(0.45, 'rgba(204, 228, 255, 0.55)');
    grad.addColorStop(1, 'rgba(158, 203, 255, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    drawGlow(ctx, sx, sy, 8, '220, 238, 255', 0.42);
    px(ctx, sx - 1, sy - 1, 3, 3, '#ffffff');
    ctx.restore();
  }

  // Soft radial hover glow on sun/moon or hanging oak lanterns (no square debug box!)
  if (hoveredPropId === 'outside-window') {
    drawGlow(ctx, 537, 110, 32, timeOfDay === 'night' ? '210, 228, 255' : '255, 228, 148', 0.36);
  } else if (hoveredPropId === 'oak-lantern-left') {
    drawGlow(ctx, 26, 230, 26, '255, 214, 126', 0.38);
  } else if (hoveredPropId === 'oak-lantern-mid') {
    drawGlow(ctx, 100, 232, 24, '255, 214, 126', 0.38);
  } else if (hoveredPropId === 'oak-lantern') {
    drawGlow(ctx, 128, 226, 26, '255, 214, 126', 0.38);
  }

  // Animated Wooden Rope Swing hanging from the right oak branch (Music Player!)
  drawOakSwing(
    ctx,
    swingAngle,
    hoveredPropId === 'oak-swing',
    musicPlaying,
    time,
    timeOfDay,
  );

  // Persistent fresh blossoms & morning dew when visitor waters the garden!
  if (gardenWaterCount >= 1) {
    const blossoms: [number, number, string][] = [
      [158, 272, '#ff9cb8'],
      [164, 281, '#ffe082'],
      [172, 269, '#f7f3ff'],
      [179, 286, '#ff9cb8'],
      [187, 274, '#ffdf78'],
      [195, 267, '#c7a4ff'],
      [201, 282, '#ff9cb8'],
      [209, 273, '#fff6dc'],
      [160, 288, '#c7a4ff'],
      [192, 289, '#ffe082'],
    ];
    for (let i = 0; i < blossoms.length; i += 1) {
      const [fx, fy, col] = blossoms[i];
      px(ctx, fx, fy, 2, 2, col);
      px(ctx, fx + 1, fy + 1, 1, 1, '#fff8ea');
    }
    const dew = Math.sin(time * 5) > 0.4;
    if (dew) {
      px(ctx, 176, 278, 1, 1, '#bfe6ff');
      px(ctx, 205, 279, 1, 1, '#bfe6ff');
    }
  }
  // Secret Golden Pixel Sunflower Easter egg after watering 3 times!
  if (gardenWaterCount >= 3) {
    drawGoldenSunflower(ctx, time);
  }

  // Cheerful pixel robin perched on the right cedar fence picket
  const birdHop = birdChirpTimer > 0 ? Math.round(Math.abs(Math.sin(birdChirpTimer * 18)) * 3) : 0;
  const birdX = 502;
  const birdY = 250 - birdHop;
  px(ctx, birdX - 2, birdY + 1, 6, 4, '#241a1d');
  px(ctx, birdX - 1, birdY + 1, 4, 3, '#4c6582'); // blue-slate wing/back
  px(ctx, birdX, birdY + 3, 3, 2, '#e37e52'); // warm robin breast
  px(ctx, birdX - 2, birdY, 3, 3, '#4c6582');
  px(ctx, birdX - 3, birdY + 1, 1, 1, '#f2c15a'); // beak
  px(ctx, birdX - 1, birdY + 1, 1, 1, '#120f17'); // eye
  if (birdChirpTimer > 0) {
    const ny = Math.round(birdY - 8 - (1.2 - birdChirpTimer) * 5);
    px(ctx, birdX + 5, ny, 2, 4, '#ffe08a');
    px(ctx, birdX + 3, ny + 3, 3, 2, '#ffe08a');
    px(ctx, birdX + 5, ny, 4, 1, '#ffe08a');
  }

  // Fluttering butterflies in the yard during Day & Dusk
  if (timeOfDay !== 'night') {
    drawButterfly(
      ctx,
      180 + Math.sin(time * 0.9) * 18,
      258 + Math.cos(time * 1.8) * 6,
      '#ffd18a',
      time * 16,
    );
    drawButterfly(
      ctx,
      496 + Math.cos(time * 0.7) * 22,
      292 + Math.sin(time * 1.5) * 5,
      '#a8d9ff',
      time * 14 + 1.4,
    );
  }

  // Warm swinging door reveal & golden light spill right over the cottage doorway
  if (doorOpenProgress > 0.03) {
    const p = doorOpenProgress;
    ctx.save();
    ctx.fillStyle = '#1c110d';
    ctx.fillRect(302, 220, 36, 62);
    ctx.fillStyle = `rgba(255, 214, 128, ${Math.min(0.95, 0.35 + p * 0.65)})`;
    ctx.fillRect(304, 222, 32, 60);
    ctx.globalAlpha = (timeOfDay === 'day' ? 0.16 : 0.36) * p;
    ctx.fillStyle = '#ffdfa0';
    ctx.beginPath();
    ctx.moveTo(302, 282);
    ctx.lineTo(338, 282);
    ctx.lineTo(368, 342);
    ctx.lineTo(272, 342);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const doorW = Math.max(3, Math.round(32 * (1 - p * 0.8)));
    const skewY = Math.round(p * 6);
    ctx.save();
    ctx.fillStyle = '#6e4229';
    ctx.beginPath();
    ctx.moveTo(303, 221);
    ctx.lineTo(303 + doorW, 221 + skewY);
    ctx.lineTo(303 + doorW, 282 - skewY);
    ctx.lineTo(303, 282);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Crisp live WELCOME label & pulsing amber rim right on the woven doormat
  const matHovered = hoveredPropId === 'enter-doormat' || hoveredPropId === 'enter-door';
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  ctx.save();
  ctx.strokeStyle = matHovered
    ? '#ffe6a8'
    : `rgba(255, 200, 118, ${(0.45 + pulse * 0.45).toFixed(2)})`;
  ctx.lineWidth = 1;
  ctx.strokeRect(291.5, 293.5, 57, 12);

  ctx.font = 'bold 6px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(26, 15, 10, 0.72)';
  ctx.fillText('WELCOME', 320.5, 300.5);
  ctx.fillStyle = matHovered ? '#fff8e6' : '#f5e2ba';
  ctx.fillText('WELCOME', 320, 300);
  ctx.restore();

  // Gentle bouncing golden pointer arrow tucked neatly above doormat edge
  if (doorOpenProgress < 0.04) {
    const bob = Math.round(Math.sin(time * 4.5) * 2);
    const ay = 281 + bob;
    px(ctx, 316, ay, 9, 1, '#1a1110');
    px(ctx, 317, ay + 1, 7, 1, '#ffd988');
    px(ctx, 318, ay + 2, 5, 1, '#f7b963');
    px(ctx, 319, ay + 3, 3, 1, '#e8944f');
    px(ctx, 320, ay + 4, 1, 1, '#e8944f');
  }
}

/** Crisp wooden & brass-riveted room nameplates mounted inside every room. */
export function drawRoomPlates(
  ctx: CanvasRenderingContext2D,
  currentRoom: RoomId | null,
  hoveredPropId: string | null,
) {
  ctx.save();
  ctx.font = 'bold 6.5px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const room of ROOM_ZONES) {
    const isCurrent = currentRoom === room.id;
    const isHovered = hoveredPropId === `plate-${room.id}`;
    const { plateX: x, plateY: y, plateW: w, plateH: h } = room;

    px(ctx, x + 1, y + 1, w, h, 'rgba(8, 6, 14, 0.72)');
    const borderCol = isHovered ? '#ffe09c' : isCurrent ? room.plateAccent : '#b88b54';
    px(ctx, x, y, w, h, borderCol);
    px(ctx, x + 1, y + 1, w - 2, h - 2, isHovered ? '#2c2238' : '#181421');
    px(ctx, x + 2, y + 1, w - 4, 1, room.plateAccent);
    px(ctx, x + 2, y + 2, 1, 1, '#f0cc84');
    px(ctx, x + w - 3, y + 2, 1, 1, '#f0cc84');
    px(ctx, x + 2, y + h - 3, 1, 1, '#f0cc84');
    px(ctx, x + w - 3, y + h - 3, 1, 1, '#f0cc84');

    ctx.fillStyle = isHovered || isCurrent ? '#fff8ea' : '#f2e8d8';
    ctx.fillText(room.plateText, Math.round(x + w / 2), Math.round(y + h / 2 + 0.5));
  }

  ctx.restore();
}

/** Animated interactive overlays layered straight onto interior scene variant. */
export function drawInteriorOverlay(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  contributions: GitHubContributionDay[],
  contributionsLive: boolean,
  time: number,
  audioOn: boolean,
  mailboxOpen: boolean,
  currentRoom: RoomId | null,
  hoveredPropId: string | null,
  includePlates = true,
) {
  drawLightingOverlay(ctx, timeOfDay, 'inside', time);

  // Subtle twinkling night stars outside the cutaway roof
  if (timeOfDay === 'night') {
    const stars = [
      [24, 22], [116, 14], [248, 18], [388, 12], [536, 26], [598, 18], [614, 72], [568, 108],
    ];
    for (let i = 0; i < stars.length; i += 1) {
      const [sx, sy] = stars[i];
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.1 + i * 1.7));
      ctx.fillStyle = `rgba(244, 246, 255, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  // 1. Live Real GitHub Contribution Heatmap centered cleanly INSIDE the chalkboard slate
  const hm = WORKSHOP_HEATMAP_RECT;
  if (contributionsLive && contributions.length > 0) {
    const levelColors = ['#2d3540', '#385e47', '#4e8863', '#68b381', '#94deaa'];
    const cols = 18;
    const rows = 7;
    const slice = contributions.slice(-(cols * rows));
    const cell = 2;
    const gap = 1;
    const gridW = cols * (cell + gap) - gap;
    const gridH = rows * (cell + gap) - gap;
    const gx = Math.round(hm.x + (hm.w - gridW) / 2);
    const gy = Math.round(hm.y + (hm.h - gridH) / 2);
    for (let col = 0; col < cols; col += 1) {
      for (let row = 0; row < rows; row += 1) {
        const lvl = slice[col * rows + row]?.level ?? 0;
        px(ctx, gx + col * (cell + gap), gy + row * (cell + gap), cell, cell, levelColors[lvl]);
      }
    }
  } else {
    ctx.save();
    ctx.font = 'bold 5px "Silkscreen", monospace';
    ctx.fillStyle = '#c8c2d4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GITHUB', hm.x + hm.w / 2, hm.y + hm.h / 2 - 4);
    ctx.fillStyle = '#e8944f';
    ctx.fillText('OFFLINE', hm.x + hm.w / 2, hm.y + hm.h / 2 + 4);
    ctx.restore();
  }

  // 2. Animated sleeping tabby cat curled right on the Living Room patterned rug
  const breathe = Math.sin(time * 2.2) > 0.35 ? 1 : 0;
  px(ctx, 166, 309, 20, 2, 'rgba(12, 8, 18, 0.4)');
  px(ctx, 167, 303 - breathe, 15, 7 + breathe, '#d68c4d');
  px(ctx, 169, 302 - breathe, 11, 3, '#edb072');
  px(ctx, 171, 302 - breathe, 2, 3, '#965128');
  px(ctx, 175, 302 - breathe, 2, 3, '#965128');
  px(ctx, 179, 300 - breathe, 6, 6, '#edb072');
  px(ctx, 179, 298 - breathe, 2, 2, '#d68c4d');
  px(ctx, 183, 298 - breathe, 2, 2, '#d68c4d');
  px(ctx, 182, 303 - breathe, 2, 1, '#3b241d');
  const tailFlick = Math.sin(time * 3.1) > 0.55 ? -1 : 0;
  px(ctx, 164, 306 + tailFlick, 3, 2, '#d68c4d');

  // 3. Record player glowing LED & floating music note when music is active
  px(ctx, 304, 286, 2, 2, audioOn ? '#79b88b' : '#4a4559');
  if (audioOn) {
    const ny = Math.round(268 - ((time * 14) % 14));
    px(ctx, 308, ny, 2, 5, '#ffd480');
    px(ctx, 306, ny + 4, 3, 2, '#ffd480');
    px(ctx, 308, ny, 4, 2, '#ffd480');
  }

  // 4. Coffee steam wisps rising gently in the Dev Studio
  for (let s = 0; s < 2; s += 1) {
    const lift = Math.floor((time * 8 + s * 6) % 11);
    const sway = Math.round(Math.sin(time * 4 + s * 2) * 1);
    ctx.fillStyle = `rgba(255, 248, 236, ${(0.58 - lift / 20).toFixed(2)})`;
    ctx.fillRect(450 + s * 3 + sway, 275 - lift, 1, 2);
  }

  // 5. Dev Studio server rack blinking status LEDs
  for (let i = 0; i < 3; i += 1) {
    const on = Math.sin(time * 5 + i * 2.1) > 0;
    px(ctx, 469 + i * 3, 286, 1, 1, on ? '#79b88b' : '#e8944f');
    px(ctx, 469 + i * 3, 293, 1, 1, !on ? '#79b88b' : '#4f6d59');
  }

  // 6. Gallery golden trophy sparkle
  if (Math.sin(time * 4.5) > 0.35) {
    px(ctx, 502, 160, 1, 5, '#fff5c8');
    px(ctx, 500, 162, 5, 1, '#fff5c8');
  }

  // 7. Open-contact mailbox indicator glow
  if (mailboxOpen) {
    drawGlow(ctx, 619, 286, 18, '240, 118, 92', 0.45);
  }

  // 8. Mounted brass-riveted room nameplates (drawn on top UI layer when WebGL shaders are active)
  if (includePlates) {
    drawRoomPlates(ctx, currentRoom, hoveredPropId);
  }
}

/**
 * Cozy indie-RPG hover feedback (no harsh debug bounding boxes!):
 * - Organic outdoor elements use a soft warm glow halo + tiny bouncing caret
 * - Framed/structured props use delicate 4px brass L-corner brackets
 */
export function drawPropHighlight(
  ctx: CanvasRenderingContext2D,
  prop: InteractiveProp,
  time: number,
) {
  ctx.save();
  const bounce = Math.round(Math.sin(time * 5.2) * 1.6);

  const organic =
    prop.kind === 'oak-swing' ||
    prop.kind === 'treehouse' ||
    prop.kind === 'flower-bed' ||
    prop.kind === 'garden-postcard' ||
    prop.kind === 'fence-bird';

  if (organic) {
    // Focal glow sits directly on the natural cue (swing seat, treehouse balcony, bush, robin, mailbox)
    const cx =
      prop.kind === 'oak-swing'
        ? SWING_PIVOT.x
        : prop.kind === 'treehouse'
          ? 584
          : Math.round(prop.x + prop.w / 2);
    const cy =
      prop.kind === 'treehouse'
        ? 188
        : prop.kind === 'oak-swing'
          ? 250
          : Math.round(prop.y + prop.h / 2);
    const radius =
      prop.kind === 'treehouse' ? 38 : prop.kind === 'flower-bed' ? 30 : prop.kind === 'fence-bird' ? 14 : 22;
    drawGlow(ctx, cx, cy, radius, '255, 218, 138', 0.28 + 0.08 * Math.sin(time * 6));

    const ay =
      prop.kind === 'treehouse'
        ? 142 + bounce
        : prop.kind === 'oak-swing'
          ? 234 + bounce
          : Math.round(prop.y - 6 + bounce);
    px(ctx, cx - 3, ay, 7, 1, '#1a1110');
    px(ctx, cx - 2, ay + 1, 5, 1, '#ffd988');
    px(ctx, cx - 1, ay + 2, 3, 1, '#f2b05e');
    px(ctx, cx, ay + 3, 1, 1, '#e8944f');
    ctx.restore();
    return;
  }

  // Delicate brass L-corner reticle for framed/indoor props
  const x = Math.round(prop.x) - 1;
  const y = Math.round(prop.y) - 1;
  const w = Math.round(prop.w) + 2;
  const h = Math.round(prop.h) + 2;
  const arm = Math.max(4, Math.min(7, Math.floor(Math.min(w, h) * 0.28)));
  const col = '#ffe09c';

  // Top-left
  px(ctx, x, y, arm, 1, col);
  px(ctx, x, y, 1, arm, col);
  // Top-right
  px(ctx, x + w - arm, y, arm, 1, col);
  px(ctx, x + w - 1, y, 1, arm, col);
  // Bottom-left
  px(ctx, x, y + h - 1, arm, 1, col);
  px(ctx, x, y + h - arm, 1, arm, col);
  // Bottom-right
  px(ctx, x + w - arm, y + h - 1, arm, 1, col);
  px(ctx, x + w - 1, y + h - arm, 1, arm, col);

  const mx = Math.round(prop.x + prop.w / 2);
  const ay = Math.round(prop.y - 7 + bounce);
  px(ctx, mx - 2, ay, 5, 1, '#ffd988');
  px(ctx, mx - 1, ay + 1, 3, 1, '#f2b05e');
  px(ctx, mx, ay + 2, 1, 1, '#e8944f');
  ctx.restore();
}
