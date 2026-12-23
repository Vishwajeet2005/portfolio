import { PROFILE } from '../data/portfolio';
import type {
  GitHubContributionDay,
  GitHubEventSummary,
  GitHubLanguageShare,
  GitHubStatsData,
} from '../types';

const CACHE_KEY = 'vb_portfolio_github_cache_v2';
const CACHE_TTL_MS = 15 * 60 * 1000;

const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#4b8bbe',
  TypeScript: '#3178c6',
  JavaScript: '#e5c05b',
  'C++': '#d46a6a',
  C: '#9b96b0',
  SQL: '#e08e5a',
  HTML: '#d96b43',
  CSS: '#6d9dc5',
  Shell: '#79b88b',
  Jupyter: '#d97a3a',
  'Jupyter Notebook': '#d97a3a',
  Go: '#5eb5c9',
  Rust: '#c97b5d',
};

function getLanguageColor(lang: string): string {
  return LANGUAGE_COLORS[lang] ?? '#a69ebd';
}

/**
 * Honest offline baseline: zero fabricated stars, followers, or green
 * contribution squares. Only verified profile/repo metadata is included.
 */
export function getInitialGitHubStats(): GitHubStatsData {
  return {
    profileSource: 'unavailable',
    reposSource: 'unavailable',
    contributionsSource: 'unavailable',
    username: PROFILE.githubUsername,
    profileUrl: PROFILE.githubUrl,
    name: PROFILE.name,
    bio: null,
    avatarUrl: null,
    publicRepos: null,
    followers: null,
    following: null,
    totalStars: null,
    totalForks: null,
    totalContributionsYear: null,
    topLanguages: [],
    recentRepos: [
      {
        name: 'Nexus-AI-NPC-backend',
        description:
          'Solo-built FastAPI + WebSocket AI game backend with Python/JS SDKs, Redis, PostgreSQL & 191 automated tests.',
        url: 'https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend',
        stars: 0,
        forks: 0,
        language: 'Python',
        updatedAt: '2026-12-20T00:00:00Z',
        isFork: false,
      },
    ],
    recentEvents: [],
    contributions: [],
    fetchedAt: '',
    note: 'Live GitHub telemetry is currently unavailable (offline or rate-limited). Showing verified profile link only.',
  };
}

function summarizeEvent(event: Record<string, unknown>): GitHubEventSummary | null {
  const id = String(event.id ?? '');
  const type = String(event.type ?? 'Event');
  const repoObj = event.repo as { name?: string } | undefined;
  const repo = repoObj?.name ?? PROFILE.githubUsername;
  const createdAt = String(event.created_at ?? new Date().toISOString());
  const payload = (event.payload ?? {}) as Record<string, unknown>;

  let label = type.replace(/Event$/, '');
  if (type === 'PushEvent') {
    const commitList = Array.isArray(payload.commits) ? payload.commits : null;
    if (commitList && commitList.length > 0) {
      label = `Pushed ${commitList.length} commit${commitList.length === 1 ? '' : 's'}`;
    } else if (typeof payload.size === 'number' && payload.size > 0) {
      label = `Pushed ${payload.size} commit${payload.size === 1 ? '' : 's'}`;
    } else {
      label = 'Pushed updates';
    }
  } else if (type === 'PullRequestEvent') {
    const action = String(payload.action ?? 'updated');
    label = `${action[0].toUpperCase()}${action.slice(1)} pull request`;
  } else if (type === 'IssuesEvent') {
    const action = String(payload.action ?? 'updated');
    label = `${action[0].toUpperCase()}${action.slice(1)} issue`;
  } else if (type === 'CreateEvent') {
    const refType = String(payload.ref_type ?? 'repo');
    label = `Created ${refType}`;
  } else if (type === 'WatchEvent') {
    label = 'Starred repository';
  } else if (type === 'ForkEvent') {
    label = 'Forked repository';
  } else if (type === 'ReleaseEvent') {
    label = 'Published release';
  }

  return {
    id,
    type,
    repo,
    label,
    createdAt,
    url: `https://github.com/${repo}`,
  };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5500): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function loadGitHubStats(forceRefresh = false): Promise<GitHubStatsData> {
  if (!forceRefresh) {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: number; data: GitHubStatsData };
        if (
          Date.now() - parsed.savedAt < CACHE_TTL_MS &&
          parsed.data &&
          Array.isArray(parsed.data.contributions) &&
          Array.isArray(parsed.data.recentRepos) &&
          Array.isArray(parsed.data.recentEvents) &&
          Array.isArray(parsed.data.topLanguages) &&
          (parsed.data.profileSource === 'live' ||
            parsed.data.reposSource === 'live' ||
            parsed.data.contributionsSource === 'live')
        ) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  const username = PROFILE.githubUsername;

  try {
    const [profileRes, reposRes, eventsRes, contribRes] = await Promise.allSettled([
      fetchJsonWithTimeout<Record<string, unknown>>(`https://api.github.com/users/${username}`),
      fetchJsonWithTimeout<Array<Record<string, unknown>>>(
        `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`,
      ),
      fetchJsonWithTimeout<Array<Record<string, unknown>>>(
        `https://api.github.com/users/${username}/events/public?per_page=20`,
      ),
      fetchJsonWithTimeout<{
        total?: Record<string, number>;
        contributions?: Array<{ date: string; count: number; level: number }>;
      }>(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`),
    ]);

    const profileOk = profileRes.status === 'fulfilled';
    const reposOk = reposRes.status === 'fulfilled' && Array.isArray(reposRes.value);
    const eventsOk = eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value);
    const contribOk =
      contribRes.status === 'fulfilled' &&
      Array.isArray(contribRes.value.contributions) &&
      contribRes.value.contributions.length > 0;

    if (!profileOk && !reposOk && !contribOk) {
      return getInitialGitHubStats();
    }

    const profile = profileOk ? profileRes.value : {};
    const repos = reposOk ? reposRes.value : [];
    const events = eventsOk ? eventsRes.value : [];

    let totalStars: number | null = reposOk ? 0 : null;
    let totalForks: number | null = reposOk ? 0 : null;
    const langCounts: Record<string, number> = {};

    if (reposOk) {
      for (const r of repos) {
        totalStars = (totalStars ?? 0) + Number(r.stargazers_count ?? 0);
        totalForks = (totalForks ?? 0) + Number(r.forks_count ?? 0);
        const lang = typeof r.language === 'string' ? r.language : null;
        if (lang && !r.fork) {
          langCounts[lang] = (langCounts[lang] ?? 0) + 1;
        }
      }
    }

    const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0);
    const topLanguages: GitHubLanguageShare[] =
      totalLangRepos > 0
        ? Object.entries(langCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([language, count]) => ({
              language,
              count,
              percent: Math.max(4, Math.round((count / totalLangRepos) * 100)),
              color: getLanguageColor(language),
            }))
        : [];

    const recentRepos = reposOk
      ? repos.slice(0, 8).map((r) => ({
          name: String(r.name ?? 'repository'),
          description: typeof r.description === 'string' ? r.description : null,
          url: String(r.html_url ?? PROFILE.githubUrl),
          stars: Number(r.stargazers_count ?? 0),
          forks: Number(r.forks_count ?? 0),
          language: typeof r.language === 'string' ? r.language : null,
          updatedAt: String(r.updated_at ?? r.pushed_at ?? new Date().toISOString()),
          isFork: Boolean(r.fork),
        }))
      : getInitialGitHubStats().recentRepos;

    const recentEvents = eventsOk
      ? events
          .map(summarizeEvent)
          .filter((e): e is GitHubEventSummary => e !== null)
          .slice(0, 8)
      : [];

    let contributions: GitHubContributionDay[] = [];
    let totalContributionsYear: number | null = null;
    if (contribOk) {
      const list = contribRes.value.contributions!;
      contributions = list.slice(-182).map((c) => ({
        date: c.date,
        count: Number(c.count ?? 0),
        level: Math.min(4, Math.max(0, Math.round(Number(c.level ?? 0)))) as 0 | 1 | 2 | 3 | 4,
      }));
      totalContributionsYear = list.reduce((sum, c) => sum + Number(c.count ?? 0), 0);
    }

    const partialWarnings: string[] = [];
    if (!profileOk) partialWarnings.push('profile metrics unavailable');
    if (!reposOk) partialWarnings.push('repository list unavailable');
    if (!contribOk) partialWarnings.push('contribution heatmap service unavailable');

    const data: GitHubStatsData = {
      profileSource: profileOk ? 'live' : 'unavailable',
      reposSource: reposOk ? 'live' : 'unavailable',
      contributionsSource: contribOk ? 'live' : 'unavailable',
      username,
      profileUrl: String(profile.html_url ?? PROFILE.githubUrl),
      name: typeof profile.name === 'string' ? profile.name : PROFILE.name,
      bio: typeof profile.bio === 'string' ? profile.bio : null,
      avatarUrl: typeof profile.avatar_url === 'string' ? profile.avatar_url : null,
      publicRepos: profileOk ? Number(profile.public_repos ?? repos.length) : reposOk ? repos.length : null,
      followers: profileOk ? Number(profile.followers ?? 0) : null,
      following: profileOk ? Number(profile.following ?? 0) : null,
      totalStars,
      totalForks,
      totalContributionsYear,
      topLanguages,
      recentRepos,
      recentEvents,
      contributions,
      fetchedAt: new Date().toISOString(),
      note:
        partialWarnings.length > 0
          ? `Partial live sync: ${partialWarnings.join(', ')}. Missing fields are left blank rather than simulated.`
          : undefined,
    };

    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
    } catch {
      // Ignore storage quota errors
    }

    return data;
  } catch {
    return getInitialGitHubStats();
  }
}
