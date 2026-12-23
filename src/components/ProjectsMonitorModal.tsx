import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Desktop,
  ListBullets,
  LockSimple,
  MoonStars,
  SquaresFour,
  Wrench,
  X,
} from '@phosphor-icons/react';
import monitorWallpaperUrl from '../assets/projects/monitor-wallpaper.webp';
import { PROJECTS } from '../data/portfolio';
import type { ProjectCategory, ProjectImage, ProjectItem } from '../types';
import { ProjectAppIcon } from './ProjectAppIcons';

interface ProjectsMonitorModalProps {
  onClose: () => void;
  onOpenFullDrawer: () => void;
}

type FilterValue = 'all' | ProjectCategory;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'featured', label: 'Featured' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'in-progress', label: 'Building' },
];

const DOCK_IDS = ['nexus', 'dtcm', 'echoes-of-truth', 'dermai', 'network-guard-ml'];

function useOsClock(): string {
  const format = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function ProjectsMonitorModal({
  onClose,
  onOpenFullDrawer,
}: ProjectsMonitorModalProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    title: string;
    images: ProjectImage[];
    index: number;
  } | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const clock = useOsClock();

  const visibleApps =
    filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(filter));

  const activeIndex = activeId
    ? PROJECTS.findIndex((p) => p.id === activeId)
    : -1;
  const activeProject: ProjectItem | null =
    activeIndex >= 0 ? PROJECTS[activeIndex] : null;

  const dockApps = DOCK_IDS.map((id) => PROJECTS.find((p) => p.id === id)).filter(
    (p): p is ProjectItem => Boolean(p),
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
        } else if (activeId) {
          setActiveId(null);
        } else {
          onClose();
        }
        return;
      }
      if (lightbox && lightbox.images.length > 1) {
        if (e.key === 'ArrowRight') {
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
        return;
      }
      if (activeProject && PROJECTS.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveId(PROJECTS[(activeIndex + 1) % PROJECTS.length].id);
        } else if (e.key === 'ArrowLeft') {
          setActiveId(PROJECTS[(activeIndex - 1 + PROJECTS.length) % PROJECTS.length].id);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeId, activeProject, activeIndex, lightbox, onClose]);

  const handleStep = (delta: number) => {
    if (activeIndex < 0) return;
    setActiveId(PROJECTS[(activeIndex + delta + PROJECTS.length) % PROJECTS.length].id);
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-5 bg-[#06060b]/84 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="StudioOS — Real Desktop Monitor"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (lightbox) {
            setLightbox(null);
          } else if (activeId) {
            setActiveId(null);
          } else {
            onClose();
          }
        }
      }}
    >
      {/* Realistic Physical Monitor Chassis */}
      <div className="w-full max-w-5xl flex flex-col items-center">
        <div className="w-full rounded-[14px] p-[9px] pb-0 bg-gradient-to-b from-[#2f3342] via-[#1c1f29] to-[#14161e] border border-[#4a4f63] shadow-[0_22px_50px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.16)] flex flex-col max-h-[90dvh]">
          {/* Active Monitor Screen */}
          <div className="relative rounded-[6px] overflow-hidden border border-black bg-[#040407] flex flex-col min-h-[480px] sm:min-h-[540px] max-h-[78dvh]">
            {/* Real Night Moon & Planet Wallpaper */}
            <img
              src={monitorWallpaperUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Subtle edge vignette keeping moon bright & text ultra-legible */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0.02) 28%, rgba(4,4,10,0.52) 100%)',
              }}
            />

            {/* Top Translucent OS Menu Bar */}
            <header className="relative z-10 h-9 px-3 bg-[#090a10]/72 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#f5f0e7] shrink-0">
                  <MoonStars size={13} weight="fill" className="text-[#ffd480]" />
                  <span>StudioOS</span>
                </span>
                <span className="hidden sm:inline text-white/20" aria-hidden="true">|</span>
                <div
                  className="hidden sm:flex items-center gap-0.5"
                  role="tablist"
                  aria-label="Filter desktop apps"
                >
                  {FILTERS.map((f) => {
                    const active = filter === f.value;
                    return (
                      <button
                        key={f.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setFilter(f.value);
                          setActiveId(null);
                        }}
                        className={`px-2 py-0.5 text-[11px] rounded-[4px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/18 text-white font-semibold'
                            : 'text-[#c9c6d6] hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullDrawer();
                  }}
                  className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] text-[10px] font-mono-code text-[#d6d3e2] hover:bg-white/12 hover:text-white cursor-pointer"
                >
                  <ListBullets size={12} />
                  <span>List view</span>
                </button>
                <span className="font-mono-code text-[11px] text-[#e8e3d9] tabular-nums">
                  {clock}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close monitor"
                  className="w-6 h-6 rounded-[4px] bg-white/10 hover:bg-[#e5534b] text-[#f5f0e7] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={13} weight="bold" />
                </button>
              </div>
            </header>

            {/* Mobile Filter Strip */}
            {!activeProject && (
              <div className="relative z-10 sm:hidden px-3 py-1.5 bg-[#090a10]/65 backdrop-blur-md border-b border-white/10 flex gap-1 overflow-x-auto">
                {FILTERS.map((f) => {
                  const active = filter === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setFilter(f.value)}
                      className={`px-2 py-0.5 text-[10px] rounded-[4px] whitespace-nowrap cursor-pointer ${
                        active ? 'bg-white/20 text-white font-semibold' : 'text-[#c9c6d6]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Desktop Canvas Area */}
            <div className="relative z-10 flex-1 overflow-y-auto drawer-scroll p-4 sm:p-5 pb-20 sm:pb-24">
              {activeProject ? (
                /* Floating Glass OS App Window */
                <article className="max-w-3xl mx-auto rounded-[10px] border border-white/18 bg-[#10121b]/92 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-fade-in">
                  {/* Traffic-Light Window Titlebar */}
                  <div className="h-10 px-3.5 bg-[#1b1f2c]/90 border-b border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close monitor"
                        className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-110 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveId(null)}
                        aria-label="Minimize app window"
                        className="w-3 h-3 rounded-full bg-[#febc2e] hover:brightness-110 cursor-pointer"
                      />
                      <span className="w-3 h-3 rounded-full bg-[#28c840]/60" aria-hidden="true" />
                    </div>

                    <div className="flex items-center gap-2 min-w-0">
                      <ProjectAppIcon id={activeProject.id} size={20} className="drop-shadow-none shrink-0" />
                      <h3 className="text-[13px] font-semibold text-[#f5f0e7] truncate">
                        {activeProject.title}
                      </h3>
                      <span className="hidden sm:inline font-mono-code text-[10px] px-1.5 py-0.5 rounded-[4px] bg-white/8 text-[#ffd480]">
                        {activeProject.badge}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveId(null)}
                      aria-label="Back to desktop"
                      className="text-[11px] font-mono-code text-[#c9c6d6] hover:text-white cursor-pointer shrink-0"
                    >
                      Desktop
                    </button>
                  </div>

                  {/* App Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-white/10">
                      <p className="text-sm text-[#d6d3e2]">{activeProject.subtitle}</p>
                      <span className="font-mono-code text-[11px] text-[#9aa4bd]">
                        {activeProject.period}
                      </span>
                    </div>

                    {activeProject.images && activeProject.images.length > 0 && (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              title: activeProject.title,
                              images: activeProject.images!,
                              index: 0,
                            })
                          }
                          className="block w-full overflow-hidden rounded-[6px] border border-white/15 bg-black/50 cursor-zoom-in group"
                        >
                          <img
                            src={activeProject.images[0].src}
                            alt={activeProject.images[0].caption}
                            className="w-full max-h-56 object-cover object-top group-hover:scale-[1.01] transition-transform"
                          />
                        </button>
                        {activeProject.images.length > 1 && (
                          <div className="grid grid-cols-6 gap-1.5">
                            {activeProject.images.map((img, i) => (
                              <button
                                key={img.src}
                                type="button"
                                onClick={() =>
                                  setLightbox({
                                    title: activeProject.title,
                                    images: activeProject.images!,
                                    index: i,
                                  })
                                }
                                className="overflow-hidden rounded-[4px] border border-white/15 hover:border-[#ffd480] cursor-zoom-in bg-black/50"
                              >
                                <img
                                  src={img.src}
                                  alt={img.caption}
                                  className="w-full h-11 object-cover object-top"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-sm text-[#eceaf2] leading-relaxed">
                      {activeProject.summary}
                    </p>

                    <div className="grid grid-cols-3 gap-2">
                      {activeProject.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="p-2.5 rounded-[6px] bg-white/5 border border-white/10"
                        >
                          <div className="font-mono-code text-[10px] text-[#9fa8bf] truncate">
                            {m.label}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-[6px] bg-white/[0.04] border border-white/10 space-y-1">
                      <div className="font-pixel text-[9px] text-[#ffd480] flex items-center gap-1.5">
                        <Wrench size={12} weight="duotone" />
                        <span>Hardest Engineering Challenge</span>
                      </div>
                      <p className="text-xs text-[#d6d3e2] leading-relaxed">
                        {activeProject.challenge}
                      </p>
                    </div>

                    <ul className="space-y-1.5 text-xs text-[#d9d6e4] list-disc list-inside leading-relaxed">
                      {activeProject.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-[10px] font-mono-code rounded-[4px] bg-white/6 border border-white/12 text-[#c9d2e6]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {activeProject.links.length > 0 ? (
                        <div className="flex items-center gap-2">
                          {activeProject.links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="pixel-btn pixel-btn-accent px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"
                            >
                              <span>{link.label}</span>
                              <ArrowSquareOut size={12} weight="bold" />
                            </a>
                          ))}
                        </div>
                      ) : activeProject.confidentialNote ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-code rounded-[4px] bg-white/6 border border-white/12 text-[#d6d3e2]">
                          <LockSimple size={12} weight="duotone" className="text-[#ffd480]" />
                          <span>Private Repo</span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* App Footer Switcher */}
                  <div className="px-4 py-2.5 bg-[#151824]/90 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveId(null)}
                      className="px-2.5 py-1 rounded-[5px] bg-white/8 hover:bg-white/14 text-xs text-[#f5f0e7] flex items-center gap-1.5 cursor-pointer"
                    >
                      <SquaresFour size={13} />
                      <span>All Apps</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStep(-1)}
                        aria-label="Previous project app"
                        className="h-7 px-2.5 rounded-[5px] bg-white/8 hover:bg-white/14 text-xs text-[#f5f0e7] flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft size={12} weight="bold" />
                        <span className="hidden sm:inline">Prev</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStep(1)}
                        aria-label="Next project app"
                        className="h-7 px-2.5 rounded-[5px] bg-white/8 hover:bg-white/14 text-xs text-[#f5f0e7] flex items-center gap-1 cursor-pointer"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ArrowRight size={12} weight="bold" />
                      </button>
                    </div>
                  </div>
                </article>
              ) : (
                /* True Floating Desktop Icons — keeps the crescent moon & planet completely unobstructed! */
                <div className="flex flex-col sm:flex-row sm:justify-between gap-4 min-h-[340px]">
                  <div className="grid grid-cols-3 sm:grid-cols-2 gap-x-3 gap-y-4 w-full sm:w-fit content-start">
                    {visibleApps.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setActiveId(project.id)}
                        className="group w-full sm:w-[104px] p-2 rounded-[10px] hover:bg-white/10 focus-visible:bg-white/14 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ffd480]/70 transition-colors flex flex-col items-center text-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <div className="relative">
                          <ProjectAppIcon
                            id={project.id}
                            size={54}
                            className="group-hover:-translate-y-0.5 group-hover:scale-105 transition-transform"
                          />
                          {project.confidentialNote && (
                            <span
                              title="Private repository"
                              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#12131c] border border-[#ffd480] text-[#ffd480] flex items-center justify-center"
                            >
                              <LockSimple size={9} weight="bold" />
                            </span>
                          )}
                        </div>
                        <span className="text-[11.5px] font-medium text-white leading-tight line-clamp-2 [text-shadow:0_1px_4px_rgba(0,0,0,0.95),0_0_8px_rgba(0,0,0,0.85)]">
                          {project.title}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Subtle desktop wallpaper badge in bottom-right */}
                  <div className="hidden sm:flex flex-col items-end justify-end self-end text-right pointer-events-none select-none pb-2 pr-1">
                    <span className="font-mono-code text-[10px] text-white/45 tracking-wide">
                      Click any app icon to open
                    </span>
                    <span className="font-mono-code text-[10px] text-white/30">
                      {visibleApps.length} projects · StudioOS
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Real Floating Frosted Glass Dock */}
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex justify-center px-3">
              <nav
                aria-label="Monitor dock"
                className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-[14px] bg-[#141622]/72 backdrop-blur-xl border border-white/18 shadow-[0_10px_30px_rgba(0,0,0,0.75)]"
              >
                {dockApps.map((app) => {
                  const running = activeId === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      title={app.title}
                      aria-label={`Open ${app.title}`}
                      onClick={() => setActiveId(app.id)}
                      className="relative group flex flex-col items-center cursor-pointer"
                    >
                      <ProjectAppIcon
                        id={app.id}
                        size={38}
                        className="group-hover:-translate-y-1.5 group-hover:scale-110 transition-transform duration-150"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-1 w-1 h-1 rounded-full transition-opacity ${
                          running ? 'bg-[#ffd480] opacity-100' : 'opacity-0'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="w-px h-7 bg-white/18 mx-0.5" aria-hidden="true" />
                <button
                  type="button"
                  title="Show all desktop apps"
                  aria-label="Show all desktop apps"
                  onClick={() => setActiveId(null)}
                  className="w-9 h-9 rounded-[9px] bg-white/10 hover:bg-white/20 text-[#f5f0e7] flex items-center justify-center transition-all hover:-translate-y-1 cursor-pointer mb-1.5"
                >
                  <Desktop size={18} weight="duotone" />
                </button>
              </nav>
            </div>
          </div>

          {/* Lower Monitor Chin Bezel */}
          <div className="h-7 px-4 flex items-center justify-between text-[10px] font-mono-code tracking-[0.22em] text-[#7c8399] select-none shrink-0">
            <span className="w-4" aria-hidden="true" />
            <span className="uppercase">Vishwajeet</span>
            <span
              className="w-2 h-2 rounded-full bg-[#64f096] shadow-[0_0_8px_#64f096]"
              title="Monitor power ON"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Brushed Metal Monitor Stand Neck & Foot */}
        <div className="hidden sm:flex flex-col items-center pointer-events-none" aria-hidden="true">
          <div className="w-20 h-6 bg-gradient-to-b from-[#161822] via-[#2b2f3f] to-[#1e212d] border-x border-[#4a4f63]" />
          <div className="w-48 h-2.5 rounded-t-[2px] rounded-b-[6px] bg-gradient-to-b from-[#3d4256] to-[#191b24] border border-[#565c73] shadow-[0_8px_18px_rgba(0,0,0,0.65)]" />
        </div>
      </div>

      {/* Screenshot Lightbox */}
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
