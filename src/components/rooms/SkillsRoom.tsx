import { Certificate, Stack } from '@phosphor-icons/react';
import { CERTIFICATIONS, SKILL_GROUPS } from '../../data/portfolio';

export function SkillsRoom() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <Stack size={15} weight="duotone" />
          <span>Tech Stack</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SKILL_GROUPS.map((group) => (
            <div key={group.category} className="pixel-card p-3.5 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#f5f0e7]">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="px-2 py-1 text-[11px] font-mono-code bg-[#191724] border border-[#3e3857] text-[#e6dfd3] rounded-[2px]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t-2 border-[#35304a] pt-4">
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <Certificate size={15} weight="duotone" />
          <span>Certifications</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.title}
              className="pixel-card p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-[#f5f0e7]">
                  {cert.title}
                </div>
                <div className="text-xs text-[#bbb3c9] mt-0.5">{cert.issuer}</div>
              </div>
              <span className="px-2 py-0.5 text-[11px] font-mono-code bg-[#e8944f]/15 border border-[#e8944f]/60 text-[#f3b780] rounded-[2px] shrink-0">
                {cert.year}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
