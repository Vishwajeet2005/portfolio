import { ArrowSquareOut, Trophy } from '@phosphor-icons/react';
import { EXPERIENCE } from '../../data/portfolio';

export function ExperienceRoom() {
  return (
    <div className="space-y-5">
      <div className="pixel-card p-3.5 flex items-center gap-3 border-[#e8944f]/60">
        <span className="w-9 h-9 rounded-[2px] bg-[#e8944f]/20 border border-[#e8944f]/60 flex items-center justify-center text-[#f2b05e] shrink-0">
          <Trophy size={18} weight="duotone" />
        </span>
        <div>
          <div className="text-sm font-semibold text-[#f5f0e7]">
            3rd Place · Sunmount Solutions Hackathon
          </div>
          <div className="text-xs text-[#bbb3c9]">
            StockFlow inventory & order platform built in a team of 3.
          </div>
        </div>
      </div>

      <ol className="relative border-l-2 border-[#453f5e] ml-2 space-y-5">
        {EXPERIENCE.map((item) => (
          <li key={item.id} className="pl-5 relative">
            <span
              aria-hidden="true"
              className="absolute -left-[7px] top-1.5 w-3 h-3 bg-[#e8944f] border-2 border-[#1d1b2a] rounded-[1px]"
            />
            <article className="pixel-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-[15px] font-bold text-[#f5f0e7]">
                    {item.role}
                  </h3>
                  <div className="text-xs text-[#bbb3c9] mt-0.5">{item.org}</div>
                </div>
                <span className="px-2 py-0.5 text-[11px] font-mono-code bg-[#191724] border border-[#3e3857] text-[#e8944f] rounded-[2px]">
                  {item.period}
                </span>
              </div>

              <p className="text-sm text-[#d6cfe0] leading-relaxed">{item.summary}</p>

              <ul className="space-y-1 text-xs text-[#d0c9db] list-disc list-inside leading-relaxed">
                {item.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[10px] font-mono-code bg-[#191724] border border-[#3c3654] text-[#bbb3c9] rounded-[2px]"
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
                    className="text-xs font-mono-code text-[#e8944f] hover:underline flex items-center gap-1"
                  >
                    <span>{item.linkLabel ?? 'Source'}</span>
                    <ArrowSquareOut size={12} />
                  </a>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
