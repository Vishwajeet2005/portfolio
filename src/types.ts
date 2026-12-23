export type RoomId =
  | 'about'
  | 'projects'
  | 'opensource'
  | 'skills'
  | 'experience'
  | 'contact';

export type TimeOfDay = 'dusk' | 'day' | 'night';

export type HouseScene = 'outside' | 'inside';

export type ProjectCategory = 'featured' | 'freelance' | 'hackathon' | 'in-progress';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectImage {
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  categories: ProjectCategory[];
  period: string;
  summary: string;
  challenge: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  links: ProjectLink[];
  images?: ProjectImage[];
  badge?: string;
  confidentialNote?: string;
}

export interface ContributionItem {
  id: string;
  repo: string;
  org: string;
  type: 'PR' | 'Issue' | 'SDK' | 'Framework';
  title: string;
  summary: string;
  impact: string;
  status: 'Merged' | 'Active' | 'Open Source';
  url: string;
  linkLabel: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  org: string;
  period: string;
  summary: string;
  bullets: string[];
  tags: string[];
  url?: string;
  linkLabel?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export interface FreelanceOffering {
  title: string;
  description: string;
  typicalScope: string;
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  isFork: boolean;
}

export interface GitHubLanguageShare {
  language: string;
  count: number;
  percent: number;
  color: string;
}

export interface GitHubEventSummary {
  id: string;
  type: string;
  repo: string;
  label: string;
  createdAt: string;
  url: string;
}

export interface GitHubStatsData {
  profileSource: 'live' | 'unavailable';
  reposSource: 'live' | 'unavailable';
  contributionsSource: 'live' | 'unavailable';
  username: string;
  profileUrl: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
  publicRepos: number | null;
  followers: number | null;
  following: number | null;
  totalStars: number | null;
  totalForks: number | null;
  totalContributionsYear: number | null;
  topLanguages: GitHubLanguageShare[];
  recentRepos: GitHubRepoSummary[];
  recentEvents: GitHubEventSummary[];
  contributions: GitHubContributionDay[];
  fetchedAt: string;
  note?: string;
}

export interface RoomMeta {
  id: RoomId;
  shortLabel: string;
  roomName: string;
  tagline: string;
  floor: 0 | 1;
}
