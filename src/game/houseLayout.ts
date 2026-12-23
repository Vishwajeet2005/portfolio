import type { RoomId } from '../types';

export const WORLD_WIDTH = 640;
export const WORLD_HEIGHT = 360;

// Exact floor & yard coordinates measured straight off interior.webp & exterior.webp grids
export const FLOOR_0_Y = 315; // Interior ground floor wood surface standing baseline
export const FLOOR_1_Y = 207; // Interior upper floor wood surface standing baseline
export const GROUND_Y = 308;

export const OUTSIDE_STAND_Y = 344; // Default exterior front-path standing Y
export const OUTSIDE_MIN_Y = 298; // Right at front edge of WELCOME doormat & treehouse ladder base
export const OUTSIDE_MAX_Y = 354; // Bottom of cobblestone path
export const OUTSIDE_MIN_X = 40; // Walk all the way over to the oak swing beside the trunk!
export const OUTSIDE_MAX_X = 588; // Walk all the way over to the treehouse rope ladder!
export const OUTSIDE_DOORMAT_X = 320;
export const OUTSIDE_MAILBOX_X = 412;

export const TREEHOUSE_LADDER = { x: 570, bottomY: 298, topY: 214 };

// Interior front-door foyer matches exterior front door -> clear right of the sleeping cat!
export const ENTRY_DOOR_INSIDE_X = 222;

export const FLOOR_0_MIN_X = 96;
export const FLOOR_0_MAX_X = 594;
export const FLOOR_1_MIN_X = 96;
export const FLOOR_1_MAX_X = 510;

export const STAIR_BOTTOM = { x: 248, y: 310 };
export const STAIR_TOP = { x: 324, y: 207 };
export const STAIR_STEP_COUNT = 10;

export const HOUSE_BOUNDS = {
  leftExt: 66,
  leftInt: 84,
  rightInt: 520,
  rightExt: 528,
  roofPeakY: 36,
  floor1CeilingY: 108,
  floor1BottomY: 207,
  floor0CeilingY: 214,
  floor0BottomY: 320,
  porchEndX: 626,
};

export interface RoomZone {
  id: RoomId;
  label: string;
  plateText: string;
  plateAccent: string;
  plateX: number;
  plateY: number;
  plateW: number;
  plateH: number;
  floor: 0 | 1;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  inspectX: number;
}

export const ROOM_ZONES: RoomZone[] = [
  {
    id: 'about',
    label: 'Living Room',
    plateText: 'ABOUT',
    plateAccent: '#e8944f',
    plateX: 136,
    plateY: 218,
    plateW: 60,
    plateH: 13,
    floor: 0,
    x1: 84,
    x2: 242,
    y1: 214,
    y2: 315,
    inspectX: 168,
  },
  {
    id: 'projects',
    label: 'Dev Studio',
    plateText: 'PROJECTS',
    plateAccent: '#7cb3d9',
    plateX: 344,
    plateY: 218,
    plateW: 78,
    plateH: 13,
    floor: 0,
    x1: 336,
    x2: 520,
    y1: 214,
    y2: 315,
    inspectX: 432,
  },
  {
    id: 'contact',
    label: 'Front Porch',
    plateText: 'CONTACT',
    plateAccent: '#e8944f',
    plateX: 528,
    plateY: 226,
    plateW: 70,
    plateH: 13,
    floor: 0,
    x1: 520,
    x2: 636,
    y1: 214,
    y2: 325,
    inspectX: 576,
  },
  {
    id: 'opensource',
    label: 'Workshop',
    plateText: 'OPEN SOURCE',
    plateAccent: '#79b88b',
    plateX: 124,
    plateY: 103,
    plateW: 102,
    plateH: 13,
    floor: 1,
    x1: 84,
    x2: 248,
    y1: 102,
    y2: 207,
    inspectX: 168,
  },
  {
    id: 'skills',
    label: 'Library',
    plateText: 'SKILLS',
    plateAccent: '#e5c05b',
    plateX: 284,
    plateY: 107,
    plateW: 64,
    plateH: 13,
    floor: 1,
    x1: 248,
    x2: 384,
    y1: 102,
    y2: 207,
    inspectX: 316,
  },
  {
    id: 'experience',
    label: 'Gallery',
    plateText: 'EXPERIENCE',
    plateAccent: '#d99a7c',
    plateX: 404,
    plateY: 107,
    plateW: 92,
    plateH: 13,
    floor: 1,
    x1: 384,
    x2: 520,
    y1: 102,
    y2: 207,
    inspectX: 452,
  },
];

export type InteractivePropKind =
  | 'room'
  | 'cat'
  | 'coffee'
  | 'record'
  | 'trophy'
  | 'window'
  | 'mailbox'
  | 'heatmap'
  | 'enter-doormat'
  | 'exit-door'
  | 'outside-window'
  | 'oak-swing'
  | 'treehouse'
  | 'flower-bed'
  | 'fence-bird'
  | 'garden-postcard'
  | 'chimney'
  | 'secret-star'
  | 'porch-bike'
  | 'corkboard'
  | 'monitor'
  | 'experience-frame';

export interface InteractiveProp {
  id: string;
  label: string;
  kind: InteractivePropKind;
  roomId?: RoomId;
  frameIndex?: number;
  floor: 0 | 1;
  walkX: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SWING_PIVOT = { x: 44, y: 206, ropeLength: 56 };

/**
 * Exterior yard: strictly unique experiences & Easter eggs (zero duplicated house rooms!).
 * House portfolio sections live inside the cottage; outside holds Music (Swing),
 * Arcade + Secrets (Treehouse), lighting, flowers, and hidden garden surprises.
 */
export const OUTSIDE_PROPS: InteractiveProp[] = [
  {
    id: 'enter-doormat',
    label: 'Enter House',
    kind: 'enter-doormat',
    floor: 0,
    walkX: OUTSIDE_DOORMAT_X,
    x: 290,
    y: 291,
    w: 60,
    h: 16,
  },
  {
    id: 'enter-door',
    label: 'Enter House',
    kind: 'enter-doormat',
    floor: 0,
    walkX: OUTSIDE_DOORMAT_X,
    x: 298,
    y: 212,
    w: 44,
    h: 74,
  },
  {
    id: 'oak-swing',
    label: 'Oak Swing · Music',
    kind: 'oak-swing',
    floor: 0,
    walkX: 48,
    x: 34,
    y: 206,
    w: 22,
    h: 66,
  },
  {
    id: 'oak-lantern-left',
    label: 'Switch Lighting',
    kind: 'outside-window',
    floor: 0,
    walkX: 118,
    x: 16,
    y: 212,
    w: 20,
    h: 32,
  },
  {
    id: 'oak-lantern-mid',
    label: 'Switch Lighting',
    kind: 'outside-window',
    floor: 0,
    walkX: 118,
    x: 92,
    y: 214,
    w: 18,
    h: 30,
  },
  {
    id: 'oak-lantern',
    label: 'Switch Lighting',
    kind: 'outside-window',
    floor: 0,
    walkX: 126,
    x: 117,
    y: 206,
    w: 18,
    h: 34,
  },
  {
    id: 'flower-bed',
    label: 'Water Flowers',
    kind: 'flower-bed',
    floor: 0,
    walkX: 184,
    x: 150,
    y: 262,
    w: 68,
    h: 36,
  },
  {
    id: 'garden-postcard',
    label: 'Garden Notes (Postcard)',
    kind: 'garden-postcard',
    floor: 0,
    walkX: OUTSIDE_MAILBOX_X,
    x: 422,
    y: 286,
    w: 34,
    h: 52,
  },
  {
    id: 'fence-bird',
    label: 'Say Hi to Robin',
    kind: 'fence-bird',
    floor: 0,
    walkX: 496,
    x: 494,
    y: 244,
    w: 22,
    h: 20,
  },
  {
    id: 'treehouse',
    label: 'Treehouse · Mini Chess',
    kind: 'treehouse',
    floor: 0,
    walkX: TREEHOUSE_LADDER.x,
    x: 545,
    y: 144,
    w: 90,
    h: 158,
  },
  {
    id: 'chimney',
    label: 'Tap Chimney',
    kind: 'chimney',
    floor: 0,
    walkX: 214,
    x: 194,
    y: 44,
    w: 44,
    h: 56,
  },
  {
    id: 'secret-star',
    label: 'Wishing Star',
    kind: 'secret-star',
    floor: 0,
    walkX: 320,
    x: 154,
    y: 4,
    w: 22,
    h: 22,
  },
  {
    id: 'outside-window',
    label: 'Switch Lighting',
    kind: 'outside-window',
    floor: 0,
    walkX: 320,
    x: 516,
    y: 88,
    w: 44,
    h: 44,
  },
];

export const INTERACTIVE_PROPS: InteractiveProp[] = [
  ...ROOM_ZONES.map((room) => ({
    id: `plate-${room.id}`,
    label: `Open ${room.label}`,
    kind: 'room' as const,
    roomId: room.id,
    floor: room.floor,
    walkX: room.inspectX,
    x: room.plateX,
    y: room.plateY,
    w: room.plateW,
    h: room.plateH,
  })),
  {
    id: 'exit-door-foyer',
    label: 'Step Outside',
    kind: 'exit-door',
    floor: 0,
    walkX: ENTRY_DOOR_INSIDE_X,
    x: 178,
    y: 242,
    w: 36,
    h: 64,
  },
  {
    id: 'cat',
    label: 'Pet Pixel Cat',
    kind: 'cat',
    floor: 0,
    walkX: 162,
    x: 164,
    y: 294,
    w: 26,
    h: 18,
  },
  {
    id: 'about-sofa',
    label: 'About Me',
    kind: 'room',
    roomId: 'about',
    floor: 0,
    walkX: 142,
    x: 118,
    y: 274,
    w: 48,
    h: 36,
  },
  {
    id: 'record-player',
    label: 'Toggle Music',
    kind: 'record',
    floor: 0,
    walkX: 308,
    x: 296,
    y: 272,
    w: 30,
    h: 40,
  },
  {
    id: 'coffee',
    label: 'Sponsor My Coffee',
    kind: 'coffee',
    floor: 0,
    walkX: 444,
    x: 444,
    y: 266,
    w: 16,
    h: 20,
  },
  {
    id: 'corkboard',
    label: 'Notes & Thoughts',
    kind: 'corkboard',
    floor: 0,
    walkX: 367,
    x: 349,
    y: 251,
    w: 36,
    h: 25,
  },
  {
    id: 'studio-desk',
    label: 'Projects Monitor · Apps',
    kind: 'monitor',
    roomId: 'projects',
    floor: 0,
    walkX: 416,
    x: 392,
    y: 256,
    w: 50,
    h: 52,
  },
  {
    id: 'porch-bike',
    label: 'Ring Bike Bell · Tip',
    kind: 'porch-bike',
    floor: 0,
    walkX: 576,
    x: 558,
    y: 280,
    w: 44,
    h: 32,
  },
  {
    id: 'mailbox',
    label: 'Contact & Resume',
    kind: 'mailbox',
    roomId: 'contact',
    floor: 0,
    walkX: 590,
    x: 604,
    y: 278,
    w: 28,
    h: 48,
  },
  {
    id: 'heatmap-board',
    label: 'GitHub & Open Source',
    kind: 'heatmap',
    roomId: 'opensource',
    floor: 1,
    walkX: 171,
    x: 140,
    y: 134,
    w: 62,
    h: 35,
  },
  {
    id: 'skills-shelf',
    label: 'Skills & Certs',
    kind: 'room',
    roomId: 'skills',
    floor: 1,
    walkX: 316,
    x: 258,
    y: 132,
    w: 120,
    h: 64,
  },
  {
    id: 'trophy',
    label: '3rd Place Trophy',
    kind: 'trophy',
    roomId: 'experience',
    floor: 1,
    walkX: 496,
    x: 492,
    y: 152,
    w: 24,
    h: 54,
  },
  {
    id: 'experience-frame-0',
    label: 'Frame 1 · Flow Research',
    kind: 'experience-frame',
    roomId: 'experience',
    frameIndex: 0,
    floor: 1,
    walkX: 416,
    x: 403,
    y: 136,
    w: 25,
    h: 39,
  },
  {
    id: 'experience-frame-1',
    label: 'Frame 2 · Nexus Creator',
    kind: 'experience-frame',
    roomId: 'experience',
    frameIndex: 1,
    floor: 1,
    walkX: 448,
    x: 435,
    y: 136,
    w: 25,
    h: 39,
  },
  {
    id: 'experience-frame-2',
    label: 'Frame 3 · MIT & Hackathons',
    kind: 'experience-frame',
    roomId: 'experience',
    frameIndex: 2,
    floor: 1,
    walkX: 479,
    x: 467,
    y: 136,
    w: 24,
    h: 39,
  },
];

export function getRoomForPosition(x: number, floor: 0 | 1): RoomZone | null {
  for (const room of ROOM_ZONES) {
    if (room.floor === floor && x >= room.x1 && x <= room.x2) {
      return room;
    }
  }
  return null;
}

export function getRoomZone(id: RoomId): RoomZone {
  return ROOM_ZONES.find((r) => r.id === id) ?? ROOM_ZONES[0];
}
