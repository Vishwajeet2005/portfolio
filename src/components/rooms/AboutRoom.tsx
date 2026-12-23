import {
  ArrowRight,
  GithubLogo,
  GraduationCap,
  MapPin,
  XLogo,
} from '@phosphor-icons/react';
import { PROFILE } from '../../data/portfolio';
import type { RoomId } from '../../types';

interface AboutRoomProps {
  onJumpToRoom: (roomId: RoomId) => void;
}

export function AboutRoom({ onJumpToRoom }: AboutRoomProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#2a273b] border border-[#453f5e] rounded-[2px] text-xs text-[#bbb3c9]">
          <MapPin size={13} className="text-[#e8944f]" />
          <span>{PROFILE.location}</span>
        </div>
        <h3 className="text-2xl font-bold text-[#f5f0e7] tracking-tight leading-snug">
          {PROFILE.name}
        </h3>
        <p className="text-sm font-medium text-[#e8944f]">{PROFILE.subtitle}</p>
        <div className="space-y-2.5 text-[15px] text-[#d6cfe0] leading-relaxed">
          {PROFILE.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      {/* Snapshot numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PROFILE.quickStats.map((stat) => (
          <div key={stat.label} className="pixel-card p-3">
            <div className="font-mono-code text-lg font-bold text-[#f5f0e7]">
              {stat.value}
            </div>
            <div className="text-[11px] text-[#bbb3c9] mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Education */}
      <section className="pixel-card p-4 space-y-2">
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <GraduationCap size={16} weight="duotone" />
          <span>Education</span>
        </div>
        <div className="text-[15px] font-semibold text-[#f5f0e7]">
          {PROFILE.education.institution}
        </div>
        <div className="text-sm text-[#d6cfe0]">{PROFILE.education.degree}</div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-code text-[#bbb3c9] pt-1">
          <span>{PROFILE.education.period}</span>
          <span>CGPA {PROFILE.education.cgpa}</span>
        </div>
      </section>

      {/* Availability & shortcuts */}
      <div className="border-t-2 border-[#35304a] pt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onJumpToRoom('projects')}
          className="pixel-btn pixel-btn-accent px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <span>Visit Dev Studio</span>
          <ArrowRight size={14} weight="bold" />
        </button>
        <button
          type="button"
          onClick={() => onJumpToRoom('opensource')}
          className="pixel-btn px-3.5 py-2 bg-[#2a273b] text-[#f5f0e7] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <span>GitHub & Open Source</span>
        </button>
        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="pixel-btn px-3.5 py-2 bg-[#2a273b] text-[#d6cfe0] hover:text-[#f5f0e7] text-xs font-medium flex items-center gap-1.5"
        >
          <GithubLogo size={14} weight="bold" />
          <span>@{PROFILE.githubUsername}</span>
        </a>
        <a
          href={PROFILE.twitterUrl}
          target="_blank"
          rel="noreferrer"
          className="pixel-btn px-3.5 py-2 bg-[#2a273b] text-[#d6cfe0] hover:text-[#f5f0e7] text-xs font-medium flex items-center gap-1.5"
        >
          <XLogo size={14} weight="bold" />
          <span>{PROFILE.twitterHandle}</span>
        </a>
      </div>
    </div>
  );
}
