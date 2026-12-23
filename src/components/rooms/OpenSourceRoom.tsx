import { useEffect, useState } from 'react';
import {
  ArrowClockwise,
  ArrowSquareOut,
  GitBranch,
  GitFork,
  GithubLogo,
  GitPullRequest,
  Star,
} from '@phosphor-icons/react';
import { OPEN_SOURCE_CONTRIBUTIONS } from '../../data/portfolio';
import type { GitHubContributionDay, GitHubStatsData } from '../../types';

interface OpenSourceRoomProps {
  stats: GitHubStatsData;
  loading: boolean;
  onRefresh: () => void;
}

const HEAT_COLORS: Record<number, string> = {
  0: '#2a273b',
  1: '#3b5c49',
  2: '#4f8564',
  3: '#68b07d',
  4: '#91d9a1',
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatSyncAge(iso: string): string {
  if (!iso) return 'Not synced yet';
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Synced just now';
  const mins = Math.round(diffSec / 60);
  return `Synced ${mins}m ago`;
}

export function OpenSourceRoom({ stats, loading, onRefresh }: OpenSourceRoomProps) {
  const [selectedDay, setSelectedDay] = useState<GitHubContributionDay | null>(null);
  const [, setClockTick] = useState(0);

  // Keep "Synced Xm ago" fresh if the tab stays open!
  useEffect(() => {
    const timer = window.setInterval(() => setClockTick((n) => n + 1), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const hasLiveProfile = stats.profileSource === 'live';
  const hasLiveRepos = stats.reposSource === 'live';
  const hasLiveContribs = stats.contributionsSource === 'live' && stats.contributions.length > 0;

  const weeks: GitHubContributionDay[][] = [];
  const monthMarkers: { weekIndex: number; label: string }[] = [];

  if (hasLiveContribs) {
    const padded = stats.contributions.slice(-182);
    let lastMonth = -1;
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      weeks.push(slice);
      const firstDate = slice[0]?.date ? new Date(slice[0].date) : null;
      if (firstDate && !Number.isNaN(firstDate.getTime())) {
        const m = firstDate.getMonth();
        if (m !== lastMonth) {
          monthMarkers.push({
            weekIndex: weeks.length - 1,
            label: firstDate.toLocaleDateString(undefined, { month: 'short' }),
          });
          lastMonth = m;
        }
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Live GitHub Header & Status */}
      <section className="pixel-card p-4 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {stats.avatarUrl ? (
              <img
                src={stats.avatarUrl}
                alt={`${stats.username} GitHub avatar`}
                className="w-10 h-10 rounded-[2px] border-2 border-[#453f5e] object-cover shrink-0"
              />
            ) : (
              <GithubLogo size={26} weight="fill" className="text-[#f5f0e7] shrink-0" />
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={stats.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-code text-sm font-semibold text-[#f5f0e7] hover:text-[#e8944f] flex items-center gap-1"
                >
                  <span>@{stats.username}</span>
                  <ArrowSquareOut size={12} />
                </a>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono-code rounded-[2px] border ${
                    hasLiveProfile || hasLiveRepos
                      ? 'bg-[#3b5c49]/40 border-[#68b07d] text-[#a3e0b2]'
                      : 'bg-[#2a273b] border-[#6b6285] text-[#d6cfe0]'
                  }`}
                >
                  {loading
                    ? 'SYNCING'
                    : hasLiveProfile && hasLiveContribs
                      ? 'LIVE GITHUB'
                      : hasLiveProfile || hasLiveRepos
                        ? 'PARTIAL LIVE'
                        : 'OFFLINE'}
                </span>
              </div>
              <div className="text-[11px] font-mono-code text-[#bbb3c9] mt-0.5">
                {stats.fetchedAt ? formatSyncAge(stats.fetchedAt) : 'Waiting for GitHub response'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="pixel-btn px-2.5 py-1 bg-[#1f1c2e] text-[#f5f0e7] text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <ArrowClockwise size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {stats.bio && <p className="text-xs text-[#d6cfe0] leading-relaxed">{stats.bio}</p>}

        {stats.note && (
          <p className="text-[11px] text-[#d6cfe0] bg-[#191724] border border-[#4f4769] px-2.5 py-1.5 rounded-[2px]">
            {stats.note}
          </p>
        )}

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-2.5 bg-[#191724] border border-[#3a3452] rounded-[2px]">
            <div className="font-mono-code text-lg font-bold text-[#f5f0e7]">
              {stats.publicRepos !== null ? stats.publicRepos : '—'}
            </div>
            <div className="text-[11px] text-[#bbb3c9]">Public Repos</div>
          </div>
          <div className="p-2.5 bg-[#191724] border border-[#3a3452] rounded-[2px]">
            <div className="font-mono-code text-lg font-bold text-[#f5f0e7]">
              {stats.totalStars !== null ? stats.totalStars : '—'}
            </div>
            <div className="text-[11px] text-[#bbb3c9]">Total Stars</div>
          </div>
          <div className="p-2.5 bg-[#191724] border border-[#3a3452] rounded-[2px]">
            <div className="font-mono-code text-lg font-bold text-[#f5f0e7]">
              {stats.followers !== null ? stats.followers : '—'}
            </div>
            <div className="text-[11px] text-[#bbb3c9]">Followers</div>
          </div>
          <div className="p-2.5 bg-[#191724] border border-[#3a3452] rounded-[2px]">
            <div className="font-mono-code text-lg font-bold text-[#91d9a1]">
              {stats.totalContributionsYear !== null ? stats.totalContributionsYear : '—'}
            </div>
            <div className="text-[11px] text-[#bbb3c9]">Year Contribs</div>
          </div>
        </div>

        {/* Contribution Heatmap (strictly live data only — zero simulated green dots!) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#bbb3c9] gap-2 flex-wrap">
            <span className="font-mono-code">
              26-Week Contribution Activity
              {!hasLiveContribs && ' (Unavailable)'}
            </span>
            {hasLiveContribs && (
              <span className="flex items-center gap-1">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className="inline-block w-2.5 h-2.5 rounded-[1px]"
                    style={{ backgroundColor: HEAT_COLORS[lvl] }}
                  />
                ))}
                <span>More</span>
              </span>
            )}
          </div>

          {hasLiveContribs ? (
            <div className="space-y-2">
              <div className="overflow-x-auto pb-1">
                <div className="inline-block p-2.5 bg-[#161420] border border-[#3a3452] rounded-[2px]">
                  {/* Month labels row */}
                  <div className="flex items-center mb-1 pl-7 text-[9px] font-mono-code text-[#bbb3c9]">
                    {weeks.map((_, wi) => {
                      const marker = monthMarkers.find((m) => m.weekIndex === wi);
                      return (
                        <span key={wi} className="w-[15px] shrink-0 overflow-visible whitespace-nowrap">
                          {marker ? marker.label : ''}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex gap-1.5">
                    {/* Weekday labels */}
                    <div className="flex flex-col justify-between text-[9px] font-mono-code text-[#bbb3c9] pr-1 py-0.5 w-6 shrink-0">
                      <span>Mon</span>
                      <span>Wed</span>
                      <span>Fri</span>
                    </div>
                    {/* Grid columns */}
                    <div className="inline-flex gap-[3px]">
                      {weeks.map((week, wi) => (
                        <div key={wi} className="flex flex-col gap-[3px]">
                          {week.map((day) => {
                            const isSelected = selectedDay?.date === day.date;
                            return (
                              <button
                                key={day.date}
                                type="button"
                                onClick={() => setSelectedDay(day)}
                                onMouseEnter={() => setSelectedDay(day)}
                                aria-label={`${formatDate(day.date)}: ${day.count} contributions`}
                                className={`w-3 h-3 rounded-[1px] block cursor-pointer focus:outline-none ${
                                  isSelected ? 'ring-1 ring-[#f5f0e7]' : ''
                                }`}
                                style={{ backgroundColor: HEAT_COLORS[day.level] }}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-[11px] font-mono-code text-[#d6cfe0] min-h-[16px]">
                {selectedDay
                  ? `${formatDate(selectedDay.date)} — ${selectedDay.count} contribution${selectedDay.count === 1 ? '' : 's'}`
                  : 'Tap or hover any square to inspect daily activity.'}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-[#161420] border border-dashed border-[#4f4769] rounded-[2px] text-xs text-[#bbb3c9] flex items-center justify-between gap-3 flex-wrap">
              <span>
                Could not fetch live contribution calendar right now. Visit GitHub directly
                for the full graph.
              </span>
              <a
                href={stats.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono-code text-[#e8944f] hover:underline flex items-center gap-1"
              >
                <span>Open GitHub</span>
                <ArrowSquareOut size={12} />
              </a>
            </div>
          )}
        </div>

        {/* Primary languages (honestly labeled as repo count, not bytes!) */}
        {stats.topLanguages.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-mono-code text-[#bbb3c9]">
              Repo primary languages (by public non-fork repo count)
            </div>
            <div className="h-3 w-full rounded-[2px] overflow-hidden flex border border-[#3a3452] bg-[#161420]">
              {stats.topLanguages.map((lang) => (
                <div
                  key={lang.language}
                  style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                  title={`${lang.language}: ${lang.count} repo${lang.count === 1 ? '' : 's'} (${lang.percent}%)`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {stats.topLanguages.map((lang) => (
                <div
                  key={lang.language}
                  className="flex items-center gap-1.5 text-xs text-[#d6cfe0]"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-[1px] inline-block"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span>{lang.language}</span>
                  <span className="font-mono-code text-[11px] text-[#bbb3c9]">
                    {lang.count} ({lang.percent}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Curated Open-Source Contributions */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <GitPullRequest size={15} weight="duotone" />
          <span>Open-Source Contributions</span>
        </div>
        <div className="space-y-2.5">
          {OPEN_SOURCE_CONTRIBUTIONS.map((item) => (
            <article key={item.id} className="pixel-card p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-code text-xs text-[#e8944f]">
                      {item.org}/{item.repo}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono-code bg-[#3b5c49]/35 border border-[#68b07d]/60 text-[#a3e0b2] rounded-[2px]">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#f5f0e7] mt-1">
                    {item.title}
                  </h3>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="pixel-btn px-2 py-1 bg-[#1e1b2c] text-[#d6cfe0] hover:text-[#e8944f] text-[10px] font-mono-code flex items-center gap-1 shrink-0"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowSquareOut size={11} />
                </a>
              </div>
              <p className="text-xs text-[#d6cfe0] leading-relaxed">{item.summary}</p>
              <div className="text-[11px] font-mono-code text-[#bbb3c9]">
                Impact: {item.impact}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recently Updated Public Repositories */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <GitBranch size={15} weight="duotone" />
          <span>{hasLiveRepos ? 'Recent Repositories' : 'Featured Repository'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {stats.recentRepos.slice(0, 6).map((repo) => (
            <a
              key={repo.url + repo.name}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="pixel-card p-3 hover:border-[#e8944f] transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-semibold text-[#f5f0e7] truncate">
                    {repo.name}
                  </span>
                  <ArrowSquareOut size={12} className="text-[#bbb3c9] shrink-0" />
                </div>
                <p className="text-[11px] text-[#bbb3c9] mt-1 line-clamp-2 leading-relaxed">
                  {repo.description ?? 'Repository on GitHub'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono-code text-[#bbb3c9]">
                {repo.language && <span>{repo.language}</span>}
                {hasLiveRepos && (
                  <>
                    <span className="flex items-center gap-0.5">
                      <Star size={11} />
                      {repo.stars}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <GitFork size={11} />
                      {repo.forks}
                    </span>
                  </>
                )}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Recent Public Activity Events */}
      {stats.recentEvents.length > 0 && (
        <section className="space-y-2.5">
          <div className="text-[11px] font-mono-code text-[#bbb3c9]">
            Recent Public Activity
          </div>
          <div className="space-y-1.5">
            {stats.recentEvents.slice(0, 6).map((ev) => (
              <a
                key={ev.id}
                href={ev.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 px-3 py-2 bg-[#1c1929] border border-[#3a3452] hover:border-[#e8944f]/70 rounded-[2px] text-xs"
              >
                <div className="truncate">
                  <span className="text-[#f5f0e7]">{ev.label}</span>{' '}
                  <span className="font-mono-code text-[#e8944f]">{ev.repo}</span>
                </div>
                <span className="font-mono-code text-[10px] text-[#bbb3c9] shrink-0">
                  {formatDate(ev.createdAt)}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
