import { useEffect, useRef, type ReactNode } from 'react';
import { X } from '@phosphor-icons/react';
import type { RoomMeta } from '../types';

interface RoomDrawerProps {
  room: RoomMeta;
  onClose: () => void;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function RoomDrawer({ room, onClose, children }: RoomDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-end md:items-stretch md:justify-end bg-[#0b0a12]/65 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={panelRef}
        className="pixel-panel animate-drawer-in w-full md:w-[540px] lg:w-[600px] max-h-[88dvh] md:max-h-full md:h-full flex flex-col border-b-0 md:border-y-0 md:border-r-0 rounded-b-none md:rounded-none overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#232033] border-b-2 border-[#453f5e] flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="font-pixel text-[11px] text-[#e8944f] tracking-wider">
              {room.roomName} · Floor {room.floor === 0 ? '1' : '2'}
            </div>
            <h2
              id="room-drawer-title"
              className="mt-1 text-xl font-bold text-[#f5f0e7] tracking-tight"
            >
              {room.shortLabel}
            </h2>
            <p className="mt-0.5 text-sm text-[#bbb3c9]">{room.tagline}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close room panel"
            className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] hover:bg-[#3a3452] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="drawer-scroll flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {children}
        </div>
      </aside>
    </div>
  );
}
