import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Briefcase,
  Code,
  EnvelopeSimple,
  Images,
  LockSimple,
  Wrench,
  X,
} from '@phosphor-icons/react';
import { FREELANCE_OFFERINGS, PROJECTS } from '../../data/portfolio';
import type { ProjectCategory, ProjectImage, RoomId } from '../../types';

type FilterValue = 'all' | ProjectCategory;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'featured', label: 'Featured' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'in-progress', label: 'Building' },
];

interface ProjectsRoomProps {
  onJumpToRoom: (roomId: RoomId) => void;
  initialFilter?: FilterValue;
}

export function ProjectsRoom({ onJumpToRoom, initialFilter = 'all' }: ProjectsRoomProps) {
  const [filter, setFilter] = useState<FilterValue>(initialFilter);
  const [lightbox, setLightbox] = useState<{
    title: string;
    images: ProjectImage[];
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index - 1 + prev.images.length) % prev.images.length,
              }
            : null,
        );
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightbox]);

  const visible =
    filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(filter));

  return (
    <div className="space-y-5">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.value)}
              className={`pixel-btn px-3 py-1.5 text-xs font-medium cursor-pointer ${
                active
                  ? 'pixel-btn-accent'
                  : 'bg-[#252236] text-[#d6cfe0] hover:bg-[#2f2b42]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Freelance services strip */}
      {(filter === 'all' || filter === 'freelance') && (
        <section className="pixel-card p-4 space-y-3 border-[#e8944f]/60">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
              <Briefcase size={15} weight="duotone" />
              <span>Available for Freelance Sprints</span>
            </div>
            <button
              type="button"
              onClick={() => onJumpToRoom('contact')}
              className="pixel-btn pixel-btn-accent px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <EnvelopeSimple size={12} weight="bold" />
              <span>Send a note</span>
            </button>
          </div>
          <p className="text-xs text-[#d6cfe0] leading-relaxed">
            Scoped backend, LLM orchestration, and full-stack MVP engagements built with
            clean tests, deployment scripts, and clear handoff documentation.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FREELANCE_OFFERINGS.map((service) => (
              <div
                key={service.title}
                className="p-2.5 bg-[#1b1827] border border-[#3e3857] rounded-[2px]"
              >
                <div className="text-xs font-semibold text-[#f5f0e7]">
                  {service.title}
                </div>
                <p className="mt-1 text-[11px] text-[#bbb3c9] leading-relaxed">
                  {service.description}
                </p>
                <div className="mt-2 font-mono-code text-[10px] text-[#e8944f]">
                  {service.typicalScope}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Project cards with screenshots & engineering tradeoff write-up */}
      {visible.length > 0 && (
        <div className="space-y-3.5">
          {visible.map((project) => (
            <article key={project.id} className="pixel-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#f5f0e7]">
                      {project.title}
                    </h3>
                    {project.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono-code rounded-[2px] border bg-[#e8944f]/15 border-[#e8944f]/60 text-[#f3b780]">
                        {project.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#bbb3c9] mt-0.5">
                    {project.subtitle} · {project.period}
                  </p>
                </div>

                {project.links.length > 0 ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {project.links.map((link) => (
                      <a
                        key={link.url + link.label}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="pixel-btn px-2 py-1 bg-[#1e1b2c] text-[#f5f0e7] hover:text-[#e8944f] text-[11px] flex items-center gap-1 whitespace-nowrap"
                      >
                        <Code size={12} />
                        <span>{link.label}</span>
                        <ArrowSquareOut size={11} />
                      </a>
                    ))}
                  </div>
                ) : project.confidentialNote ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono-code bg-[#191724] border border-[#453f5e] text-[#bbb3c9] rounded-[2px] shrink-0">
                    <LockSimple size={11} />
                    <span>Private Repo</span>
                  </span>
                ) : null}
              </div>

              {/* Project screenshots / mockup gallery (click to zoom!) */}
              {project.images && project.images.length > 0 && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        title: project.title,
                        images: project.images!,
                        index: 0,
                      })
                    }
                    className="group relative block w-full overflow-hidden rounded-[2px] border border-[#453f5e] hover:border-[#e8944f] bg-[#14121d] cursor-pointer text-left"
                  >
                    <img
                      src={project.images[0].src}
                      alt={project.images[0].caption}
                      loading="lazy"
                      className="w-full h-44 sm:h-48 object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 text-[10px] font-mono-code bg-[#12101c]/85 border border-[#e8944f]/70 text-[#f5f0e7] rounded-[2px] flex items-center gap-1">
                      <Images size={11} />
                      <span>
                        {project.images.length > 1
                          ? `View ${project.images.length} screenshots`
                          : 'Zoom mockup'}
                      </span>
                    </span>
                  </button>

                  {project.images.length > 1 && (
                    <div className="flex gap-1.5 overflow-x-auto pb-1 drawer-scroll">
                      {project.images.map((img, idx) => (
                        <button
                          key={img.src}
                          type="button"
                          onClick={() =>
                            setLightbox({
                              title: project.title,
                              images: project.images!,
                              index: idx,
                            })
                          }
                          aria-label={`View screenshot: ${img.caption}`}
                          className="shrink-0 w-16 h-10 overflow-hidden rounded-[2px] border border-[#453f5e] hover:border-[#e8944f] cursor-pointer bg-[#14121d]"
                        >
                          <img
                            src={img.src}
                            alt={img.caption}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="text-sm text-[#d6cfe0] leading-relaxed">{project.summary}</p>

              {/* Key Engineering Tradeoff */}
              <div className="p-2.5 bg-[#191724] border-l-2 border-[#e8944f] rounded-r-[2px] space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-mono-code text-[#e8944f] uppercase tracking-wider">
                  <Wrench size={12} />
                  <span>Hardest Problem &amp; Fix</span>
                </div>
                <p className="text-xs text-[#e6dfd3] leading-relaxed">
                  {project.challenge}
                </p>
              </div>

              {project.confidentialNote && (
                <p className="text-[11px] font-mono-code text-[#bbb3c9]">
                  Note: {project.confidentialNote}
                </p>
              )}

              {/* Metrics */}
              <div className="flex flex-wrap gap-2">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="px-2.5 py-1 bg-[#191724] border border-[#3a3452] rounded-[2px]"
                  >
                    <span className="font-mono-code text-xs font-semibold text-[#f5f0e7]">
                      {m.value}
                    </span>{' '}
                    <span className="text-[11px] text-[#bbb3c9]">{m.label}</span>
                  </div>
                ))}
              </div>

              {/* Key highlights */}
              <ul className="space-y-1 text-xs text-[#d0c9db] list-disc list-inside leading-relaxed">
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>

              {/* Tech tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 text-[11px] font-mono-code bg-[#1b1926] border border-[#3c3654] text-[#bbb3c9] rounded-[2px]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {filter === 'freelance' && (
        <div className="pixel-card p-4 text-xs text-[#d6cfe0] leading-relaxed space-y-2">
          <div className="font-semibold text-[#f5f0e7]">How engagements work</div>
          <p>
            Send a brief scope in the Contact room (problem, target stack, and deadline).
            I reply with a milestone breakdown, architecture plan, and fixed sprint quote.
          </p>
        </div>
      )}

      {/* Fullscreen Screenshot Lightbox */}
      {lightbox && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#09080f]/92 flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.title} screenshot viewer`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <div className="pixel-panel max-w-4xl w-full overflow-hidden">
            <div className="px-4 py-3 bg-[#232033] border-b border-[#453f5e] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-[#e8944f]">
                  {lightbox.title} · {lightbox.index + 1}/{lightbox.images.length}
                </div>
                <p className="text-xs text-[#d6cfe0] truncate mt-0.5">
                  {lightbox.images[lightbox.index].caption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close screenshot viewer"
                className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} weight="bold" />
              </button>
            </div>
            <div className="p-3 bg-[#100e17] flex items-center justify-center">
              <img
                src={lightbox.images[lightbox.index].src}
                alt={lightbox.images[lightbox.index].caption}
                className="max-h-[72dvh] w-auto max-w-full rounded-[2px] border border-[#3a3452]"
              />
            </div>
            {lightbox.images.length > 1 && (
              <div className="px-4 py-2.5 bg-[#1d1a2b] border-t border-[#3a3452] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              (prev.index - 1 + prev.images.length) %
                              prev.images.length,
                          }
                        : null,
                    )
                  }
                  className="pixel-btn px-3 py-1.5 bg-[#252236] text-[#f5f0e7] text-xs flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? { ...prev, index: (prev.index + 1) % prev.images.length }
                        : null,
                    )
                  }
                  className="pixel-btn px-3 py-1.5 bg-[#252236] text-[#f5f0e7] text-xs flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
