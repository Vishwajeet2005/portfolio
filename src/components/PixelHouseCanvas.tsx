import { useEffect, useRef } from 'react';
import type {
  GitHubContributionDay,
  HouseScene,
  ProjectCategory,
  RoomId,
  TimeOfDay,
} from '../types';
import exteriorDuskUrl from '../assets/scenes/exterior.webp';
import exteriorDayUrl from '../assets/scenes/exterior-day.webp';
import exteriorNightUrl from '../assets/scenes/exterior-night.webp';
import interiorDuskUrl from '../assets/scenes/interior.webp';
import interiorDayUrl from '../assets/scenes/interior-day.webp';
import interiorNightUrl from '../assets/scenes/interior-night.webp';
import { drawCharacter } from '../game/character';
import type { EasterEggId } from '../data/easterEggs';
import {
  ENTRY_DOOR_INSIDE_X,
  FLOOR_0_Y,
  FLOOR_1_Y,
  INTERACTIVE_PROPS,
  OUTSIDE_DOORMAT_X,
  OUTSIDE_MAX_X,
  OUTSIDE_MAX_Y,
  OUTSIDE_MIN_X,
  OUTSIDE_MIN_Y,
  OUTSIDE_PROPS,
  OUTSIDE_STAND_Y,
  STAIR_BOTTOM,
  STAIR_STEP_COUNT,
  STAIR_TOP,
  SWING_PIVOT,
  TREEHOUSE_LADDER,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getRoomForPosition,
  getRoomZone,
  type InteractiveProp,
} from '../game/houseLayout';
import { buildPath, clampFloorX, type Waypoint } from '../game/pathfinding';
import {
  SHOOTING_STAR_DURATION,
  drawExteriorOverlay,
  drawInteriorOverlay,
  drawPropHighlight,
  drawRoomPlates,
} from '../game/art/sceneOverlays';
import { SceneShaderPipeline } from '../game/art/shaderPipeline';
import { hasAnyActiveShader, type ShaderSettings } from '../game/art/shaderSettings';
import { sound } from '../lib/sound';

// Native 2x backing canvas keeps 1280x720 illustrated WebP scenes razor-sharp
// while gameplay coordinates stay in clean 640x360 world units!
const RENDER_SCALE = 2;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  glyph?: string;
}

interface SpeechBubble {
  text: string;
  x: number;
  y: number;
  life: number;
}

export interface HouseCommand {
  id: number;
  kind: 'enter-room' | 'go-outside' | 'go-inside' | 'instant-inside';
  roomId?: RoomId;
  openAfterWalk?: boolean;
}

interface PixelHouseCanvasProps {
  scene: HouseScene;
  timeOfDay: TimeOfDay;
  contributions: GitHubContributionDay[];
  contributionsLive: boolean;
  audioOn: boolean;
  activeRoom: RoomId | null;
  command: HouseCommand | null;
  swingPushNonce: number;
  swingPlaying: boolean;
  treehouseCloseNonce: number;
  konamiRainbow: boolean;
  shaderSettings: ShaderSettings;
  onWebGLStatus?: (active: boolean) => void;
  onSceneChange: (scene: HouseScene) => void;
  onActiveRoomChange: (roomId: RoomId | null) => void;
  onOpenRoom: (roomId: RoomId, projectFilter?: ProjectCategory | 'all') => void;
  onOpenMonitor: () => void;
  onOpenExperienceFrame: (frameIndex: number) => void;
  onOpenSwing: () => void;
  onOpenTreehouse: () => void;
  onOpenCoffee: () => void;
  onOpenNotes: () => void;
  onUnlockEgg: (id: EasterEggId) => void;
  onAutoStartAudio: () => void;
  onToggleAudio: () => void;
  onCycleTimeOfDay: () => void;
  onToast: (message: string) => void;
}

const POSTCARD_NOTES = [
  'Garden Note #1: Built Nexus after wondering why adding AI-NPCs to indie games still felt so messy.',
  'Garden Note #2: Try watering those left bushes three times — something sunny might sprout!',
  'Garden Note #3: Switch the sky to Night and look for the brightest blinking star above the roof.',
  'Garden Note #4: Tap the brick chimney 3 times for late-night deploy smoke rings!',
];

const BIKE_TIPS = [
  'Ring-ring! Chronological splits > random k-fold on intraday market bars.',
  'Ring-ring! Write the LLM timeout fallback test before polishing the prompt.',
  'Ring-ring! Add an OOD input gate so vision models stop labeling blank walls.',
  'Ring-ring! A clean 1-line interface check beats debugging a 500 deep upstream.',
];

export function PixelHouseCanvas({
  scene,
  timeOfDay,
  contributions,
  contributionsLive,
  audioOn,
  activeRoom,
  command,
  swingPushNonce,
  swingPlaying,
  treehouseCloseNonce,
  konamiRainbow,
  shaderSettings,
  onWebGLStatus,
  onSceneChange,
  onActiveRoomChange,
  onOpenRoom,
  onOpenMonitor,
  onOpenExperienceFrame,
  onOpenSwing,
  onOpenTreehouse,
  onOpenCoffee,
  onOpenNotes,
  onUnlockEgg,
  onAutoStartAudio,
  onToggleAudio,
  onCycleTimeOfDay,
  onToast,
}: PixelHouseCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const uiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<HouseScene, Record<TimeOfDay, HTMLImageElement | null>>>({
    outside: { day: null, dusk: null, night: null },
    inside: { day: null, dusk: null, night: null },
  });

  const propsRef = useRef({
    scene,
    timeOfDay,
    contributions,
    contributionsLive,
    audioOn,
    activeRoom,
    swingPlaying,
    konamiRainbow,
    shaderSettings,
    onWebGLStatus,
    onSceneChange,
    onActiveRoomChange,
    onOpenRoom,
    onOpenMonitor,
    onOpenExperienceFrame,
    onOpenSwing,
    onOpenTreehouse,
    onOpenCoffee,
    onOpenNotes,
    onUnlockEgg,
    onAutoStartAudio,
    onToggleAudio,
    onCycleTimeOfDay,
    onToast,
  });
  propsRef.current = {
    scene,
    timeOfDay,
    contributions,
    contributionsLive,
    audioOn,
    activeRoom,
    swingPlaying,
    konamiRainbow,
    shaderSettings,
    onWebGLStatus,
    onSceneChange,
    onActiveRoomChange,
    onOpenRoom,
    onOpenMonitor,
    onOpenExperienceFrame,
    onOpenSwing,
    onOpenTreehouse,
    onOpenCoffee,
    onOpenNotes,
    onUnlockEgg,
    onAutoStartAudio,
    onToggleAudio,
    onCycleTimeOfDay,
    onToast,
  };

  const stateRef = useRef({
    scene: 'outside' as HouseScene,
    charX: 320,
    charY: OUTSIDE_STAND_Y,
    floor: 0 as 0 | 1,
    facing: 1 as 1 | -1,
    onStairs: false,
    walkTime: 0,
    idleTime: 0,
    waveTimer: 0,
    stepCooldown: 0,
    path: [] as Waypoint[],
    pendingAction: null as (() => void) | null,
    hoveredPropId: null as string | null,
    nearestPropId: null as string | null,
    lastRoomId: null as RoomId | null,
    particles: [] as Particle[],
    smokeTimer: 0,
    bubble: null as SpeechBubble | null,
    keys: new Set<string>(),
    lastCommandId: -1,
    transition: 'none' as
      | 'none'
      | 'opening'
      | 'fading-in-house'
      | 'revealing-house'
      | 'fading-out-house'
      | 'revealing-outside',
    transitionTimer: 0,
    doorOpenProgress: 0,
    fadeAlpha: 0,
    afterEnterRoomId: null as RoomId | null,
    afterEnterOpen: false,
    gardenWaterCount: 0,
    birdChirpTimer: 0,
    robinClicks: 0,
    chimneyClicks: 0,
    postcardIndex: 0,
    bikeTipIndex: 0,
    shootingStarTimer: 0,
    swingAngle: 0.03,
    swingVel: 0,
    leafTimer: 0,
  });

  // Push swing whenever Jukebox starts a song!
  useEffect(() => {
    if (swingPushNonce > 0) {
      stateRef.current.swingVel = Math.max(stateRef.current.swingVel, 1.9);
    }
  }, [swingPushNonce]);

  // Climb smoothly back down the treehouse rope ladder when the modal closes!
  useEffect(() => {
    if (treehouseCloseNonce <= 0) return;
    const s = stateRef.current;
    if (s.scene === 'outside' && s.charY < TREEHOUSE_LADDER.bottomY - 12 && s.transition === 'none') {
      s.path = [
        { x: TREEHOUSE_LADDER.x, y: TREEHOUSE_LADDER.bottomY, floor: 0, onStairs: true },
        { x: TREEHOUSE_LADDER.x - 24, y: 318, floor: 0, onStairs: false },
      ];
      s.pendingAction = null;
    }
  }, [treehouseCloseNonce]);

  // Preload all 6 content-hashed WebP scenes (zero stale browser cache on reload!)
  useEffect(() => {
    const manifest: [HouseScene, TimeOfDay, string][] = [
      ['outside', 'dusk', exteriorDuskUrl],
      ['outside', 'day', exteriorDayUrl],
      ['outside', 'night', exteriorNightUrl],
      ['inside', 'dusk', interiorDuskUrl],
      ['inside', 'day', interiorDayUrl],
      ['inside', 'night', interiorNightUrl],
    ];
    for (const [sceneKey, tod, src] of manifest) {
      const img = new Image();
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        imagesRef.current[sceneKey][tod] = img;
      } else {
        img.onload = () => {
          imagesRef.current[sceneKey][tod] = img;
        };
      }
    }
  }, []);

  // Handle commands from HUD, mobile shortcuts, or URL hash deep links
  useEffect(() => {
    if (!command || command.id === stateRef.current.lastCommandId) return;
    stateRef.current.lastCommandId = command.id;
    const s = stateRef.current;

    if (command.kind === 'instant-inside' && command.roomId) {
      const zone = getRoomZone(command.roomId);
      s.scene = 'inside';
      s.transition = 'none';
      s.fadeAlpha = 0;
      s.doorOpenProgress = 0;
      s.charX = zone.inspectX;
      s.charY = zone.floor === 0 ? FLOOR_0_Y : FLOOR_1_Y;
      s.floor = zone.floor;
      s.facing = 1;
      s.onStairs = false;
      s.path = [];
      s.pendingAction = null;
      s.lastRoomId = command.roomId;
      propsRef.current.onSceneChange('inside');
      propsRef.current.onActiveRoomChange(command.roomId);
      return;
    }

    if (s.transition !== 'none') return;

    if (command.kind === 'go-outside') {
      if (s.scene === 'outside') return;
      sound.playDoorClose();
      s.path = [];
      s.pendingAction = null;
      s.transition = 'fading-out-house';
      s.transitionTimer = 0;
      return;
    }

    if (command.kind === 'go-inside') {
      if (s.scene === 'inside') return;
      s.afterEnterRoomId = null;
      s.afterEnterOpen = false;
      propsRef.current.onAutoStartAudio();
      s.path = [{ x: OUTSIDE_DOORMAT_X, y: OUTSIDE_MIN_Y, floor: 0, onStairs: false }];
      s.pendingAction = () => {
        sound.playDoorOpen();
        s.transition = 'opening';
        s.transitionTimer = 0;
      };
      return;
    }

    if (command.kind === 'enter-room' && command.roomId) {
      const targetRoomId = command.roomId;
      if (s.scene === 'outside') {
        s.afterEnterRoomId = targetRoomId;
        s.afterEnterOpen = Boolean(command.openAfterWalk);
        propsRef.current.onAutoStartAudio();
        s.path = [{ x: OUTSIDE_DOORMAT_X, y: OUTSIDE_MIN_Y, floor: 0, onStairs: false }];
        s.pendingAction = () => {
          sound.playDoorOpen();
          s.transition = 'opening';
          s.transitionTimer = 0;
        };
        return;
      }

      const zone = getRoomZone(targetRoomId);
      s.path = buildPath(s.charX, s.floor, zone.inspectX, zone.floor);
      s.pendingAction = command.openAfterWalk
        ? () => {
            sound.playChime();
            propsRef.current.onOpenRoom(targetRoomId);
          }
        : null;
    }
  }, [command]);

  useEffect(() => {
    const stage = stageRef.current;
    const glCanvas = glCanvasRef.current;
    const fallbackCanvas = fallbackCanvasRef.current;
    const uiCanvas = uiCanvasRef.current;
    if (!stage || !glCanvas || !fallbackCanvas || !uiCanvas) return;

    // Offscreen 2D canvas renders the illustrated scene + character; WebGL runs all 9 shaders on top!
    const worldCanvas = document.createElement('canvas');
    worldCanvas.width = WORLD_WIDTH * RENDER_SCALE;
    worldCanvas.height = WORLD_HEIGHT * RENDER_SCALE;
    const ctx = worldCanvas.getContext('2d', { alpha: false });
    const uiCtx = uiCanvas.getContext('2d');
    const fbCtx = fallbackCanvas.getContext('2d', { alpha: false });
    if (!ctx || !uiCtx) return;

    const pipeline = new SceneShaderPipeline(glCanvas);
    const useWebGL = pipeline.supported;
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      glCanvas.style.display = 'none';
      fallbackCanvas.style.display = 'block';
      propsRef.current.onWebGLStatus?.(false);
    };
    const onContextRestored = () => {
      contextLost = false;
      propsRef.current.onWebGLStatus?.(useWebGL);
    };
    glCanvas.addEventListener('webglcontextlost', onContextLost);
    glCanvas.addEventListener('webglcontextrestored', onContextRestored);

    const startWithGL = useWebGL && hasAnyActiveShader(propsRef.current.shaderSettings);
    glCanvas.style.display = startWithGL ? 'block' : 'none';
    fallbackCanvas.style.display = startWithGL ? 'none' : 'block';
    propsRef.current.onWebGLStatus?.(useWebGL);

    const mouseNorm = { x: 0.5, y: 0.45, active: 0, targetActive: 0 };
    const pointerTrack = { downX: 0, downY: 0, dragged: false, pointerType: 'mouse' };

    const motionQuery =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = motionQuery?.matches ?? false;
    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    motionQuery?.addEventListener('change', onMotionChange);

    function spawnBurst(x: number, y: number, color: string, count: number, speed = 26) {
      if (prefersReducedMotion) return;
      const s = stateRef.current;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * (speed * (0.5 + Math.random() * 0.6)),
          vy: Math.sin(angle) * (speed * (0.5 + Math.random() * 0.6)) - 14,
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.1,
          color,
          size: Math.random() > 0.5 ? 2 : 1,
        });
      }
    }

    function spawnGlyphNotes(x: number, y: number, glyphs: string[], color: string) {
      if (prefersReducedMotion) return;
      const s = stateRef.current;
      glyphs.forEach((glyph, idx) => {
        s.particles.push({
          x: x + (idx - (glyphs.length - 1) / 2) * 9,
          y: y - idx * 3,
          vx: (idx % 2 === 0 ? -1 : 1) * (4 + Math.random() * 5),
          vy: -20 - Math.random() * 6,
          life: 1.05 + idx * 0.14,
          maxLife: 1.25,
          color,
          size: 7,
          glyph,
        });
      });
    }

    function showBubble(text: string, x: number, y: number) {
      stateRef.current.bubble = { text, x, y, life: 2.0 };
    }

    function beginEnterHouse(roomId: RoomId | null = null, openRoom = false) {
      const s = stateRef.current;
      if (s.transition !== 'none') return;
      s.afterEnterRoomId = roomId;
      s.afterEnterOpen = openRoom;
      propsRef.current.onAutoStartAudio();
      sound.playDoorOpen();
      if (prefersReducedMotion) {
        s.transition = 'fading-in-house';
        s.transitionTimer = 999;
      } else {
        s.transition = 'opening';
        s.transitionTimer = 0;
      }
    }

    function beginExitHouse() {
      const s = stateRef.current;
      if (s.transition !== 'none') return;
      sound.playDoorClose();
      if (prefersReducedMotion) {
        s.transition = 'fading-out-house';
        s.transitionTimer = 999;
      } else {
        s.transition = 'fading-out-house';
        s.transitionTimer = 0;
      }
    }

    function activateProp(prop: InteractiveProp) {
      const s = stateRef.current;
      const p = propsRef.current;

      if (prop.kind === 'enter-doormat') {
        beginEnterHouse(null, false);
        return;
      }
      if (prop.kind === 'exit-door') {
        beginExitHouse();
        return;
      }
      if (prop.kind === 'oak-swing') {
        sound.playSwingWhoosh();
        s.swingVel = 2.05;
        spawnBurst(SWING_PIVOT.x, 256, '#ffd480', 8, 22);
        spawnGlyphNotes(SWING_PIVOT.x + 4, 244, ['~', '♪'], '#ffe5a3');
        showBubble('~ Whoosh!', SWING_PIVOT.x + 6, 232);
        p.onOpenSwing();
        return;
      }
      if (prop.kind === 'treehouse') {
        // Walk straight to the rope ladder base, climb UP with back-view backpack sprite, then open!
        if (s.scene === 'outside' && s.charY > TREEHOUSE_LADDER.topY + 10) {
          s.path = [
            { x: TREEHOUSE_LADDER.x, y: TREEHOUSE_LADDER.bottomY, floor: 0, onStairs: false },
            { x: TREEHOUSE_LADDER.x, y: TREEHOUSE_LADDER.topY, floor: 0, onStairs: true },
          ];
          s.pendingAction = () => {
            sound.playChime();
            spawnBurst(584, 188, '#79c492', 8, 24);
            showBubble('Up top!', 578, 166);
            p.onOpenTreehouse();
          };
          return;
        }
        sound.playChime();
        spawnBurst(584, 188, '#79c492', 8, 24);
        p.onOpenTreehouse();
        return;
      }
      if (prop.kind === 'garden-postcard') {
        sound.playChime();
        const note = POSTCARD_NOTES[s.postcardIndex % POSTCARD_NOTES.length];
        s.postcardIndex += 1;
        spawnBurst(438, 294, '#ffd980', 6, 18);
        showBubble('Got mail!', 438, 274);
        p.onToast(note);
        return;
      }
      if (prop.kind === 'flower-bed') {
        sound.playBushRustle();
        s.gardenWaterCount += 1;
        spawnBurst(184, 276, '#6ca150', 8, 26);
        spawnBurst(174, 282, '#f29cb8', 6, 20);
        spawnGlyphNotes(184, 264, ['~', '·'], '#9be082');
        if (s.gardenWaterCount === 1) {
          showBubble('~ Rustle!', 184, 258);
          p.onToast('Rustle! You brushed & watered the bush — fresh flowers bloomed!');
        } else if (s.gardenWaterCount === 3) {
          sound.playSecretJingle();
          spawnBurst(184, 256, '#ffe066', 16, 36);
          spawnGlyphNotes(184, 248, ['♪', '♫'], '#ffe066');
          showBubble('Golden Sunflower!', 184, 242);
          p.onUnlockEgg('green-thumb');
        } else {
          showBubble('~ Rustle!', 184, 258);
          p.onToast(
            s.gardenWaterCount < 3
              ? 'Bush rustles softly — something golden is stirring...'
              : 'Your golden sunflower shimmers in the breeze.',
          );
        }
        return;
      }
      if (prop.kind === 'fence-bird') {
        sound.playBirdChirp();
        s.birdChirpTimer = 1.2;
        s.robinClicks += 1;
        spawnBurst(504, 248, '#ffd980', 5, 18);
        if (s.robinClicks === 3) {
          sound.playSecretJingle();
          showBubble('Secret buddy!', 504, 232);
          p.onUnlockEgg('fence-robin');
        } else {
          showBubble('Chirp!', 504, 236);
        }
        return;
      }
      if (prop.kind === 'chimney') {
        s.chimneyClicks += 1;
        spawnBurst(214, 46, s.chimneyClicks >= 3 ? '#ffd86b' : '#f29cb8', 12, 28);
        if (s.chimneyClicks === 3) {
          sound.playSecretJingle();
          showBubble('Deploying...!', 214, 34);
          p.onUnlockEgg('chimney-smoke');
        } else {
          sound.playSip();
          showBubble(`Puff (${s.chimneyClicks}/3)`, 214, 34);
        }
        return;
      }
      if (prop.kind === 'secret-star') {
        if (p.timeOfDay !== 'night') return;
        sound.playSecretJingle();
        s.shootingStarTimer = SHOOTING_STAR_DURATION;
        spawnBurst(165, 15, '#9ecbff', 12, 32);
        showBubble('Make a wish!', 176, 36);
        p.onUnlockEgg('stargazer');
        return;
      }
      if (prop.kind === 'corkboard') {
        sound.playChime();
        p.onOpenNotes();
        return;
      }
      if (prop.kind === 'monitor') {
        sound.playUiClick();
        p.onOpenMonitor();
        return;
      }
      if (prop.kind === 'experience-frame') {
        sound.playChime();
        p.onOpenExperienceFrame(prop.frameIndex ?? 0);
        return;
      }
      if (prop.kind === 'outside-window' || prop.kind === 'window') {
        p.onCycleTimeOfDay();
        return;
      }
      if (prop.kind === 'cat') {
        sound.playPurr();
        spawnBurst(175, 296, '#f28b82', 6, 22);
        showBubble('Purr...', 175, 282);
        p.onToast('You petted the living-room cat.');
        return;
      }
      if (prop.kind === 'porch-bike') {
        sound.playBikeBell();
        const tip = BIKE_TIPS[s.bikeTipIndex % BIKE_TIPS.length];
        s.bikeTipIndex += 1;
        spawnBurst(576, 286, '#7cb3d9', 8, 22);
        spawnGlyphNotes(576, 274, ['♪', '♫'], '#ffe08a');
        showBubble('♪ Ring-ring!', 576, 266);
        p.onToast(tip);
        return;
      }
      if (prop.kind === 'coffee') {
        sound.playSip();
        spawnBurst(452, 274, '#f5f0e7', 6, 16);
        showBubble('Fuel up!', s.charX, s.charY - 46);
        p.onOpenCoffee();
        return;
      }
      if (prop.kind === 'record') {
        const turningOn = !p.audioOn;
        sound.playMusicToggleNote(turningOn);
        spawnGlyphNotes(
          308,
          266,
          turningOn ? ['♪', '♫', '♪'] : ['♪'],
          turningOn ? '#ffd480' : '#a79eb8',
        );
        p.onToggleAudio();
        showBubble(turningOn ? '♪ Music ON' : '♪ Music OFF', 308, 258);
        return;
      }
      if (prop.kind === 'trophy') {
        sound.playTrophy();
        spawnBurst(500, 162, '#ffd46e', 10, 32);
        showBubble('3rd Place!', 498, 148);
        p.onOpenRoom('experience');
        return;
      }
      if (prop.roomId) {
        sound.playChime();
        p.onOpenRoom(prop.roomId);
      }
    }

    function getPointerWorld(clientX: number, clientY: number) {
      if (!stage) return null;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * WORLD_WIDTH,
        y: ((clientY - rect.top) / rect.height) * WORLD_HEIGHT,
      };
    }

    function activePropsList(): InteractiveProp[] {
      return stateRef.current.scene === 'outside' ? OUTSIDE_PROPS : INTERACTIVE_PROPS;
    }

    function findPropAt(wx: number, wy: number): InteractiveProp | null {
      for (const prop of activePropsList()) {
        if (prop.kind === 'secret-star' && propsRef.current.timeOfDay !== 'night') continue;
        if (
          wx >= prop.x - 4 &&
          wx <= prop.x + prop.w + 4 &&
          wy >= prop.y - 4 &&
          wy <= prop.y + prop.h + 4
        ) {
          return prop;
        }
      }
      return null;
    }

    const onPointerMove = (e: PointerEvent) => {
      // Ignore hover lantern & hover tooltip flicker during touch scrolling!
      if (e.pointerType === 'touch') {
        if (Math.hypot(e.clientX - pointerTrack.downX, e.clientY - pointerTrack.downY) > 10) {
          pointerTrack.dragged = true;
        }
        return;
      }
      if (e.buttons !== 0 && Math.hypot(e.clientX - pointerTrack.downX, e.clientY - pointerTrack.downY) > 10) {
        pointerTrack.dragged = true;
      }
      const pt = getPointerWorld(e.clientX, e.clientY);
      if (!pt) return;
      mouseNorm.x = Math.max(0, Math.min(1, pt.x / WORLD_WIDTH));
      mouseNorm.y = Math.max(0, Math.min(1, pt.y / WORLD_HEIGHT));
      mouseNorm.targetActive = 1;
      const prop = findPropAt(pt.x, pt.y);
      stateRef.current.hoveredPropId = prop?.id ?? null;
      stage.style.cursor = prop
        ? 'pointer'
        : stateRef.current.scene === 'outside'
          ? pt.y >= OUTSIDE_MIN_Y - 8 && pt.y <= OUTSIDE_MAX_Y + 8
            ? 'pointer'
            : 'default'
          : pt.y > 100 && pt.y < 326
            ? 'pointer'
            : 'default';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerTrack.downX = e.clientX;
      pointerTrack.downY = e.clientY;
      pointerTrack.dragged = false;
      pointerTrack.pointerType = e.pointerType;
    };

    const onPointerCancel = () => {
      pointerTrack.dragged = true;
    };

    const onPointerLeave = () => {
      mouseNorm.targetActive = 0;
      stateRef.current.hoveredPropId = null;
    };

    // Handle taps via native 'click' (never fires during touch scroll or zoom-pan, and eliminates ghost double-clicks!)
    const onCanvasClick = (e: MouseEvent) => {
      if (pointerTrack.dragged) {
        pointerTrack.dragged = false;
        return;
      }
      pointerTrack.dragged = false;
      const s = stateRef.current;
      if (s.transition !== 'none') return;
      const pt = getPointerWorld(e.clientX, e.clientY);
      if (!pt) return;

      const prop = findPropAt(pt.x, pt.y);
      if (prop) {
        if (
          prop.kind === 'window' ||
          prop.kind === 'outside-window' ||
          prop.kind === 'oak-swing' ||
          prop.kind === 'treehouse' ||
          prop.kind === 'coffee' ||
          prop.kind === 'corkboard' ||
          prop.kind === 'monitor' ||
          prop.kind === 'experience-frame' ||
          prop.kind === 'flower-bed' ||
          prop.kind === 'porch-bike' ||
          prop.kind === 'fence-bird' ||
          prop.kind === 'chimney' ||
          prop.kind === 'secret-star'
        ) {
          activateProp(prop);
          return;
        }
        // Room nameplates (e.g. EXPERIENCE / Gallery) open immediately while the avatar walks over!
        if (prop.id.startsWith('plate-') && prop.roomId) {
          sound.playChime();
          s.path = buildPath(s.charX, s.floor, prop.walkX, prop.floor);
          s.pendingAction = null;
          propsRef.current.onOpenRoom(prop.roomId);
          return;
        }
        if (s.scene === 'outside') {
          if (prop.kind === 'enter-doormat') {
            // Unlock & start lofi audio synchronously inside the pointerdown gesture!
            propsRef.current.onAutoStartAudio();
          }
          const targetY = prop.kind === 'enter-doormat' ? OUTSIDE_MIN_Y : OUTSIDE_STAND_Y;
          s.path = [{ x: prop.walkX, y: targetY, floor: 0, onStairs: false }];
          s.pendingAction = () => activateProp(prop);
          return;
        }
        if (prop.kind === 'record') {
          // Preserve direct pointerdown user gesture for Web Audio resume!
          sound.unlockGesture();
        }
        s.path = buildPath(s.charX, s.floor, prop.walkX, prop.floor);
        s.pendingAction = () => activateProp(prop);
        return;
      }

      if (s.scene === 'outside') {
        if (pt.y >= OUTSIDE_MIN_Y - 10 && pt.y <= OUTSIDE_MAX_Y + 10) {
          const tx = Math.max(OUTSIDE_MIN_X, Math.min(OUTSIDE_MAX_X, pt.x));
          const ty = Math.max(OUTSIDE_MIN_Y, Math.min(OUTSIDE_MAX_Y, pt.y));
          s.path = [{ x: tx, y: ty, floor: 0, onStairs: false }];
          s.pendingAction = null;
        }
        return;
      }

      if (pt.y >= 100 && pt.y <= 326) {
        const targetFloor: 0 | 1 = pt.y < 214 ? 1 : 0;
        const targetX = clampFloorX(pt.x, targetFloor);
        s.path = buildPath(s.charX, s.floor, targetX, targetFloor);
        s.pendingAction = null;
      }
    };

    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || propsRef.current.activeRoom !== null) return;
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        stateRef.current.keys.add(k);
        stateRef.current.path = [];
        stateRef.current.pendingAction = null;
      }
      if (k === 'e' || k === 'enter' || k === ' ') {
        const s = stateRef.current;
        if (s.transition !== 'none') return;
        const nearest = activePropsList().find((pr) => pr.id === s.nearestPropId);
        if (nearest) {
          e.preventDefault();
          activateProp(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointercancel', onPointerCancel);
    stage.addEventListener('click', onCanvasClick);
    stage.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!prefersReducedMotion) elapsed += dt;

      const s = stateRef.current;
      const p = propsRef.current;

      if (s.waveTimer > 0) s.waveTimer = Math.max(0, s.waveTimer - dt);
      if (s.birdChirpTimer > 0) s.birdChirpTimer = Math.max(0, s.birdChirpTimer - dt);
      if (s.shootingStarTimer > 0) s.shootingStarTimer = Math.max(0, s.shootingStarTimer - dt);

      // Smooth damped oak rope swing physics!
      if (!prefersReducedMotion) {
        const restoring = -18 * Math.sin(s.swingAngle);
        const breeze = p.swingPlaying
          ? Math.sin(elapsed * 2.4) * 2.8
          : Math.sin(elapsed * 0.9) * 0.16;
        s.swingVel += (restoring + breeze) * dt;
        const damping = Math.pow(p.swingPlaying ? 0.985 : 0.95, dt * 60);
        s.swingVel *= damping;
        s.swingAngle = Math.max(-0.55, Math.min(0.55, s.swingAngle + s.swingVel * dt));
      } else {
        s.swingAngle = 0;
        s.swingVel = 0;
      }

      // Door swing & crossfade transitions
      if (s.transition === 'opening') {
        s.transitionTimer += dt;
        const dur = 0.44;
        s.doorOpenProgress = Math.min(1, s.transitionTimer / dur);
        if (s.transitionTimer >= dur) {
          s.transition = 'fading-in-house';
          s.transitionTimer = 0;
        }
      } else if (s.transition === 'fading-in-house') {
        s.transitionTimer += dt;
        const dur = prefersReducedMotion ? 0.01 : 0.24;
        s.fadeAlpha = Math.min(1, s.transitionTimer / dur);
        if (s.transitionTimer >= dur) {
          s.scene = 'inside';
          s.doorOpenProgress = 0;
          s.charX = ENTRY_DOOR_INSIDE_X;
          s.charY = FLOOR_0_Y;
          s.floor = 0;
          s.facing = 1;
          s.onStairs = false;
          s.particles = [];
          s.hoveredPropId = null;
          s.nearestPropId = null;
          s.bubble = null;
          s.lastRoomId = 'about';
          s.waveTimer = prefersReducedMotion ? 0 : 1.1;
          p.onSceneChange('inside');
          p.onActiveRoomChange('about');

          if (s.afterEnterRoomId) {
            const targetId = s.afterEnterRoomId;
            const shouldOpen = s.afterEnterOpen;
            s.afterEnterRoomId = null;
            s.afterEnterOpen = false;
            const zone = getRoomZone(targetId);
            s.path = buildPath(s.charX, 0, zone.inspectX, zone.floor);
            s.pendingAction = shouldOpen
              ? () => {
                  sound.playChime();
                  propsRef.current.onOpenRoom(targetId);
                }
              : null;
          } else {
            s.path = [];
            s.pendingAction = null;
            showBubble('Welcome in!', ENTRY_DOOR_INSIDE_X + 18, FLOOR_0_Y - 46);
          }

          s.transition = 'revealing-house';
          s.transitionTimer = 0;
        }
      } else if (s.transition === 'revealing-house') {
        s.transitionTimer += dt;
        const dur = prefersReducedMotion ? 0.01 : 0.26;
        s.fadeAlpha = Math.max(0, 1 - s.transitionTimer / dur);
        if (s.transitionTimer >= dur) {
          s.fadeAlpha = 0;
          s.transition = 'none';
        }
      } else if (s.transition === 'fading-out-house') {
        s.transitionTimer += dt;
        const dur = prefersReducedMotion ? 0.01 : 0.22;
        s.fadeAlpha = Math.min(1, s.transitionTimer / dur);
        if (s.transitionTimer >= dur) {
          s.scene = 'outside';
          s.charX = OUTSIDE_DOORMAT_X;
          s.charY = OUTSIDE_STAND_Y;
          s.floor = 0;
          s.facing = 1;
          s.onStairs = false;
          s.doorOpenProgress = 0;
          s.particles = [];
          s.hoveredPropId = null;
          s.nearestPropId = null;
          s.bubble = null;
          s.path = [];
          s.pendingAction = null;
          s.lastRoomId = null;
          p.onSceneChange('outside');
          p.onActiveRoomChange(null);
          s.transition = 'revealing-outside';
          s.transitionTimer = 0;
        }
      } else if (s.transition === 'revealing-outside') {
        s.transitionTimer += dt;
        const dur = prefersReducedMotion ? 0.01 : 0.24;
        s.fadeAlpha = Math.max(0, 1 - s.transitionTimer / dur);
        if (s.transitionTimer >= dur) {
          s.fadeAlpha = 0;
          s.transition = 'none';
        }
      }

      // Movement
      let moving = false;
      const speed = 158;

      if (s.transition === 'none') {
        if (s.path.length > 0) {
          const next = s.path[0];
          const dx = next.x - s.charX;
          const dy = next.y - s.charY;
          const dist = Math.hypot(dx, dy);
          const stepSpeed = next.onStairs ? 132 : speed;

          if (dist <= stepSpeed * dt + 0.5) {
            s.charX = next.x;
            s.charY = next.y;
            s.floor = next.floor;
            s.onStairs = next.onStairs;
            s.path.shift();
            if (s.path.length === 0) {
              s.onStairs = false;
              if (s.pendingAction) {
                const fn = s.pendingAction;
                s.pendingAction = null;
                fn();
              }
            }
          } else {
            s.charX += (dx / dist) * stepSpeed * dt;
            s.charY += (dy / dist) * stepSpeed * dt;
            if (Math.abs(dx) > 0.2) s.facing = dx > 0 ? 1 : -1;
            s.onStairs = next.onStairs;
            moving = true;
          }
        } else if (p.activeRoom === null) {
          const left = s.keys.has('arrowleft') || s.keys.has('a');
          const right = s.keys.has('arrowright') || s.keys.has('d');
          const up = s.keys.has('arrowup') || s.keys.has('w');
          const down = s.keys.has('arrowdown') || s.keys.has('s');

          if (s.scene === 'outside') {
            const mx = (right ? 1 : 0) - (left ? 1 : 0);
            const my = (down ? 1 : 0) - (up ? 1 : 0);
            if (mx !== 0 || my !== 0) {
              const norm = mx !== 0 && my !== 0 ? Math.SQRT1_2 : 1;
              if (mx !== 0) s.facing = mx > 0 ? 1 : -1;
              s.charX = Math.max(
                OUTSIDE_MIN_X,
                Math.min(OUTSIDE_MAX_X, s.charX + mx * norm * speed * dt),
              );
              s.charY = Math.max(
                OUTSIDE_MIN_Y,
                Math.min(OUTSIDE_MAX_Y, s.charY + my * norm * speed * 0.72 * dt),
              );
              moving = true;
            }
            if (up && s.charY <= OUTSIDE_MIN_Y + 4 && Math.abs(s.charX - OUTSIDE_DOORMAT_X) < 32) {
              beginEnterHouse(null, false);
            } else if (
              up &&
              s.charY <= TREEHOUSE_LADDER.bottomY + 26 &&
              Math.abs(s.charX - TREEHOUSE_LADDER.x) < 28
            ) {
              s.path = [
                { x: TREEHOUSE_LADDER.x, y: TREEHOUSE_LADDER.bottomY, floor: 0, onStairs: false },
                { x: TREEHOUSE_LADDER.x, y: TREEHOUSE_LADDER.topY, floor: 0, onStairs: true },
              ];
              s.pendingAction = () => {
                sound.playChime();
                spawnBurst(584, 188, '#79c492', 8, 24);
                showBubble('Up top!', 578, 166);
                p.onOpenTreehouse();
              };
            }
          } else {
            if (up && s.floor === 0 && Math.abs(s.charX - STAIR_BOTTOM.x) < 32) {
              s.path = buildPath(s.charX, 0, STAIR_TOP.x, 1);
              s.pendingAction = null;
            } else if (down && s.floor === 1 && Math.abs(s.charX - STAIR_TOP.x) < 32) {
              s.path = buildPath(s.charX, 1, STAIR_BOTTOM.x, 0);
              s.pendingAction = null;
            } else if (left !== right) {
              const dir = right ? 1 : -1;
              s.facing = dir;
              s.charX = clampFloorX(s.charX + dir * speed * dt, s.floor);
              s.charY = s.floor === 0 ? FLOOR_0_Y : FLOOR_1_Y;
              s.onStairs = false;
              moving = true;
            }
          }
        }
      }

      if (moving) {
        s.walkTime += dt;
        s.stepCooldown -= dt;
        if (s.stepCooldown <= 0) {
          sound.playStep();
          s.stepCooldown = 0.24;
        }
      } else {
        s.idleTime += dt;
      }

      if (s.scene === 'inside') {
        const roomNow = getRoomForPosition(s.charX, s.floor);
        const roomNowId = roomNow?.id ?? null;
        if (roomNowId !== s.lastRoomId) {
          s.lastRoomId = roomNowId;
          p.onActiveRoomChange(roomNowId);
        }
      } else if (s.lastRoomId !== null) {
        s.lastRoomId = null;
        p.onActiveRoomChange(null);
      }

      let nearest: InteractiveProp | null = null;
      let bestDist = s.scene === 'outside' ? 46 : 34;
      for (const pr of activePropsList()) {
        if (
          pr.kind === 'window' ||
          pr.kind === 'outside-window' ||
          pr.kind === 'chimney' ||
          pr.kind === 'secret-star' ||
          pr.id.startsWith('oak-lantern')
        ) {
          continue;
        }
        if (s.scene === 'inside' && pr.floor !== s.floor) continue;
        if (s.scene === 'inside' && pr.id.startsWith('plate-')) continue;
        const d = Math.abs(s.charX - pr.walkX);
        if (d < bestDist) {
          bestDist = d;
          nearest = pr;
        }
      }
      s.nearestPropId = nearest?.id ?? null;

      // Chimney smoke, gentle falling oak leaves & fireflies
      if (!prefersReducedMotion) {
        if (s.scene === 'outside') {
          s.leafTimer -= dt;
          if (s.leafTimer <= 0) {
            s.leafTimer = 1.8 + Math.random() * 1.4;
            s.particles.push({
              x: 42 + Math.random() * 82,
              y: 120 + Math.random() * 68,
              vx: 6 + Math.random() * 8,
              vy: 12 + Math.random() * 7,
              life: 3.1,
              maxLife: 3.1,
              color: Math.random() > 0.45 ? '#87b85c' : '#e0b35e',
              size: 2,
            });
          }
        }
        s.smokeTimer -= dt;
        if (s.smokeTimer <= 0) {
          s.smokeTimer = 0.5;
          s.particles.push({
            x: (s.scene === 'outside' ? 214 : 84) + (Math.random() - 0.5) * 6,
            y: 46,
            vx: 8 + Math.random() * 5,
            vy: -13 - Math.random() * 6,
            life: 2.2,
            maxLife: 2.2,
            color: p.timeOfDay === 'day' ? '#e8eef5' : '#b2a8bd',
            size: 3 + Math.floor(Math.random() * 2),
          });
          if (p.timeOfDay !== 'day' && Math.random() > 0.42) {
            const rainbow = ['#ff9cb8', '#ffe082', '#79c492', '#8fd1ff', '#c7a4ff'];
            s.particles.push({
              x: s.scene === 'outside' ? 90 + Math.random() * 460 : 534 + Math.random() * 94,
              y: 266 + Math.random() * 52,
              vx: (Math.random() - 0.5) * 9,
              vy: -3 + (Math.random() - 0.5) * 5,
              life: 2.5,
              maxLife: 2.5,
              color: p.konamiRainbow
                ? rainbow[Math.floor(Math.random() * rainbow.length)]
                : '#ffe08a',
              size: p.konamiRainbow ? 2 : 1,
            });
          }
        }
      }

      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const pt = s.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          s.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }

      if (s.bubble) {
        s.bubble.life -= dt;
        if (s.bubble.life <= 0) s.bubble = null;
      }

      // Smoothly fade dynamic cursor lantern light in/out
      mouseNorm.active += (mouseNorm.targetActive - mouseNorm.active) * Math.min(1, dt * 8);

      // --- PASS 1: RENDER WORLD AT NATIVE 1280x720 (offscreen 2D, no plaques/text!) ---
      ctx.save();
      ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);

      const bgImg =
        imagesRef.current[s.scene][p.timeOfDay] ?? imagesRef.current[s.scene].dusk;
      if (bgImg) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bgImg, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      } else {
        ctx.fillStyle = '#191c38';
        ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }
      ctx.imageSmoothingEnabled = false;

      if (s.scene === 'outside') {
        drawExteriorOverlay(
          ctx,
          p.timeOfDay,
          elapsed,
          s.doorOpenProgress,
          s.hoveredPropId,
          s.gardenWaterCount,
          s.birdChirpTimer,
          s.swingAngle,
          p.swingPlaying,
          s.shootingStarTimer,
        );
      } else {
        drawInteriorOverlay(
          ctx,
          p.timeOfDay,
          p.contributions,
          p.contributionsLive,
          elapsed,
          p.audioOn,
          p.activeRoom === 'contact',
          s.lastRoomId,
          s.hoveredPropId,
          false,
        );
      }

      for (const pt of s.particles) {
        if (pt.glyph) continue;
        const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        ctx.restore();
      }

      // Snap Y cleanly onto discrete stair treads while climbing inside stairs (never outside ladder!)
      let drawY = s.charY;
      if (s.onStairs && s.scene === 'inside') {
        const t = Math.max(0, Math.min(1, (FLOOR_0_Y - s.charY) / (FLOOR_0_Y - FLOOR_1_Y)));
        const stepIdx = Math.round(t * (STAIR_STEP_COUNT - 1));
        drawY = FLOOR_0_Y - (stepIdx / (STAIR_STEP_COUNT - 1)) * (FLOOR_0_Y - FLOOR_1_Y);
      }

      if (s.transition !== 'fading-in-house') {
        drawCharacter(ctx, {
          x: s.charX,
          y: drawY,
          facing: s.facing,
          moving,
          onStairs: s.onStairs,
          walkTime: s.walkTime,
          idleTime: s.idleTime,
          waveTimer: s.waveTimer,
          reducedMotion: prefersReducedMotion,
        });
      }
      ctx.restore();

      // --- PASS 2: WEBGL 9-EFFECT SHADER PIPELINE (skips GPU upload when Raw / mobile default / context lost!) ---
      const wantGL = useWebGL && !contextLost && hasAnyActiveShader(p.shaderSettings);
      const renderedGL =
        wantGL &&
        pipeline.render(
          worldCanvas,
          WORLD_WIDTH * RENDER_SCALE,
          WORLD_HEIGHT * RENDER_SCALE,
          elapsed,
          s.scene,
          p.timeOfDay,
          mouseNorm,
          p.shaderSettings,
        );
      if (renderedGL) {
        if (glCanvas.style.display !== 'block') {
          glCanvas.style.display = 'block';
          fallbackCanvas.style.display = 'none';
        }
      } else if (fbCtx) {
        if (glCanvas.style.display !== 'none') {
          glCanvas.style.display = 'none';
          fallbackCanvas.style.display = 'block';
        }
        fbCtx.drawImage(worldCanvas, 0, 0);
      }

      // --- PASS 3: CRISP TRANSPARENT UI LAYER (plaques, reticles, glyphs, prompts, bubbles) ---
      uiCtx.save();
      uiCtx.setTransform(1, 0, 0, 1, 0, 0);
      uiCtx.clearRect(0, 0, uiCanvas.width, uiCanvas.height);
      uiCtx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
      uiCtx.imageSmoothingEnabled = false;

      if (s.scene === 'inside') {
        drawRoomPlates(uiCtx, s.lastRoomId, s.hoveredPropId);
      }

      const hoveredProp = activePropsList().find((pr) => pr.id === s.hoveredPropId);
      if (
        hoveredProp &&
        hoveredProp.kind !== 'enter-doormat' &&
        hoveredProp.kind !== 'outside-window' &&
        hoveredProp.kind !== 'chimney' &&
        hoveredProp.kind !== 'secret-star' &&
        !hoveredProp.id.startsWith('plate-')
      ) {
        drawPropHighlight(uiCtx, hoveredProp, elapsed);
      }

      for (const pt of s.particles) {
        if (!pt.glyph) continue;
        const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        uiCtx.save();
        uiCtx.globalAlpha = alpha * 0.96;
        uiCtx.fillStyle = pt.color;
        uiCtx.font = `bold ${pt.size}px "Silkscreen", monospace`;
        uiCtx.textAlign = 'center';
        uiCtx.textBaseline = 'middle';
        uiCtx.fillText(pt.glyph, Math.round(pt.x), Math.round(pt.y));
        uiCtx.restore();
      }

      // Contextual interact prompt (hidden while speech bubble is showing or over secret eggs)
      const hideSecretHint =
        hoveredProp?.kind === 'chimney' || hoveredProp?.kind === 'secret-star';
      const promptProp =
        s.bubble || s.transition !== 'none' || hideSecretHint
          ? null
          : hoveredProp && hoveredProp.kind !== 'enter-doormat'
            ? hoveredProp
            : s.scene === 'inside' && p.activeRoom === null
              ? nearest
              : s.scene === 'outside' && nearest?.kind === 'enter-doormat'
                ? nearest
                : null;

      if (promptProp) {
        const displayLabel =
          promptProp.kind === 'flower-bed' && s.gardenWaterCount >= 3
            ? 'Golden Sunflower!'
            : promptProp.kind === 'flower-bed' && s.gardenWaterCount >= 1
              ? `Water Again (${s.gardenWaterCount}/3)`
              : promptProp.label;
        const text =
          hoveredProp && hoveredProp.id !== nearest?.id
            ? displayLabel
            : `[E] ${displayLabel}`;
        uiCtx.font = 'bold 6px "Silkscreen", monospace';
        const tw = Math.ceil(uiCtx.measureText(text).width);
        const bw = tw + 10;
        const anchorCenterX =
          promptProp.kind === 'oak-swing'
            ? SWING_PIVOT.x + 12
            : promptProp.kind === 'treehouse'
              ? 584
              : promptProp.x + promptProp.w / 2;
        const bx = Math.max(
          6,
          Math.min(WORLD_WIDTH - bw - 6, Math.round(anchorCenterX - bw / 2)),
        );
        const by =
          promptProp.kind === 'enter-doormat'
            ? 340
            : promptProp.kind === 'exit-door'
              ? 238
              : promptProp.kind === 'treehouse'
              ? 124
              : promptProp.kind === 'oak-swing'
                ? 216
                : promptProp.kind === 'corkboard'
                  ? 282
                  : promptProp.kind === 'outside-window' && promptProp.id === 'outside-window'
                    ? 136
                    : promptProp.id.startsWith('plate-')
                      ? Math.round(promptProp.y + promptProp.h + 4)
                      : Math.max(8, Math.round(promptProp.y - 20));
        uiCtx.fillStyle = 'rgba(18, 16, 26, 0.92)';
        uiCtx.fillRect(bx, by, bw, 12);
        uiCtx.strokeStyle = 'rgba(226, 166, 94, 0.85)';
        uiCtx.lineWidth = 1;
        uiCtx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 11);
        uiCtx.fillStyle = '#f8f2e6';
        uiCtx.textAlign = 'left';
        uiCtx.textBaseline = 'middle';
        uiCtx.fillText(text, bx + 5, by + 6.5);
      }

      if (s.bubble) {
        uiCtx.font = 'bold 6.5px "Silkscreen", monospace';
        const tw = Math.ceil(uiCtx.measureText(s.bubble.text).width);
        const bw = tw + 10;
        const bx = Math.max(4, Math.min(WORLD_WIDTH - bw - 4, Math.round(s.bubble.x - bw / 2)));
        const by = Math.max(20, Math.round(s.bubble.y - 12));
        uiCtx.fillStyle = '#f5f0e7';
        uiCtx.fillRect(bx, by, bw, 13);
        uiCtx.strokeStyle = '#231f33';
        uiCtx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 12);
        uiCtx.fillStyle = '#1b1826';
        uiCtx.textAlign = 'left';
        uiCtx.textBaseline = 'alphabetic';
        uiCtx.fillText(s.bubble.text, bx + 5, by + 9);
      }

      if (s.fadeAlpha > 0.01) {
        uiCtx.fillStyle = `rgba(14, 12, 22, ${s.fadeAlpha.toFixed(3)})`;
        uiCtx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }

      uiCtx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery?.removeEventListener('change', onMotionChange);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointercancel', onPointerCancel);
      stage.removeEventListener('click', onCanvasClick);
      stage.removeEventListener('pointerleave', onPointerLeave);
      glCanvas.removeEventListener('webglcontextlost', onContextLost);
      glCanvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      pipeline.dispose();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Interactive 2D pixel house portfolio. Click the WELCOME doormat to step inside, or use the navigation links."
      className="relative w-full select-none touch-manipulation"
    >
      <canvas
        ref={glCanvasRef}
        width={WORLD_WIDTH * RENDER_SCALE}
        height={WORLD_HEIGHT * RENDER_SCALE}
        className="pixel-canvas block w-full h-auto"
      />
      <canvas
        ref={fallbackCanvasRef}
        width={WORLD_WIDTH * RENDER_SCALE}
        height={WORLD_HEIGHT * RENDER_SCALE}
        style={{ display: 'none' }}
        className="pixel-canvas block w-full h-auto"
      />
      <canvas
        ref={uiCanvasRef}
        width={WORLD_WIDTH * RENDER_SCALE}
        height={WORLD_HEIGHT * RENDER_SCALE}
        aria-hidden="true"
        className="pixel-canvas pointer-events-none absolute inset-0 w-full h-full"
      />
    </div>
  );
}
