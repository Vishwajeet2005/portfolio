export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  subtitle: string;
  bpm?: number;
  durationLabel: string;
  moodColor: string;
  /** Audio file under public/music/ (served from /music/...). */
  audioUrl?: string;
  /** Built-in Web Audio loop fallback used only when audioUrl is omitted. */
  synthPreset: 'twilight' | 'rainy-study' | 'arcade-breeze';
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'har-janam-mein-tu',
    title: 'Har Janam Mein Tu',
    artist: 'Made by Vishwajeet',
    subtitle: 'Original song by me — click play and sway on the oak swing.',
    durationLabel: '6:29',
    moodColor: '#e8944f',
    audioUrl: '/music/har-janam-mein-tu.mp3',
    synthPreset: 'twilight',
  },
  {
    id: 'meri-jaan-man-jao-na',
    title: 'Meri Jaan Man Jao Na',
    artist: 'Made by Vishwajeet',
    subtitle: 'Original song by me — slow evening track made for late hours.',
    durationLabel: '5:49',
    moodColor: '#f29cb8',
    audioUrl: '/music/meri-jaan-man-jao-na.mp3',
    synthPreset: 'rainy-study',
  },
  {
    id: 'teri-dhun',
    title: 'Teri Dhun',
    artist: 'Made by Vishwajeet',
    subtitle: 'Original song by me — late-night garden listening.',
    durationLabel: '5:49',
    moodColor: '#7cb3d9',
    audioUrl: '/music/teri-dhun.mp3',
    synthPreset: 'arcade-breeze',
  },
];
