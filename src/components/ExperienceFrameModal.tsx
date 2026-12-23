import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Cpu,
  Flask,
  GraduationCap,
  ListBullets,
  X,
} from '@phosphor-icons/react';
import { EXPERIENCE } from '../data/portfolio';

interface ExperienceFrameModalProps {
  frameIndex: number;
  onChangeFrame: (index: number) => void;
  onOpenTimeline: () => void;
  onClose: () => void;
}

const FRAME_THEMES = [
  {
    galleryTitle: 'Gallery Plate I · Research',
    accent: '#79b88b',
    artBg: 'linear-gradient(135deg, #1f3b32 0%, #2a5343 55%, #162621 100%)',
    icon: Flask,
  },
  {
    galleryTitle: 'Gallery Plate II · Flagship Build',
    accent: '#e8944f',
    artBg: 'linear-gradient(135deg, #3c2224 0%, #5e3828 55%, #231618 100%)',
    icon: Cpu,
  },
  {
    galleryTitle: 'Gallery Plate III · Academics & Hackathons',
    accent: '#b794f6',
    artBg: 'linear-gradient(135deg, #272042 0%, #443366 55%, #181429 100%)',
    icon: GraduationCap,
  },
];

export function ExperienceFrameModal({
  frameIndex,
  onChangeFrame,
  onOpenTimeline,
  onClose,
}: ExperienceFrameModalProps) {
  const safeIndex = ((frameIndex % EXPERIENCE.length) + EXPERIENCE.length) % EXPERIENCE.length;
  const item = EXPERIENCE[safeIndex];
  const theme = FRAME_THEMES[safeIndex] ?? FRAME_THEMES[0];
  const Icon = theme.icon;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeFrame((safeIndex + 1) % EXPERIENCE.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeFrame((safeIndex - 1 + EXPERIENCE.length) % EXPERIENCE.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [safeIndex, onChangeFrame, onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#100b16]/82 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery frame: ${item.role}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl flex flex-col items-center">
        {/* Soft Brass Gallery Spotlight Cone */}
        <div className="hidden sm:flex flex-col items-center -mb-1 pointer-events-none" aria-hidden="true">
          <div className="w-16 h-3 rounded-t-full bg-[#b58d4d] border-2 border-[#23160f]" />
          <div className="w-56 h-5 bg-gradient-to-b from-[#ffe2a3]/28 to-transparent" />
        </div>

        {/* Heavy Walnut & Brass Museum Picture Frame */}
        <div className="w-full rounded-[4px] border-[8px] border-[#523522] bg-[#2a1d19] shadow-[0_0_0_2px_#1a100c,0_0_0_4px_#a8844c,0_16px_38px_rgba(0,0,0,0.65)] overflow-hidden">
          {/* Inner Warm Cream Mat Border */}
          <div className="p-3 sm:p-5 bg-[#e6dcc6] border-2 border-[#8c6b3a]">
            <article className="rounded-[2px] border-2 border-[#473326] bg-[#1e1a28] text-[#f5f0e7] overflow-hidden">
              {/* Illustrated Frame Banner */}
              <div
                className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3"
                style={{ background: theme.artBg }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-11 h-11 rounded-[3px] border-2 border-[#161015] flex items-center justify-center shrink-0 shadow-[2px_2px_0_rgba(0,0,0,0.45)]"
                    style={{ backgroundColor: theme.accent, color: '#181113' }}
                  >
                    <Icon size={24} weight="duotone" />
                  </span>
                  <div className="min-w-0">
                    <div
                      className="font-pixel text-[9px] sm:text-[10px] tracking-wider"
                      style={{ color: theme.accent }}
                    >
                      {theme.galleryTitle}
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-[#f7f2e8] leading-snug">
                      {item.role}
                    </h2>
                  </div>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close gallery frame"
                  className="pixel-btn h-8 w-8 bg-[#221a28]/85 text-[#f5f0e7] hover:bg-[#35293e] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X size={15} weight="bold" />
                </button>
              </div>

              {/* Museum Placard Body */}
              <div className="drawer-scroll max-h-[58dvh] overflow-y-auto p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#38314d]">
                  <span className="text-sm font-semibold text-[#e6dfd3]">{item.org}</span>
                  <span className="px-2.5 py-0.5 text-[11px] font-mono-code rounded-[2px] bg-[#161321] border border-[#4a4166] text-[#e8944f]">
                    {item.period}
                  </span>
                </div>

                <p className="text-sm text-[#e0d8eb] leading-relaxed">{item.summary}</p>

                <ul className="space-y-2 text-[13px] text-[#d3cadf] list-disc list-inside leading-relaxed">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#38314d]">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-[10px] font-mono-code rounded-[2px] bg-[#161321] border border-[#3f3857] text-[#c7bdd6]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="pixel-btn pixel-btn-accent px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <span>{item.linkLabel ?? 'Source Repo'}</span>
                      <ArrowSquareOut size={12} weight="bold" />
                    </a>
                  )}
                </div>
              </div>

              {/* Brass Bottom Switcher */}
              <div className="px-4 py-3 bg-[#171320] border-t border-[#38314d] flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTimeline();
                  }}
                  className="pixel-btn px-3 py-1.5 text-xs bg-[#262136] text-[#f2eee4] hover:bg-[#322c47] flex items-center gap-1.5 cursor-pointer"
                >
                  <ListBullets size={13} weight="bold" />
                  <span>Full Timeline</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-[11px] text-[#b4a9c4]">
                    Frame {safeIndex + 1}/{EXPERIENCE.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeFrame((safeIndex - 1 + EXPERIENCE.length) % EXPERIENCE.length)}
                    aria-label="Previous gallery frame"
                    className="pixel-btn h-8 w-8 bg-[#262136] text-[#f2eee4] hover:bg-[#322c47] flex items-center justify-center cursor-pointer"
                  >
                    <ArrowLeft size={14} weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFrame((safeIndex + 1) % EXPERIENCE.length)}
                    aria-label="Next gallery frame"
                    className="pixel-btn h-8 w-8 bg-[#262136] text-[#f2eee4] hover:bg-[#322c47] flex items-center justify-center cursor-pointer"
                  >
                    <ArrowRight size={14} weight="bold" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
