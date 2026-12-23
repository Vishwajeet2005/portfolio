export type EasterEggId =
  | 'swing-song'
  | 'treehouse-gamer'
  | 'green-thumb'
  | 'fence-robin'
  | 'stargazer'
  | 'chimney-smoke'
  | 'konami';

export interface EasterEggMeta {
  id: EasterEggId;
  title: string;
  hint: string;
  unlockedNote: string;
  accent: string;
}

export const EASTER_EGGS: EasterEggMeta[] = [
  {
    id: 'swing-song',
    title: 'Oak Tree Melodies',
    hint: 'Push the wooden swing hanging from the left oak tree.',
    unlockedNote: 'Swung beneath the lanterns and spun a track.',
    accent: '#f2b65c',
  },
  {
    id: 'treehouse-gamer',
    title: 'Loft Chess Master',
    hint: 'Checkmate the AI in Treehouse Mini Chess.',
    unlockedNote: 'Won a 5×5 Gardner Mini Chess match in the loft!',
    accent: '#79c492',
  },
  {
    id: 'green-thumb',
    title: 'Golden Sunflower',
    hint: 'Water the left garden flowerbed more than once.',
    unlockedNote: 'Coaxed a rare golden pixel sunflower out of the bed.',
    accent: '#ffd86b',
  },
  {
    id: 'fence-robin',
    title: "Robin's Secret",
    hint: 'Say hi to the robin on the cedar fence a few times.',
    unlockedNote: 'Made friends with the yard mascot — chirp chirp!',
    accent: '#e37e52',
  },
  {
    id: 'stargazer',
    title: 'Night Stargazer',
    hint: 'Switch to Night sky and click the brightest blinking star.',
    unlockedNote: 'Caught a shooting star over the cottage roof.',
    accent: '#9ecbff',
  },
  {
    id: 'chimney-smoke',
    title: 'Shipping Smoke',
    hint: 'Tap the brick chimney three times outside.',
    unlockedNote: 'Not Santa — just late-night deploys rising up.',
    accent: '#f29cb8',
  },
  {
    id: 'konami',
    title: 'Retro Cheat Code',
    hint: 'Classic gamer code on your keyboard (↑↑↓↓←→←→BA).',
    unlockedNote: 'Rainbow fireflies unlocked across the yard!',
    accent: '#c7a4ff',
  },
];

const EGGS_STORAGE_KEY = 'vb_portfolio_eggs_v1';

export function loadDiscoveredEggs(): EasterEggId[] {
  try {
    const raw = window.localStorage.getItem(EGGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(EASTER_EGGS.map((e) => e.id));
    return parsed.filter((id): id is EasterEggId => typeof id === 'string' && valid.has(id as EasterEggId));
  } catch {
    return [];
  }
}

export function saveDiscoveredEggs(ids: EasterEggId[]): void {
  try {
    window.localStorage.setItem(EGGS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}
