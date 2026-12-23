import {
  Crown,
  EnvelopeSimple,
  FolderOpen,
  GitBranch,
  House,
  Medal,
  MusicNotes,
  NotePencil,
  Stack,
} from '@phosphor-icons/react';
import { ROOMS } from '../data/portfolio';
import type { RoomId } from '../types';

const ROOM_ICONS: Record<RoomId, typeof House> = {
  about: House,
  projects: FolderOpen,
  opensource: GitBranch,
  skills: Stack,
  experience: Medal,
  contact: EnvelopeSimple,
};

const ROOM_ACCENTS: Record<RoomId, string> = {
  about: '#e8944f',
  projects: '#7cb3d9',
  opensource: '#79b88b',
  skills: '#e5c05b',
  experience: '#d99a7c',
  contact: '#e8944f',
};

interface MobileExplorerProps {
  activeRoom: RoomId | null;
  onOpenRoom: (roomId: RoomId) => void;
  onOpenSwing: () => void;
  onOpenTreehouse: () => void;
  onOpenNotes: () => void;
}

/**
 * Thumb-friendly mobile companion below the pixel house canvas (`md:hidden`).
 * Keeps desktop 100% pure pixel-house while making phones fast and effortless.
 */
export function MobileExplorer({
  activeRoom,
  onOpenRoom,
  onOpenSwing,
  onOpenTreehouse,
  onOpenNotes,
}: MobileExplorerProps) {
  return (
    <section
      aria-label="Quick room and activity navigation"
      className="md:hidden space-y-2.5 pt-0.5"
    >
      <div className="flex items-center justify-between px-0.5">
        <h2 className="font-pixel text-[10px] text-[#e8944f] tracking-wider uppercase">
          Rooms
        </h2>
        <span className="text-[11px] text-[#938aa6]">Tap to open</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {ROOMS.map((room) => {
          const Icon = ROOM_ICONS[room.id];
          const accent = ROOM_ACCENTS[room.id];
          const isActive = activeRoom === room.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onOpenRoom(room.id)}
              className={`pixel-btn min-h-[60px] px-3 py-2.5 text-left flex items-center gap-2.5 cursor-pointer ${
                isActive
                  ? 'bg-[#2e2943] border-[#e8944f]'
                  : 'bg-[#1d1b2a] hover:bg-[#252236]'
              }`}
            >
              <span
                className="w-8 h-8 rounded-[2px] border border-[#3e3857] bg-[#151320] flex items-center justify-center shrink-0"
                style={{ color: accent }}
              >
                <Icon size={17} weight="duotone" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-[13px] font-bold text-[#f5f0e7] truncate">
                  {room.shortLabel}
                </span>
                <span className="block text-[11px] text-[#938aa6] truncate mt-0.5">
                  {room.roomName}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <button
          type="button"
          onClick={onOpenSwing}
          className="pixel-btn min-h-[48px] px-2 py-2 bg-[#1a1826] hover:bg-[#242034] flex flex-col items-center justify-center gap-1 cursor-pointer"
        >
          <MusicNotes size={16} weight="duotone" className="text-[#e8944f]" />
          <span className="text-[11px] font-medium text-[#e6dfd3]">Jukebox</span>
        </button>
        <button
          type="button"
          onClick={onOpenTreehouse}
          className="pixel-btn min-h-[48px] px-2 py-2 bg-[#1a1826] hover:bg-[#242034] flex flex-col items-center justify-center gap-1 cursor-pointer"
        >
          <Crown size={16} weight="duotone" className="text-[#79b88b]" />
          <span className="text-[11px] font-medium text-[#e6dfd3]">Mini Chess</span>
        </button>
        <button
          type="button"
          onClick={onOpenNotes}
          className="pixel-btn min-h-[48px] px-2 py-2 bg-[#1a1826] hover:bg-[#242034] flex flex-col items-center justify-center gap-1 cursor-pointer"
        >
          <NotePencil size={16} weight="duotone" className="text-[#e5c05b]" />
          <span className="text-[11px] font-medium text-[#e6dfd3]">Notes</span>
        </button>
      </div>
    </section>
  );
}
