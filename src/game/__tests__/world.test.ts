import { describe, expect, it } from 'vitest';
import {
  ENTRY_DOOR_INSIDE_X,
  FLOOR_0_MAX_X,
  FLOOR_0_MIN_X,
  FLOOR_0_Y,
  FLOOR_1_MAX_X,
  FLOOR_1_MIN_X,
  FLOOR_1_Y,
  INTERACTIVE_PROPS,
  OUTSIDE_MAX_X,
  OUTSIDE_MIN_X,
  OUTSIDE_PROPS,
  ROOM_ZONES,
  STAIR_BOTTOM,
  STAIR_TOP,
  SWING_PIVOT,
  TREEHOUSE_LADDER,
} from '../houseLayout';
import { WORKSHOP_HEATMAP_RECT } from '../art/primitives';
import { BOARD_NOTES } from '../../data/notes';
import { buildPath, clampFloorX } from '../pathfinding';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

describe('house geometry & collision invariants', () => {
  it('keeps room nameplates strictly non-overlapping', () => {
    for (let i = 0; i < ROOM_ZONES.length; i += 1) {
      for (let j = i + 1; j < ROOM_ZONES.length; j += 1) {
        const a = ROOM_ZONES[i];
        const b = ROOM_ZONES[j];
        expect(
          rectsOverlap(
            { x: a.plateX, y: a.plateY, w: a.plateW, h: a.plateH },
            { x: b.plateX, y: b.plateY, w: b.plateW, h: b.plateH },
          ),
          `${a.id} plaque overlaps ${b.id} plaque`,
        ).toBe(false);
      }
    }
  });

  it('keeps the OPEN SOURCE plaque strictly above the Workshop chalkboard heatmap', () => {
    const ws = ROOM_ZONES.find((r) => r.id === 'opensource')!;
    expect(ws.plateY + ws.plateH).toBeLessThan(WORKSHOP_HEATMAP_RECT.y);
  });

  it('keeps the Workshop heatmap inside the illustrated chalkboard dark frame', () => {
    expect(WORKSHOP_HEATMAP_RECT.x).toBeGreaterThanOrEqual(142);
    expect(WORKSHOP_HEATMAP_RECT.x + WORKSHOP_HEATMAP_RECT.w).toBeLessThanOrEqual(203);
    expect(WORKSHOP_HEATMAP_RECT.y).toBeGreaterThanOrEqual(136);
    expect(WORKSHOP_HEATMAP_RECT.y + WORKSHOP_HEATMAP_RECT.h).toBeLessThanOrEqual(166);
  });

  it('keeps the outer garden free of duplicate house room shortcuts and exposes swing & treehouse', () => {
    expect(OUTSIDE_PROPS.filter((p) => p.roomId !== undefined)).toHaveLength(0);
    expect(OUTSIDE_PROPS.some((p) => p.kind === 'oak-swing')).toBe(true);
    expect(OUTSIDE_PROPS.some((p) => p.kind === 'treehouse')).toBe(true);
    expect(SWING_PIVOT.x).toBeGreaterThan(32);
    expect(SWING_PIVOT.x).toBeLessThanOrEqual(56);
    expect(TREEHOUSE_LADDER.x).toBeGreaterThanOrEqual(OUTSIDE_MIN_X);
    expect(TREEHOUSE_LADDER.x).toBeLessThanOrEqual(OUTSIDE_MAX_X);
  });

  it('splits the Gallery wall into 3 non-overlapping frames and wires studio desk to monitor apps', () => {
    const frames = [0, 1, 2].map(
      (i) => INTERACTIVE_PROPS.find((p) => p.id === `experience-frame-${i}`)!,
    );
    const trophy = INTERACTIVE_PROPS.find((p) => p.id === 'trophy')!;
    const plate = INTERACTIVE_PROPS.find((p) => p.id === 'plate-experience')!;
    const coffee = INTERACTIVE_PROPS.find((p) => p.id === 'coffee')!;
    const desk = INTERACTIVE_PROPS.find((p) => p.id === 'studio-desk')!;

    frames.forEach((f, idx) => {
      expect(f).toBeDefined();
      expect(f.kind).toBe('experience-frame');
      expect(f.frameIndex).toBe(idx);
      expect(f.roomId).toBe('experience');
    });
    expect(rectsOverlap(frames[0], frames[1])).toBe(false);
    expect(rectsOverlap(frames[1], frames[2])).toBe(false);
    expect(trophy.roomId).toBe('experience');
    expect(plate.roomId).toBe('experience');
    expect(coffee.label).toBe('Sponsor My Coffee');
    expect(desk.kind).toBe('monitor');
  });

  it('wires the Dev Studio corkboard to Notes & Thoughts with valid unique notes', () => {
    const corkboard = INTERACTIVE_PROPS.find((p) => p.id === 'corkboard')!;
    expect(corkboard.label).toBe('Notes & Thoughts');
    expect(corkboard.roomId).toBeUndefined();
    const ids = new Set(BOARD_NOTES.map((n) => n.id));
    expect(ids.size).toBe(BOARD_NOTES.length);
    expect(BOARD_NOTES.length).toBeGreaterThanOrEqual(5);
    expect(BOARD_NOTES.every((n) => n.body.length > 0 && n.title.length > 0)).toBe(true);
  });

  it('spawns clear of the living-room cat and makes the porch bicycle interactive', () => {
    expect(ENTRY_DOOR_INSIDE_X).toBeGreaterThanOrEqual(210);
    const bike = INTERACTIVE_PROPS.find((p) => p.id === 'porch-bike');
    expect(bike).toBeDefined();
    expect(bike?.kind).toBe('porch-bike');
  });
});

describe('staircase pathfinding', () => {
  it('routes directly across the same floor and clamps out-of-bounds X', () => {
    const path = buildPath(100, 0, 9999, 0);
    expect(path).toEqual([
      { x: FLOOR_0_MAX_X, y: FLOOR_0_Y, floor: 0, onStairs: false },
    ]);
    expect(clampFloorX(-50, 0)).toBe(FLOOR_0_MIN_X);
    expect(clampFloorX(999, 1)).toBe(FLOOR_1_MAX_X);
    expect(clampFloorX(0, 1)).toBe(FLOOR_1_MIN_X);
  });

  it('climbs via staircase when navigating from floor 0 to floor 1', () => {
    const path = buildPath(196, 0, 168, 1);
    expect(path).toHaveLength(3);
    expect(path[0]).toEqual({ x: STAIR_BOTTOM.x, y: FLOOR_0_Y, floor: 0, onStairs: false });
    expect(path[1]).toEqual({ x: STAIR_TOP.x, y: FLOOR_1_Y, floor: 1, onStairs: true });
    expect(path[2]).toEqual({ x: 168, y: FLOOR_1_Y, floor: 1, onStairs: false });
  });

  it('descends via staircase when navigating from floor 1 to floor 0', () => {
    const path = buildPath(316, 1, 576, 0);
    expect(path).toHaveLength(3);
    expect(path[0]).toEqual({ x: STAIR_TOP.x, y: FLOOR_1_Y, floor: 1, onStairs: false });
    expect(path[1]).toEqual({ x: STAIR_BOTTOM.x, y: FLOOR_0_Y, floor: 0, onStairs: true });
    expect(path[2]).toEqual({ x: 576, y: FLOOR_0_Y, floor: 0, onStairs: false });
  });
});
