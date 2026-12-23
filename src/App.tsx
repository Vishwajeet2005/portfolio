import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  CornersOut,
  DoorOpen,
  Keyboard,
  MagnifyingGlassPlus,
  MouseSimple,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { HudBar } from './components/HudBar';
import { MobileExplorer } from './components/MobileExplorer';
import { PixelHouseCanvas, type HouseCommand } from './components/PixelHouseCanvas';
import { RoomDrawer } from './components/RoomDrawer';
import { ShaderControls } from './components/ShaderControls';
import {
  loadShaderSettings,
  saveShaderSettings,
  type ShaderSettings,
} from './game/art/shaderSettings';
import {
  EASTER_EGGS,
  loadDiscoveredEggs,
  saveDiscoveredEggs,
  type EasterEggId,
} from './data/easterEggs';
import { PROFILE, ROOMS } from './data/portfolio';
import { getInitialGitHubStats, loadGitHubStats } from './lib/github';
import { lazyWithRetry } from './lib/lazyWithRetry';
import { sound } from './lib/sound';
import type {
  GitHubStatsData,
  HouseScene,
  ProjectCategory,
  RoomId,
  TimeOfDay,
} from './types';

// Code-split every room drawer, garden modal & printable resume view so initial load stays lean!
const AboutRoom = lazyWithRetry(() =>
  import('./components/rooms/AboutRoom').then((m) => ({ default: m.AboutRoom })),
);
const ProjectsRoom = lazyWithRetry(() =>
  import('./components/rooms/ProjectsRoom').then((m) => ({ default: m.ProjectsRoom })),
);
const OpenSourceRoom = lazyWithRetry(() =>
  import('./components/rooms/OpenSourceRoom').then((m) => ({ default: m.OpenSourceRoom })),
);
const SkillsRoom = lazyWithRetry(() =>
  import('./components/rooms/SkillsRoom').then((m) => ({ default: m.SkillsRoom })),
);
const ExperienceRoom = lazyWithRetry(() =>
  import('./components/rooms/ExperienceRoom').then((m) => ({ default: m.ExperienceRoom })),
);
const ContactRoom = lazyWithRetry(() =>
  import('./components/rooms/ContactRoom').then((m) => ({ default: m.ContactRoom })),
);
const QuickResumeView = lazyWithRetry(() =>
  import('./components/QuickResumeView').then((m) => ({ default: m.QuickResumeView })),
);
const SwingMusicModal = lazyWithRetry(() =>
  import('./components/SwingMusicModal').then((m) => ({ default: m.SwingMusicModal })),
);
const TreehouseModal = lazyWithRetry(() =>
  import('./components/TreehouseModal').then((m) => ({ default: m.TreehouseModal })),
);
const CoffeeModal = lazyWithRetry(() =>
  import('./components/CoffeeModal').then((m) => ({ default: m.CoffeeModal })),
);
const NotesBoardModal = lazyWithRetry(() =>
  import('./components/NotesBoardModal').then((m) => ({ default: m.NotesBoardModal })),
);
const ProjectsMonitorModal = lazyWithRetry(() =>
  import('./components/ProjectsMonitorModal').then((m) => ({
    default: m.ProjectsMonitorModal,
  })),
);
const ExperienceFrameModal = lazyWithRetry(() =>
  import('./components/ExperienceFrameModal').then((m) => ({
    default: m.ExperienceFrameModal,
  })),
);

const KONAMI_SEQ = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const VALID_ROOMS = new Set<RoomId>(ROOMS.map((r) => r.id));
const TIME_ORDER: TimeOfDay[] = ['dusk', 'day', 'night'];

function parseHash(): { roomId?: RoomId; resume?: boolean } {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'resume') return { resume: true };
  if (VALID_ROOMS.has(hash as RoomId)) return { roomId: hash as RoomId };
  return {};
}

function DrawerLoadingFallback() {
  return (
    <div className="space-y-3" aria-live="polite" aria-busy="true">
      <div className="h-6 w-1/2 bg-[#2a273b] rounded-[2px] animate-pulse" />
      <div className="h-24 w-full bg-[#2a273b] rounded-[2px] animate-pulse" />
      <div className="h-24 w-full bg-[#2a273b] rounded-[2px] animate-pulse" />
    </div>
  );
}

export function App() {
  const [scene, setScene] = useState<HouseScene>('outside');
  const [currentRoom, setCurrentRoom] = useState<RoomId | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<RoomId | null>(null);
  const [projectFilter, setProjectFilter] = useState<ProjectCategory | 'all'>('all');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [swingOpen, setSwingOpen] = useState(false);
  const [swingPushNonce, setSwingPushNonce] = useState(0);
  const [treehouseOpen, setTreehouseOpen] = useState(false);
  const [treehouseCloseNonce, setTreehouseCloseNonce] = useState(0);
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [activeExpFrame, setActiveExpFrame] = useState<number | null>(null);
  const [shaderSettings, setShaderSettings] = useState<ShaderSettings>(() =>
    loadShaderSettings(),
  );
  const [fxOpen, setFxOpen] = useState(false);
  const [webglActive, setWebglActive] = useState(true);
  const [discoveredEggs, setDiscoveredEggs] = useState<EasterEggId[]>(() =>
    loadDiscoveredEggs(),
  );
  const [konamiRainbow, setKonamiRainbow] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('dusk');
  const [audioOn, setAudioOn] = useState(false);
  const [mobileZoom, setMobileZoom] = useState(false);
  const [command, setCommand] = useState<HouseCommand | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [githubStats, setGithubStats] = useState<GitHubStatsData>(() =>
    getInitialGitHubStats(),
  );
  const [githubLoading, setGithubLoading] = useState(true);

  const commandCounterRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);
  const zoomScrollRef = useRef<HTMLDivElement | null>(null);

  // Center mobile Zoom mode straight onto the front door / foyer rather than the far left edge!
  useEffect(() => {
    if (!mobileZoom || !zoomScrollRef.current) return;
    const el = zoomScrollRef.current;
    const center = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    el.scrollLeft = center;
  }, [mobileZoom, scene]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const unlockEgg = useCallback(
    (id: EasterEggId) => {
      setDiscoveredEggs((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        saveDiscoveredEggs(next);
        const meta = EASTER_EGGS.find((e) => e.id === id);
        if (meta) {
          showToast(`Secret unlocked (${next.length}/${EASTER_EGGS.length}): ${meta.title}!`);
        }
        return next;
      });
    },
    [showToast],
  );

  // Classic Konami code Easter egg (↑↑↓↓←→←→BA) -> rainbow fireflies!
  useEffect(() => {
    const buffer: string[] = [];
    const onKey = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        ['input', 'textarea', 'select'].includes(target.tagName.toLowerCase())
      ) {
        return;
      }
      buffer.push(e.key.toLowerCase());
      if (buffer.length > KONAMI_SEQ.length) buffer.shift();
      if (KONAMI_SEQ.every((key, i) => buffer[i] === key)) {
        sound.playSecretJingle();
        setKonamiRainbow(true);
        unlockEgg('konami');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unlockEgg]);

  const refreshGitHub = useCallback(async (force = false) => {
    setGithubLoading(true);
    const data = await loadGitHubStats(force);
    setGithubStats(data);
    setGithubLoading(false);
  }, []);

  useEffect(() => {
    void refreshGitHub(false);
  }, [refreshGitHub]);

  const pushHash = useCallback((value: string) => {
    const target = value ? `#${value}` : window.location.pathname + window.location.search;
    const current = window.location.hash.replace(/^#/, '');
    if (current === value) return;
    window.history.pushState(null, '', target);
  }, []);

  // Deep-linking + true browser Back/Forward support (popstate + hashchange)
  useEffect(() => {
    const initial = parseHash();
    if (initial.resume) {
      setResumeOpen(true);
    } else if (initial.roomId) {
      commandCounterRef.current += 1;
      setCommand({
        id: commandCounterRef.current,
        kind: 'instant-inside',
        roomId: initial.roomId,
      });
      setActiveDrawer(initial.roomId);
    }

    const syncFromLocation = () => {
      const parsed = parseHash();
      if (parsed.resume) {
        setActiveDrawer(null);
        setResumeOpen(true);
      } else if (parsed.roomId) {
        setResumeOpen(false);
        commandCounterRef.current += 1;
        setCommand({
          id: commandCounterRef.current,
          kind: 'enter-room',
          roomId: parsed.roomId,
          openAfterWalk: true,
        });
      } else {
        setResumeOpen(false);
        setActiveDrawer(null);
      }
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const handleOpenRoom = useCallback(
    (roomId: RoomId, initialFilter: ProjectCategory | 'all' = 'all') => {
      if (roomId === 'projects') {
        setProjectFilter(initialFilter);
      }
      setActiveDrawer(roomId);
      pushHash(roomId);
    },
    [pushHash],
  );

  const handleCloseDrawer = useCallback(() => {
    setActiveDrawer(null);
    pushHash('');
  }, [pushHash]);

  const handleOpenResume = useCallback(() => {
    setActiveDrawer(null);
    setResumeOpen(true);
    pushHash('resume');
  }, [pushHash]);

  const handleCloseResume = useCallback(() => {
    setResumeOpen(false);
    pushHash('');
  }, [pushHash]);

  const handleSelectRoom = useCallback(
    (roomId: RoomId) => {
      // Clean toggle when clicking the already-open room pill (zero flicker!)
      if (activeDrawer === roomId) {
        setActiveDrawer(null);
        pushHash('');
        return;
      }
      commandCounterRef.current += 1;
      setActiveDrawer(null);
      setCommand({
        id: commandCounterRef.current,
        kind: 'enter-room',
        roomId,
        openAfterWalk: true,
      });
    },
    [activeDrawer, pushHash],
  );

  const handleBrandClick = useCallback(() => {
    // Enter the house into the Living Room when outside so avatar is never stranded on the lawn!
    if (scene === 'outside') {
      handleSelectRoom('about');
      return;
    }
    if (activeDrawer === 'about') {
      handleCloseDrawer();
      return;
    }
    handleOpenRoom('about');
  }, [scene, activeDrawer, handleSelectRoom, handleCloseDrawer, handleOpenRoom]);

  const handleToggleScene = useCallback(() => {
    commandCounterRef.current += 1;
    setActiveDrawer(null);
    pushHash('');
    setCommand({
      id: commandCounterRef.current,
      kind: scene === 'outside' ? 'go-inside' : 'go-outside',
    });
  }, [scene, pushHash]);

  const handleJumpFromDrawer = useCallback(
    (roomId: RoomId) => {
      commandCounterRef.current += 1;
      setCommand({
        id: commandCounterRef.current,
        kind: 'enter-room',
        roomId,
        openAfterWalk: false,
      });
      setActiveDrawer(roomId);
      pushHash(roomId);
    },
    [pushHash],
  );

  const handleCycleTime = useCallback(() => {
    setTimeOfDay((prev) => {
      const next = TIME_ORDER[(TIME_ORDER.indexOf(prev) + 1) % TIME_ORDER.length];
      const label = next === 'day' ? 'Daylight' : next === 'dusk' ? 'Dusk' : 'Night';
      showToast(`Lighting switched to ${label}.`);
      return next;
    });
  }, [showToast]);

  const handleAutoStartAudio = useCallback(() => {
    const started = sound.autoStartOnEnter();
    if (started) {
      setAudioOn(true);
    }
  }, []);

  const handleShaderChange = useCallback((next: ShaderSettings) => {
    setShaderSettings(next);
    saveShaderSettings(next);
  }, []);

  const handleCloseSwing = useCallback(() => setSwingOpen(false), []);
  const handlePushSwing = useCallback(() => setSwingPushNonce((n) => n + 1), []);
  const handleUnlockSwingEgg = useCallback(() => unlockEgg('swing-song'), [unlockEgg]);

  const handleToggleAudio = useCallback(() => {
    const enabled = sound.toggle();
    setAudioOn(enabled);
    showToast(enabled ? 'Lo-fi music & SFX enabled.' : 'Sound muted.');
  }, [showToast]);

  const activeRoomMeta = activeDrawer
    ? ROOMS.find((r) => r.id === activeDrawer) ?? null
    : null;

  return (
    <div className="min-h-[100dvh] md:h-[100dvh] md:overflow-hidden flex flex-col bg-[#12111b] text-[#f5f0e7]">
      <HudBar
        scene={scene}
        currentRoom={currentRoom}
        activeDrawer={activeDrawer}
        timeOfDay={timeOfDay}
        audioOn={audioOn}
        onBrandClick={handleBrandClick}
        onSelectRoom={handleSelectRoom}
        onToggleScene={handleToggleScene}
        onOpenResume={handleOpenResume}
        onCycleTimeOfDay={handleCycleTime}
        onToggleAudio={handleToggleAudio}
      />

      {/* Exact inner canvas widths: 960px (3.0x on 2x Retina) and 1280px (2.0x on 2xl)! */}
      <main className="no-print flex-1 min-h-0 w-full max-w-[996px] 2xl:max-w-[1316px] mx-auto px-4 pt-1 pb-4 md:pb-3 flex flex-col gap-2.5 md:gap-2">
        <div className="px-0.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4">
          <h1 className="text-lg sm:text-xl font-bold text-[#f5f0e7] tracking-tight shrink-0">
            {PROFILE.name}
          </h1>
          <p className="text-xs sm:text-[13px] text-[#bbb3c9] sm:text-right">
            {PROFILE.headlineTagline}
          </p>
        </div>

        {/* Mobile zoom helper (strictly phones) */}
        <div className="flex md:hidden items-center justify-between gap-2 px-0.5 text-[11px] text-[#bbb3c9]">
          <span>
            {mobileZoom
              ? 'Swipe left/right · tap Fit to reset'
              : scene === 'outside'
                ? 'Garden view · tap Zoom to pan closer'
                : 'Inside cutaway · tap plaques or cards'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setFxOpen((o) => !o)}
              aria-expanded={fxOpen}
              aria-label="Toggle shader FX controls"
              className={`pixel-btn min-h-[36px] px-2.5 py-1.5 flex items-center gap-1 cursor-pointer ${
                fxOpen
                  ? 'pixel-btn-accent'
                  : 'bg-[#221f32] text-[#f5f0e7]'
              }`}
            >
              <SlidersHorizontal size={14} weight="duotone" />
              <span>FX</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileZoom((z) => !z)}
              className="pixel-btn min-h-[36px] px-3 py-1.5 bg-[#221f32] text-[#f5f0e7] flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {mobileZoom ? <CornersOut size={14} /> : <MagnifyingGlassPlus size={14} />}
              <span>{mobileZoom ? 'Fit' : 'Zoom'}</span>
            </button>
          </div>
        </div>

        {/* Framed Pixel House Viewport (exact 2px border each side = 4px total; scales cleanly to fit viewport height with zero scroll!) */}
        <div className="pixel-panel overflow-hidden relative bg-[#191c38] md:w-full md:max-w-[calc((100dvh-168px)*16/9)] md:mx-auto shrink-0">
          <div
            ref={zoomScrollRef}
            className={mobileZoom ? 'zoom-scroll overflow-x-auto md:overflow-visible' : ''}
          >
            <div className={mobileZoom ? 'w-[680px] md:w-full' : 'w-full'}>
              <PixelHouseCanvas
                scene={scene}
                timeOfDay={timeOfDay}
                contributions={githubStats.contributions}
                contributionsLive={githubStats.contributionsSource === 'live'}
                audioOn={audioOn}
                activeRoom={
                  activeDrawer ??
                  (swingOpen
                    ? 'about'
                    : treehouseOpen
                      ? 'projects'
                      : coffeeOpen || notesOpen || monitorOpen
                        ? 'projects'
                        : activeExpFrame !== null
                          ? 'experience'
                          : null)
                }
                command={command}
                swingPushNonce={swingPushNonce}
                swingPlaying={swingOpen}
                treehouseCloseNonce={treehouseCloseNonce}
                konamiRainbow={konamiRainbow}
                shaderSettings={shaderSettings}
                onWebGLStatus={setWebglActive}
                onSceneChange={setScene}
                onActiveRoomChange={setCurrentRoom}
                onOpenRoom={handleOpenRoom}
                onOpenMonitor={() => {
                  setActiveDrawer(null);
                  setSwingOpen(false);
                  setTreehouseOpen(false);
                  setCoffeeOpen(false);
                  setNotesOpen(false);
                  setActiveExpFrame(null);
                  setMonitorOpen(true);
                }}
                onOpenExperienceFrame={(frameIndex) => {
                  setActiveDrawer(null);
                  setSwingOpen(false);
                  setTreehouseOpen(false);
                  setCoffeeOpen(false);
                  setNotesOpen(false);
                  setMonitorOpen(false);
                  setActiveExpFrame(frameIndex);
                }}
                onOpenSwing={() => {
                  setActiveDrawer(null);
                  setTreehouseOpen(false);
                  setCoffeeOpen(false);
                  setNotesOpen(false);
                  setMonitorOpen(false);
                  setActiveExpFrame(null);
                  setSwingPushNonce((n) => n + 1);
                  setSwingOpen(true);
                }}
                onOpenTreehouse={() => {
                  setActiveDrawer(null);
                  setSwingOpen(false);
                  setCoffeeOpen(false);
                  setNotesOpen(false);
                  setMonitorOpen(false);
                  setActiveExpFrame(null);
                  setTreehouseOpen(true);
                }}
                onOpenCoffee={() => {
                  setActiveDrawer(null);
                  setSwingOpen(false);
                  setTreehouseOpen(false);
                  setNotesOpen(false);
                  setMonitorOpen(false);
                  setActiveExpFrame(null);
                  setCoffeeOpen(true);
                }}
                onOpenNotes={() => {
                  setActiveDrawer(null);
                  setSwingOpen(false);
                  setTreehouseOpen(false);
                  setCoffeeOpen(false);
                  setMonitorOpen(false);
                  setActiveExpFrame(null);
                  setNotesOpen(true);
                }}
                onUnlockEgg={unlockEgg}
                onAutoStartAudio={handleAutoStartAudio}
                onToggleAudio={handleToggleAudio}
                onCycleTimeOfDay={handleCycleTime}
                onToast={showToast}
              />
            </div>
          </div>
        </div>

        {/* Mobile-only Enter House CTA when outside */}
        {scene === 'outside' && (
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleScene}
              className="pixel-btn pixel-btn-accent flex-1 min-h-[44px] py-2.5 text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <DoorOpen size={16} weight="bold" />
              <span>Enter House</span>
            </button>
          </div>
        )}

        {/* Mobile-only thumb-friendly room & activity cards (desktop stays 100% pure house!) */}
        <MobileExplorer
          activeRoom={activeDrawer}
          onOpenRoom={handleJumpFromDrawer}
          onOpenSwing={() => {
            setActiveDrawer(null);
            setTreehouseOpen(false);
            setCoffeeOpen(false);
            setNotesOpen(false);
            setSwingPushNonce((n) => n + 1);
            setSwingOpen(true);
          }}
          onOpenTreehouse={() => {
            setActiveDrawer(null);
            setSwingOpen(false);
            setCoffeeOpen(false);
            setNotesOpen(false);
            setTreehouseOpen(true);
          }}
          onOpenNotes={() => {
            setActiveDrawer(null);
            setSwingOpen(false);
            setTreehouseOpen(false);
            setCoffeeOpen(false);
            setNotesOpen(true);
          }}
        />

        <footer className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 px-0.5 pt-2 md:pt-1 border-t border-[#262238] text-[11px] text-[#bbb3c9]">
          <div className="hidden md:flex items-center gap-x-3 gap-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <MouseSimple size={13} className="text-[#e8944f] shrink-0" />
              <span>
                {scene === 'outside'
                  ? 'Doormat to enter · Swing & treehouse secrets'
                  : 'Click plates, board, cat, coffee & bike'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#938aa6]">
              <Keyboard size={13} className="text-[#e8944f] shrink-0" />
              <span>WASD · E · Esc</span>
            </span>
            <button
              type="button"
              onClick={() => setFxOpen((o) => !o)}
              aria-expanded={fxOpen}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border font-mono-code text-[10px] cursor-pointer transition-colors ${
                fxOpen
                  ? 'bg-[#e8944f] border-[#b8662a] text-[#1b120b] font-bold'
                  : 'bg-[#1d1b2a] border-[#3d3756] text-[#d6cfe0] hover:border-[#e8944f] hover:text-[#f5f0e7]'
              }`}
            >
              <SlidersHorizontal size={11} weight="duotone" />
              <span>
                FX: {shaderSettings.preset === 'custom' ? 'Custom' : shaderSettings.preset === 'raw' ? 'Raw' : shaderSettings.preset === 'cinematic' ? 'Cinematic' : 'Balanced'}
              </span>
            </button>
          </div>
          <div className="flex items-center justify-center md:justify-end gap-3 shrink-0 whitespace-nowrap">
            <a
              href={PROFILE.twitterUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono-code text-[#bbb3c9] hover:text-[#e8944f] transition-colors py-1"
            >
              x.com/{PROFILE.twitterHandle.replace('@', '')}
            </a>
            <span className="text-[#453f5e]" aria-hidden="true">·</span>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono-code text-[#bbb3c9] hover:text-[#e8944f] transition-colors py-1"
            >
              github.com/{PROFILE.githubUsername}
            </a>
          </div>
        </footer>
      </main>

      {activeRoomMeta && (
        <RoomDrawer room={activeRoomMeta} onClose={handleCloseDrawer}>
          <Suspense fallback={<DrawerLoadingFallback />}>
            {activeRoomMeta.id === 'about' && (
              <AboutRoom onJumpToRoom={handleJumpFromDrawer} />
            )}
            {activeRoomMeta.id === 'projects' && (
              <ProjectsRoom
                key={projectFilter}
                initialFilter={projectFilter}
                onJumpToRoom={handleJumpFromDrawer}
              />
            )}
            {activeRoomMeta.id === 'opensource' && (
              <OpenSourceRoom
                stats={githubStats}
                loading={githubLoading}
                onRefresh={() => void refreshGitHub(true)}
              />
            )}
            {activeRoomMeta.id === 'skills' && <SkillsRoom />}
            {activeRoomMeta.id === 'experience' && <ExperienceRoom />}
            {activeRoomMeta.id === 'contact' && (
              <ContactRoom
                onOpenResume={handleOpenResume}
                onToast={showToast}
              />
            )}
          </Suspense>
        </RoomDrawer>
      )}

      {resumeOpen && (
        <Suspense fallback={null}>
          <QuickResumeView onClose={handleCloseResume} />
        </Suspense>
      )}

      {swingOpen && (
        <Suspense fallback={null}>
          <SwingMusicModal
            onClose={handleCloseSwing}
            onPushSwing={handlePushSwing}
            onUnlockEgg={handleUnlockSwingEgg}
          />
        </Suspense>
      )}

      {treehouseOpen && (
        <Suspense fallback={null}>
          <TreehouseModal
            discoveredEggs={discoveredEggs}
            onUnlockEgg={unlockEgg}
            onClose={() => {
              setTreehouseOpen(false);
              setTreehouseCloseNonce((n) => n + 1);
            }}
          />
        </Suspense>
      )}

      {coffeeOpen && (
        <Suspense fallback={null}>
          <CoffeeModal
            onClose={() => setCoffeeOpen(false)}
            onToast={showToast}
          />
        </Suspense>
      )}

      {notesOpen && (
        <Suspense fallback={null}>
          <NotesBoardModal onClose={() => setNotesOpen(false)} />
        </Suspense>
      )}

      {monitorOpen && (
        <Suspense fallback={null}>
          <ProjectsMonitorModal
            onClose={() => setMonitorOpen(false)}
            onOpenFullDrawer={() => handleOpenRoom('projects')}
          />
        </Suspense>
      )}

      {activeExpFrame !== null && (
        <Suspense fallback={null}>
          <ExperienceFrameModal
            frameIndex={activeExpFrame}
            onChangeFrame={(idx) => setActiveExpFrame(idx)}
            onOpenTimeline={() => handleOpenRoom('experience')}
            onClose={() => setActiveExpFrame(null)}
          />
        </Suspense>
      )}

      {fxOpen && (
        <ShaderControls
          settings={shaderSettings}
          webglActive={webglActive}
          onChange={handleShaderChange}
          onClose={() => setFxOpen(false)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 pixel-panel px-4 py-2 text-xs font-mono-code text-[#f5f0e7] border-[#e8944f] animate-fade-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
