export interface CharacterDrawState {
  x: number;
  y: number; // feet baseline Y
  facing: 1 | -1;
  moving: boolean;
  onStairs: boolean;
  walkTime: number;
  idleTime: number;
  waveTimer: number;
  reducedMotion?: boolean;
}

function px(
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

const CHARACTER_SCALE = 1.38;

/**
 * Handcrafted pixel developer sprite scaled cleanly (~22x39 world px) with:
 * - Crisp dark silhouette outline so it pops cleanly over every wall & wood floor
 * - High-contrast cream sneakers (never disappears into dark walnut floors!)
 * - Proper side-3/4 eyes, hair volume, nose highlight, neck, hood fold & headphones
 * - 4-frame walk cycle AND a dedicated back-view when climbing stairs or the treehouse ladder!
 */
export function drawCharacter(ctx: CanvasRenderingContext2D, state: CharacterDrawState) {
  const cx = Math.round(state.x);
  const cy = Math.round(state.y);

  // Soft grounded elliptical shadow scaled to match larger hero footprint
  ctx.fillStyle = 'rgba(10, 8, 18, 0.48)';
  ctx.fillRect(cx - 10, cy - 1, 20, 3);
  ctx.fillRect(cx - 7, cy - 2, 14, 1);

  const walkPhase = state.moving && !state.reducedMotion ? Math.floor(state.walkTime * 9) % 4 : 0;
  const bob = state.reducedMotion
    ? 0
    : state.moving
      ? walkPhase === 1 || walkPhase === 3
        ? -1
        : 0
      : Math.sin(state.idleTime * 2.6) > 0.78
        ? -1
        : 0;

  const blink = !state.reducedMotion && !state.moving && Math.sin(state.idleTime * 1.1) > 0.975;

  const OUTLINE = '#16111c';
  const HAIR = '#241b29';
  const HAIR_HI = '#47364f';
  const SKIN = '#f0c49e';
  const SKIN_SHADE = '#d9a47e';
  const HOODIE = '#db7346';
  const HOODIE_SHADE = '#ab4c2d';
  const HOODIE_HI = '#eb9263';
  const PANTS = '#283047';
  const PANTS_SHADE = '#1c2233';
  const SHOE_SOLE = '#ebe4d8';
  const SHOE_TOP = '#52403d';
  const HP_BAND = '#2b2538';
  const HP_CUP = '#f5b864';

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(CHARACTER_SCALE, CHARACTER_SCALE);

  if (state.onStairs) {
    // Dedicated BACK-VIEW climbing/descending stairs so stairs read convincingly!
    const stepL = walkPhase === 1 ? -2 : 0;
    const stepR = walkPhase === 3 ? -2 : 0;

    // Legs & high-contrast cream sneakers
    px(ctx, -5, -8 + stepL, 4, 6, OUTLINE);
    px(ctx, -4, -8 + stepL, 2, 4, PANTS_SHADE);
    px(ctx, -4, -3 + stepL, 3, 2, SHOE_TOP);
    px(ctx, -4, -2 + stepL, 3, 1, SHOE_SOLE);

    px(ctx, 1, -8 + stepR, 4, 6, OUTLINE);
    px(ctx, 2, -8 + stepR, 2, 4, PANTS);
    px(ctx, 1, -3 + stepR, 3, 2, SHOE_TOP);
    px(ctx, 1, -2 + stepR, 3, 1, SHOE_SOLE);

    // Backpack outline & canvas body on back!
    px(ctx, -6, -17, 12, 10, OUTLINE);
    px(ctx, -5, -16, 10, 8, HOODIE);
    px(ctx, -4, -15, 8, 7, '#455a6e'); // olive-slate backpack
    px(ctx, -3, -14, 6, 2, '#5e7991'); // flap highlight
    px(ctx, -1, -11, 2, 2, '#f5b864'); // buckle

    // Shoulders & arms
    px(ctx, -7, -15 + stepR, 2, 6, HOODIE_SHADE);
    px(ctx, 5, -15 + stepL, 2, 6, HOODIE);

    // Back of head & tousled hair
    px(ctx, -6, -26, 12, 10, OUTLINE);
    px(ctx, -5, -25, 10, 8, HAIR);
    px(ctx, -4, -24, 8, 2, HAIR_HI);
    px(ctx, -4, -18, 8, 1, SKIN_SHADE); // neck nape
    ctx.restore();
    return;
  }

  if (state.facing === -1) {
    ctx.scale(-1, 1);
  }

  // 4-frame stride offsets
  const lOff = walkPhase === 1 ? -2 : walkPhase === 3 ? 2 : 0;
  const rOff = -lOff;
  const armSwing = walkPhase === 1 ? 2 : walkPhase === 3 ? -2 : 0;

  // Back leg & cream-sole sneaker
  px(ctx, -5 + lOff, -8, 5, 8, OUTLINE);
  px(ctx, -4 + lOff, -7, 3, 4, PANTS_SHADE);
  px(ctx, -4 + lOff, -3, 4, 2, SHOE_TOP);
  px(ctx, -4 + lOff, -1, 4, 1, SHOE_SOLE);

  // Front leg & cream-sole sneaker
  px(ctx, 0 + rOff, -8, 5, 8, OUTLINE);
  px(ctx, 1 + rOff, -7, 3, 4, PANTS);
  px(ctx, 1 + rOff, -3, 4, 2, '#69534e');
  px(ctx, 1 + rOff, -1, 4, 1, '#fffaf0');

  // Back arm
  px(ctx, -7 - armSwing, -16, 3, 7, OUTLINE);
  px(ctx, -6 - armSwing, -15, 2, 4, HOODIE_SHADE);
  px(ctx, -6 - armSwing, -11, 2, 2, SKIN_SHADE);

  // Hoodie torso with crisp silhouette outline
  px(ctx, -6, -17, 12, 10, OUTLINE);
  px(ctx, -5, -16, 10, 8, HOODIE);
  px(ctx, -5, -16, 2, 8, HOODIE_SHADE);
  px(ctx, -2, -16, 6, 3, HOODIE_HI);
  // Kangaroo pocket & cream drawstrings
  px(ctx, -2, -11, 6, 2, HOODIE_SHADE);
  px(ctx, -1, -15, 1, 3, '#f2e8d5');
  px(ctx, 2, -15, 1, 3, '#f2e8d5');
  // Bottom cuff rib
  px(ctx, -5, -8, 10, 1, '#853820');

  // Front arm (waves gently when greeted inside!)
  if (state.waveTimer > 0 && !state.reducedMotion) {
    const wv = Math.sin(state.waveTimer * 16) > 0 ? 0 : 1;
    px(ctx, 4, -22 + wv, 4, 7, OUTLINE);
    px(ctx, 5, -21 + wv, 2, 5, HOODIE);
    px(ctx, 5, -22 + wv, 2, 2, SKIN);
  } else {
    px(ctx, 4 + armSwing, -16, 3, 7, OUTLINE);
    px(ctx, 5 + armSwing, -15, 2, 4, HOODIE);
    px(ctx, 5 + armSwing, -11, 2, 2, SKIN);
  }

  // Headphones resting around neck (signature dev detail!)
  px(ctx, -4, -18, 9, 3, HP_BAND);
  px(ctx, -5, -17, 2, 3, HP_CUP);
  px(ctx, 3, -17, 2, 3, HP_CUP);

  // Neck connector
  px(ctx, -2, -19, 4, 2, SKIN_SHADE);

  // Head silhouette with crisp outline
  px(ctx, -6, -27, 12, 9, OUTLINE);
  px(ctx, -5, -26, 10, 7, SKIN);
  px(ctx, -5, -26, 2, 7, SKIN_SHADE); // back cheek shading
  // Slight side nose bump
  px(ctx, 4, -22, 1, 2, SKIN_SHADE);
  // Subtle ear behind headphones
  px(ctx, -4, -22, 2, 2, SKIN);

  // Clean 3/4 eye placement (one far, one near — no Picasso bug!)
  if (blink) {
    px(ctx, -1, -22, 2, 1, '#241821');
    px(ctx, 3, -22, 1, 1, '#241821');
  } else {
    px(ctx, -1, -23, 2, 2, '#1e1624');
    px(ctx, 3, -23, 1, 2, '#1e1624');
    // Tiny glint
    px(ctx, -1, -23, 1, 1, '#4f4059');
  }
  // Gentle smile pixel
  px(ctx, 1, -20, 2, 1, '#b57b65');

  // Tousled hair volume with crisp outer contour
  px(ctx, -6, -28, 12, 3, OUTLINE);
  px(ctx, -5, -27, 10, 3, HAIR);
  px(ctx, -5, -25, 2, 4, HAIR);
  px(ctx, -3, -29, 7, 2, HAIR);
  px(ctx, -2, -28, 5, 1, HAIR_HI);
  px(ctx, 2, -26, 4, 2, HAIR);

  ctx.restore();
}
