import {
  FLOOR_0_MAX_X,
  FLOOR_0_MIN_X,
  FLOOR_0_Y,
  FLOOR_1_MAX_X,
  FLOOR_1_MIN_X,
  FLOOR_1_Y,
  STAIR_BOTTOM,
  STAIR_TOP,
} from './houseLayout';

export interface Waypoint {
  x: number;
  y: number;
  floor: 0 | 1;
  onStairs: boolean;
}

export function clampFloorX(x: number, floor: 0 | 1): number {
  return floor === 0
    ? Math.max(FLOOR_0_MIN_X, Math.min(FLOOR_0_MAX_X, x))
    : Math.max(FLOOR_1_MIN_X, Math.min(FLOOR_1_MAX_X, x));
}

/**
 * Computes a clean waypoint sequence across the two-story house so
 * clicking any room or prop smoothly walks to the staircase, climbs it,
 * and continues across the destination floor.
 */
export function buildPath(
  _fromX: number,
  fromFloor: 0 | 1,
  toX: number,
  toFloor: 0 | 1,
): Waypoint[] {
  const clampedTargetX = clampFloorX(toX, toFloor);

  if (fromFloor === toFloor) {
    return [
      {
        x: clampedTargetX,
        y: toFloor === 0 ? FLOOR_0_Y : FLOOR_1_Y,
        floor: toFloor,
        onStairs: false,
      },
    ];
  }

  if (fromFloor === 0 && toFloor === 1) {
    return [
      { x: STAIR_BOTTOM.x, y: FLOOR_0_Y, floor: 0, onStairs: false },
      { x: STAIR_TOP.x, y: FLOOR_1_Y, floor: 1, onStairs: true },
      { x: clampedTargetX, y: FLOOR_1_Y, floor: 1, onStairs: false },
    ];
  }

  return [
    { x: STAIR_TOP.x, y: FLOOR_1_Y, floor: 1, onStairs: false },
    { x: STAIR_BOTTOM.x, y: FLOOR_0_Y, floor: 0, onStairs: true },
    { x: clampedTargetX, y: FLOOR_0_Y, floor: 0, onStairs: false },
  ];
}
