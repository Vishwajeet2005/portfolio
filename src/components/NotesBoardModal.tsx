import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  PushPin,
  X,
} from '@phosphor-icons/react';
import { BOARD_NOTES, type BoardNote, type NoteCategory } from '../data/notes';

interface NotesBoardModalProps {
  onClose: () => void;
}

type FilterValue = 'All' | NoteCategory;

const FILTERS: FilterValue[] = ['All', 'AI Systems', 'Engineering', 'Research', 'Building', 'Lessons'];

export function NotesBoardModal({ onClose }: NotesBoardModalProps) {
  const [filter, setFilter] = useState<FilterValue>('All');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const visibleNotes =
    filter === 'All'
      ? BOARD_NOTES
      : BOARD_NOTES.filter((n) => n.category === filter);

  const activeIndex = activeNoteId
    ? visibleNotes.findIndex((n) => n.id === activeNoteId)
    : -1;
  const activeNote: BoardNote | null = activeIndex >= 0 ? visibleNotes[activeIndex] : null;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeNoteId) {
          setActiveNoteId(null);
        } else {
          onClose();
        }
        return;
      }
      if (activeNote && visibleNotes.length > 1) {
        if (e.key === 'ArrowRight') {
          const next = visibleNotes[(activeIndex + 1) % visibleNotes.length];
          setActiveNoteId(next.id);
        } else if (e.key === 'ArrowLeft') {
          const prev = visibleNotes[(activeIndex - 1 + visibleNotes.length) % visibleNotes.length];
          setActiveNoteId(prev.id);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeNote, activeNoteId, activeIndex, visibleNotes, onClose]);

  const handleStep = (delta: number) => {
    if (visibleNotes.length === 0 || activeIndex < 0) return;
    const next = visibleNotes[(activeIndex + delta + visibleNotes.length) % visibleNotes.length];
    setActiveNoteId(next.id);
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#0b0a12]/78 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Corkboard — Notes and Thoughts"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (activeNoteId) {
            setActiveNoteId(null);
          } else {
            onClose();
          }
        }
      }}
    >
      {/* Heavy Wooden Corkboard Frame */}
      <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-[4px] border-[6px] border-[#4a2e1d] shadow-[0_0_0_2px_#1b100b,8px_8px_0_#0b0a12] overflow-hidden bg-[#2b1a12]">
        {/* Header Rail */}
        <header className="px-5 py-3.5 bg-[#382317] border-b-2 border-[#21130c] flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div>
            <div className="font-pixel text-[10px] text-[#f2b65c] flex items-center gap-1.5">
              <PushPin size={14} weight="fill" />
              <span>Dev Studio Corkboard</span>
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-[#f7f0e2]">
              Notes &amp; Thoughts
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close corkboard"
            className="pixel-btn h-8 w-8 bg-[#4d3223] text-[#f7f0e2] hover:bg-[#5e3f2d] border-[#21130c] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X size={16} weight="bold" />
          </button>
        </header>

        {/* Filter Bar */}
        {!activeNote && (
          <div className="px-5 py-2.5 bg-[#2f1d13] border-b border-[#1f120b] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter notes">
              {FILTERS.map((cat) => {
                const selected = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(cat)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-[2px] border cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#e8944f] border-[#b56224] text-[#1c120a] font-semibold'
                        : 'bg-[#422a1d] border-[#5c3c29] text-[#eadbc8] hover:bg-[#523525]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <span className="font-mono-code text-[10px] text-[#d6bfa3]">
              Click any note to read
            </span>
          </div>
        )}

        {/* Corkboard Surface */}
        <div
          className="drawer-scroll flex-1 overflow-y-auto p-5 sm:p-7"
          style={{
            backgroundColor: '#8f623e',
            backgroundImage:
              'radial-gradient(rgba(52, 29, 14, 0.24) 1px, transparent 1px), radial-gradient(rgba(235, 196, 148, 0.14) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
            backgroundPosition: '0 0, 7px 7px',
            boxShadow: 'inset 0 0 42px rgba(24, 12, 6, 0.55)',
          }}
        >
          {activeNote ? (
            /* Expanded Sticky Note Reader */
            <div className="max-w-2xl mx-auto py-2 animate-fade-in">
              <article
                className="relative rounded-[2px] p-6 sm:p-8 shadow-[6px_10px_22px_rgba(14,8,4,0.5)] border-b-[5px]"
                style={{
                  backgroundColor: activeNote.paperColor,
                  borderColor: activeNote.paperEdge,
                  color: '#211712',
                }}
              >
                {/* Pushpin */}
                <span
                  aria-hidden="true"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border-2 border-[#1f130d] shadow-[2px_3px_0_rgba(15,8,4,0.45)] flex items-center justify-center"
                  style={{ backgroundColor: activeNote.pinColor }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/55 -translate-x-0.5 -translate-y-0.5" />
                </span>

                <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-black/15">
                  <span className="font-mono-code text-[11px] font-semibold uppercase tracking-wide text-[#473124]">
                    {activeNote.category}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#5c4334]">
                    {activeNote.date}
                  </span>
                </div>

                <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[#1c120d] leading-snug tracking-tight">
                  {activeNote.title}
                </h3>

                <div className="mt-4 space-y-3.5 text-[15px] text-[#2b1d16] leading-relaxed">
                  {activeNote.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-black/15 flex items-center justify-between gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setActiveNoteId(null)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-[2px] bg-[#241811] text-[#f7f0e2] hover:bg-[#3b261b] flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={13} weight="bold" />
                    <span>All notes</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {activeNote.relatedUrl && activeNote.relatedLabel && (
                      <a
                        href={activeNote.relatedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 text-xs font-medium rounded-[2px] border border-[#3a261b]/40 bg-white/40 hover:bg-white/65 text-[#1c120d] flex items-center gap-1"
                      >
                        <span>{activeNote.relatedLabel}</span>
                        <ArrowSquareOut size={12} />
                      </a>
                    )}
                    {visibleNotes.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStep(-1)}
                          aria-label="Previous note"
                          className="h-8 w-8 rounded-[2px] bg-black/10 hover:bg-black/20 text-[#1c120d] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowLeft size={14} weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStep(1)}
                          aria-label="Next note"
                          className="h-8 w-8 rounded-[2px] bg-black/10 hover:bg-black/20 text-[#1c120d] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowRight size={14} weight="bold" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          ) : (
            /* Large Pinned Sticky Notes Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveNoteId(note.id)}
                  className="sticky-note group relative text-left rounded-[2px] p-5 min-h-[188px] flex flex-col justify-between border-b-[4px] shadow-[3px_6px_12px_rgba(18,10,5,0.42)] hover:shadow-[6px_12px_20px_rgba(18,10,5,0.5)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#fff4d6]"
                  style={
                    {
                      backgroundColor: note.paperColor,
                      borderColor: note.paperEdge,
                      color: '#211712',
                      '--note-tilt': `${note.tiltDeg}deg`,
                    } as CSSProperties
                  }
                >
                  {/* Tactile pushpin */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-[#1f130d] shadow-[1px_2px_0_rgba(15,8,4,0.45)] flex items-center justify-center group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: note.pinColor }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white/55 -translate-x-0.5 -translate-y-0.5" />
                  </span>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-code text-[#4f392c] pt-1">
                      <span className="uppercase font-semibold">{note.category}</span>
                      <span>{note.date}</span>
                    </div>
                    <h3 className="text-[15px] font-bold leading-snug text-[#1b120d]">
                      {note.title}
                    </h3>
                    <p className="text-xs text-[#38271f] leading-relaxed">
                      {note.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-black/10 flex items-center justify-between text-[11px] font-semibold text-[#301e15]">
                    <span>Open note</span>
                    <ArrowRight
                      size={13}
                      weight="bold"
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
