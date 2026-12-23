import {
  CloudSun,
  DoorOpen,
  EnvelopeSimple,
  FileText,
  FolderOpen,
  GitBranch,
  House,
  Medal,
  MoonStars,
  SpeakerHigh,
  SpeakerSlash,
  Stack,
  Sun,
} from '@phosphor-icons/react';
import { PROFILE, ROOMS } from '../data/portfolio';
import type { HouseScene, RoomId, TimeOfDay } from '../types';

const ROOM_ICONS: Record<RoomId, typeof House> = {
  about: House,
  projects: FolderOpen,
  opensource: GitBranch,
  skills: Stack,
  experience: Medal,
  contact: EnvelopeSimple,
};

interface HudBarProps {
  scene: HouseScene;
  currentRoom: RoomId | null;
  activeDrawer: RoomId | null;
  timeOfDay: TimeOfDay;
  audioOn: boolean;
  onBrandClick: () => void;
  onSelectRoom: (roomId: RoomId) => void;
  onToggleScene: () => void;
  onOpenResume: () => void;
  onCycleTimeOfDay: () => void;
  onToggleAudio: () => void;
}

export function HudBar({
  scene,
  currentRoom,
  activeDrawer,
  timeOfDay,
  audioOn,
  onBrandClick,
  onSelectRoom,
  onToggleScene,
  onOpenResume,
  onCycleTimeOfDay,
  onToggleAudio,
}: HudBarProps) {
  const SkyIcon = timeOfDay === 'day' ? Sun : timeOfDay === 'dusk' ? CloudSun : MoonStars;
  const skyLabel =
    timeOfDay === 'day' ? 'Day' : timeOfDay === 'dusk' ? 'Dusk' : 'Night';

  return (
    <header className="no-print w-full max-w-[996px] 2xl:max-w-[1316px] mx-auto px-4 pt-3 pb-2">
      {/* Screen-reader accessible room links even before entering the house */}
      <nav aria-label="Skip directly to portfolio sections" className="sr-only">
        {ROOMS.map((room) => (
          <button key={room.id} type="button" onClick={() => onSelectRoom(room.id)}>
            {room.shortLabel} — {room.roomName}
          </button>
        ))}
      </nav>

      <div className="pixel-panel h-14 px-3 flex items-center justify-between gap-2">
        {/* Identity — opens About cleanly (never unexpectedly kicks user outside!) */}
        <button
          type="button"
          onClick={onBrandClick}
          className="flex items-center gap-2 text-left shrink-0 cursor-pointer group"
        >
          <span className="w-9 h-9 sm:w-8 sm:h-8 rounded-[2px] bg-[#e8944f] border-2 border-[#b8662a] text-[#1b120b] font-pixel text-[11px] font-bold flex items-center justify-center shadow-[1px_1px_0_#0b0a12]">
            {PROFILE.initials}
          </span>
          <div className="leading-tight">
            <div className="font-pixel text-[11px] text-[#f5f0e7] group-hover:text-[#e8944f] transition-colors tracking-wide">
              {PROFILE.shortName}
            </div>
            <div className="hidden sm:block text-[10px] 2xl:text-[11px] text-[#bbb3c9] whitespace-nowrap">
              {PROFILE.role}
            </div>
          </div>
        </button>

        {/* Room pills reveal ONLY once inside so outside arrival feels clean & surprising! */}
        {scene === 'inside' && (
          <nav aria-label="House rooms" className="hidden lg:flex items-center gap-1 min-w-0">
            {ROOMS.map((room) => {
              const Icon = ROOM_ICONS[room.id];
              const isActive = activeDrawer === room.id;
              const isHere = currentRoom === room.id && !activeDrawer;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  className={`pixel-btn px-1.5 2xl:px-2.5 py-1.5 text-[11px] 2xl:text-xs font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'pixel-btn-accent'
                      : isHere
                        ? 'bg-[#2f2a42] text-[#f5f0e7] border-[#e8944f]/70'
                        : 'bg-[#242134] text-[#d6cfe0] hover:bg-[#2d2940] hover:text-[#f5f0e7]'
                  }`}
                >
                  <Icon size={12} weight={isActive ? 'bold' : 'regular'} className="shrink-0" />
                  <span>{room.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Calm minimal utility controls */}
        <div className="flex items-center gap-1 2xl:gap-1.5 shrink-0">
          {scene === 'outside' && (
            <button
              type="button"
              onClick={() => onSelectRoom('projects')}
              title="Jump straight to Projects"
              className="pixel-btn h-8 px-2 2xl:px-2.5 bg-[#242134] text-[#e6dfd3] hover:bg-[#2d2940] hidden sm:flex items-center gap-1.5 text-xs cursor-pointer"
            >
              <FolderOpen size={14} weight="duotone" className="text-[#e8944f]" />
              <span className="font-mono-code text-[11px]">Projects</span>
            </button>
          )}
          {scene === 'inside' && (
            <button
              type="button"
              onClick={onToggleScene}
              title="Step back outside"
              aria-label="Step back outside"
              className="pixel-btn h-8 px-2 2xl:px-2.5 bg-[#242134] text-[#e6dfd3] hover:bg-[#2d2940] flex items-center gap-1 text-xs cursor-pointer"
            >
              <DoorOpen size={14} weight="duotone" className="text-[#e8944f]" />
              <span className="hidden sm:inline font-mono-code text-[11px]">Outside</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCycleTimeOfDay}
            title={`Lighting: ${skyLabel} (click to switch)`}
            aria-label={`Switch sky lighting. Current: ${skyLabel}`}
            className="pixel-btn h-9 sm:h-8 min-w-[36px] sm:min-w-0 px-2 2xl:px-2.5 bg-[#242134] text-[#e6dfd3] hover:bg-[#2d2940] flex items-center justify-center gap-1 text-xs cursor-pointer"
          >
            <SkyIcon size={14} weight="duotone" className="text-[#e8944f]" />
            <span className="hidden sm:inline font-mono-code text-[11px]">{skyLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            title={audioOn ? 'Mute ambient sound & SFX' : 'Enable ambient sound & SFX'}
            aria-label={audioOn ? 'Mute sound' : 'Enable sound'}
            aria-pressed={audioOn}
            className={`pixel-btn h-9 w-9 sm:h-8 sm:w-8 flex items-center justify-center cursor-pointer ${
              audioOn
                ? 'bg-[#2f2a42] border-[#e8944f] text-[#e8944f]'
                : 'bg-[#242134] text-[#bbb3c9] hover:text-[#f5f0e7]'
            }`}
          >
            {audioOn ? <SpeakerHigh size={15} weight="bold" /> : <SpeakerSlash size={15} />}
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="pixel-btn pixel-btn-accent h-9 sm:h-8 px-2.5 2xl:px-3 text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <FileText size={13} weight="bold" />
            <span>Resume</span>
          </button>
        </div>
      </div>
    </header>
  );
}
