import { describe, expect, it } from 'vitest';
import { getInitialGitHubStats } from '../github';
import { PROFILE, PROJECTS } from '../../data/portfolio';

describe('GitHub stats honesty invariants', () => {
  it('never fabricates contribution squares, stars, or followers offline', () => {
    const initial = getInitialGitHubStats();
    expect(initial.profileSource).toBe('unavailable');
    expect(initial.reposSource).toBe('unavailable');
    expect(initial.contributionsSource).toBe('unavailable');
    expect(initial.contributions).toEqual([]);
    expect(initial.publicRepos).toBeNull();
    expect(initial.followers).toBeNull();
    expect(initial.totalStars).toBeNull();
    expect(initial.totalContributionsYear).toBeNull();
    expect(initial.username).toBe(PROFILE.githubUsername);
  });

  it('uses verified repository URLs rather than placeholder template links', () => {
    const nexus = PROJECTS.find((p) => p.id === 'nexus')!;
    const dermai = PROJECTS.find((p) => p.id === 'dermai')!;
    const dtcm = PROJECTS.find((p) => p.id === 'dtcm')!;
    const cybershield = PROJECTS.find((p) => p.id === 'cybershield')!;
    const stockflow = PROJECTS.find((p) => p.id === 'stockflow')!;
    const netguard = PROJECTS.find((p) => p.id === 'network-guard-ml')!;
    const echoes = PROJECTS.find((p) => p.id === 'echoes-of-truth')!;
    const fxbot = PROJECTS.find((p) => p.id === 'fxbot')!;

    expect(nexus.links[0].url).toBe('https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend');
    expect(dermai.links[0].url).toBe('https://github.com/Vishwajeet2005/Derm-AI');
    expect(dermai.images?.length).toBe(6);
    expect(dtcm.links[0].url).toBe('https://github.com/Vishwajeet2005/DTCM');
    expect(cybershield.links[0].url).toBe('https://github.com/Vishwajeet2005/CyberShield-AI');
    expect(stockflow.links[0].url).toBe('https://github.com/Vishwajeet2005/StockFlow');
    expect(netguard.links[0].url).toBe('https://github.com/Vishwajeet2005/NetworkGuard-ML');
    expect(echoes.images?.length).toBeGreaterThanOrEqual(1);
    expect(fxbot.links).toEqual([]);
    expect(fxbot.confidentialNote).toBeTruthy();
    expect(PROFILE.twitterUrl).toBe('https://x.com/25_Lucifer9');
    expect(PROFILE.siteUrl).toBe('https://runson.dev');
    expect(PROFILE.resumePdfUrl).toBe('/Vishwajeet_Borade_Resume.pdf');
  });

  it('classifies fxbot under both featured research and freelance', () => {
    const fxbot = PROJECTS.find((p) => p.id === 'fxbot')!;
    expect(fxbot.categories).toContain('featured');
    expect(fxbot.categories).toContain('freelance');
  });
});
