import { useEffect, useRef } from 'react';
import { ArrowSquareOut, DownloadSimple, Printer, X } from '@phosphor-icons/react';
import {
  CERTIFICATIONS,
  EXPERIENCE,
  OPEN_SOURCE_CONTRIBUTIONS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolio';

interface QuickResumeViewProps {
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function QuickResumeView({ onClose }: QuickResumeViewProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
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
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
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
      className="fixed inset-0 z-50 bg-[#0b0a12]/80 overflow-y-auto p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Printable quick resume view"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className="print-sheet pixel-panel max-w-[820px] mx-auto p-6 sm:p-8 space-y-6"
      >
        <div className="no-print flex items-center justify-between gap-3 pb-4 border-b-2 border-[#3e3857]">
          <div className="font-pixel text-[11px] text-[#e8944f]">
            Quick Resume View
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={PROFILE.resumePdfUrl}
              download="Vishwajeet_Borade_Resume.pdf"
              className="pixel-btn px-3 py-1.5 bg-[#262238] text-[#f5f0e7] hover:text-[#e8944f] text-xs font-semibold flex items-center gap-1.5"
            >
              <DownloadSimple size={14} weight="bold" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="pixel-btn pixel-btn-accent px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} weight="bold" />
              <span>Save / Print</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume view"
              className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
            >
              <X size={16} weight="bold" />
            </button>
          </div>
        </div>

        <header className="border-b border-[#3e3857] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#f5f0e7]">{PROFILE.name}</h1>
            <p className="text-sm text-[#e8944f] mt-0.5">{PROFILE.subtitle}</p>
          </div>
          <div className="text-xs font-mono-code text-[#bbb3c9] sm:text-right space-y-0.5">
            <div>{PROFILE.location}</div>
            <div>{PROFILE.email}</div>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#e8944f] hover:underline inline-flex items-center gap-1"
            >
              <span>github.com/{PROFILE.githubUsername}</span>
              <ArrowSquareOut size={11} />
            </a>
            <div>
              <a
                href={PROFILE.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#bbb3c9] hover:text-[#e8944f] hover:underline inline-flex items-center gap-1"
              >
                <span>x.com/{PROFILE.twitterHandle.replace('@', '')}</span>
                <ArrowSquareOut size={11} />
              </a>
            </div>
          </div>
        </header>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-[11px] text-[#e8944f]">Education</h2>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="font-semibold text-[#f5f0e7]">
              {PROFILE.education.institution}
            </span>
            <span className="font-mono-code text-xs text-[#bbb3c9]">
              {PROFILE.education.period}
            </span>
          </div>
          <p className="text-sm text-[#d6cfe0]">
            {PROFILE.education.degree} · CGPA: {PROFILE.education.cgpa}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-pixel text-[11px] text-[#e8944f]">Experience</h2>
          {EXPERIENCE.filter((e) => e.id !== 'mit-csn').map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-semibold text-[#f5f0e7]">
                  {item.role} · {item.org}
                </span>
                <span className="font-mono-code text-xs text-[#bbb3c9]">
                  {item.period}
                </span>
              </div>
              <ul className="list-disc list-inside text-xs text-[#d0c9db] space-y-0.5 leading-relaxed">
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-pixel text-[11px] text-[#e8944f]">Projects</h2>
          <div className="space-y-2.5">
            {PROJECTS.map((project) => (
              <div key={project.id} className="space-y-0.5">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#f5f0e7]">
                    {project.title}{' '}
                    <span className="font-normal text-[#bbb3c9]">
                      — {project.subtitle}
                    </span>
                  </span>
                  <span className="font-mono-code text-[11px] text-[#bbb3c9]">
                    {project.period}
                  </span>
                </div>
                <p className="text-xs text-[#d0c9db] leading-relaxed">
                  {project.summary} ({project.stack.join(', ')})
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-pixel text-[11px] text-[#e8944f]">
            Open-Source Contributions
          </h2>
          <ul className="list-disc list-inside text-xs text-[#d0c9db] space-y-1 leading-relaxed">
            {OPEN_SOURCE_CONTRIBUTIONS.map((c) => (
              <li key={c.id}>
                <span className="font-semibold text-[#f5f0e7]">{c.repo}:</span>{' '}
                {c.title} ({c.impact})
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#3e3857]">
          <div className="space-y-1.5">
            <h2 className="font-pixel text-[11px] text-[#e8944f]">Skills</h2>
            {SKILL_GROUPS.map((g) => (
              <p key={g.category} className="text-xs text-[#d0c9db]">
                <span className="font-semibold text-[#f5f0e7]">{g.category}:</span>{' '}
                {g.items.join(', ')}
              </p>
            ))}
          </div>
          <div className="space-y-1.5">
            <h2 className="font-pixel text-[11px] text-[#e8944f]">
              Certifications
            </h2>
            {CERTIFICATIONS.map((cert) => (
              <p key={cert.title} className="text-xs text-[#d0c9db]">
                {cert.title} · {cert.issuer} ({cert.year})
              </p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
