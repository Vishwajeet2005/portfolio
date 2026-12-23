import { useEffect, useRef, useState } from 'react';
import {
  MusicNotes,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SpeakerHigh,
  SpeakerSlash,
  X,
} from '@phosphor-icons/react';
import { MUSIC_TRACKS, type MusicTrack } from '../data/music';
import { sound } from '../lib/sound';

interface SwingMusicModalProps {
  onClose: () => void;
  onUnlockEgg: () => void;
  onPushSwing: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function SwingMusicModal({
  onClose,
  onUnlockEgg,
  onPushSwing,
}: SwingMusicModalProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playError, setPlayError] = useState<string | null>(null);
  const [stalledHint, setStalledHint] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const track: MusicTrack = MUSIC_TRACKS[trackIndex];

  // Single imperative source-of-truth for <audio> avoids React re-render aborts during play()
  useEffect(() => {
    const el = audioRef.current;
    const first = MUSIC_TRACKS[0];
    if (el && first.audioUrl && el.dataset.trackId !== first.id) {
      el.dataset.trackId = first.id;
      el.src = first.audioUrl;
    }
  }, []);

  // Empty deps: cleanup MUST run only on actual unmount — never on parent re-renders!
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      sound.stopJukebox();
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    sound.setJukeboxVolume(volume);
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // If an embedded preview webview keeps audio clock stuck at 0:00, surface a direct MP3 link!
  useEffect(() => {
    if (!playing || !track.audioUrl || currentTime > 0.05) {
      setStalledHint(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const el = audioRef.current;
      if (el && !el.paused && el.currentTime < 0.05) {
        setStalledHint(true);
      }
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, track.audioUrl, currentTime]);

  const stopAll = () => {
    sound.stopJukebox();
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const startTrack = (target: MusicTrack) => {
    stopAll();
    setPlayError(null);
    onPushSwing();
    onUnlockEgg();
    if (target.audioUrl && audioRef.current) {
      const el = audioRef.current;
      // Pause hallway lofi music so two tracks never clash!
      sound.pauseAmbientForTrack();
      if (el.dataset.trackId !== target.id) {
        el.dataset.trackId = target.id;
        el.src = target.audioUrl;
        setCurrentTime(0);
        setDuration(0);
      }
      el.volume = volume;
      el.play()
        .then(() => {
          setPlaying(true);
        })
        .catch((err: unknown) => {
          // Ignore harmless AbortError caused by rapid track switching
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setPlaying(false);
          sound.stopJukebox();
          setPlayError('Could not start audio playback — try tapping Play again.');
        });
    } else {
      sound.playJukeboxPreset(target.synthPreset, volume);
      setPlaying(true);
    }
  };

  const handleTogglePlay = () => {
    if (playing) {
      stopAll();
      setPlaying(false);
    } else {
      startTrack(track);
    }
  };

  const handleSwitchTrack = (nextIdx: number) => {
    const wrapped = (nextIdx + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const nextTrack = MUSIC_TRACKS[wrapped];
    setTrackIndex(wrapped);
    setCurrentTime(0);
    setDuration(0);
    setPlayError(null);
    if (playing) {
      startTrack(nextTrack);
    } else {
      stopAll();
      if (audioRef.current && nextTrack.audioUrl && audioRef.current.dataset.trackId !== nextTrack.id) {
        audioRef.current.dataset.trackId = nextTrack.id;
        audioRef.current.src = nextTrack.audioUrl;
      }
    }
  };

  const handleSeek = (value: number) => {
    setCurrentTime(value);
    if (audioRef.current && Number.isFinite(duration) && duration > 0) {
      audioRef.current.currentTime = value;
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0a12]/72 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Oak Swing Music Player"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <audio
        ref={audioRef}
        preload="auto"
        className="hidden"
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onDurationChange={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => handleSwitchTrack(trackIndex + 1)}
        onError={() => {
          setPlaying(false);
          sound.stopJukebox();
          setPlayError('Track failed to load.');
        }}
      />

      <div className="pixel-panel w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 bg-[#232033] border-b-2 border-[#453f5e] flex items-start justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] text-[#e8944f] flex items-center gap-1.5">
              <MusicNotes size={14} weight="duotone" />
              <span>Oak Swing Jukebox · Original Music</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-[#f5f0e7]">My Songs</h2>
            <p className="text-xs text-[#bbb3c9] mt-0.5">
              Tracks made by me — press play to sway the swing and listen while you explore.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close music player"
            className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Active Track Card */}
          <div className="pixel-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-10 h-10 rounded-[2px] border-2 border-[#161220] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: track.moodColor }}
                >
                  <MusicNotes
                    size={20}
                    weight="fill"
                    className={`text-[#18120e] ${playing ? 'animate-pulse' : ''}`}
                  />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#f5f0e7] truncate">
                    {track.title}
                  </div>
                  <div className="text-[11px] font-mono-code text-[#bbb3c9] truncate">
                    {track.artist}
                    {track.bpm ? ` · ${track.bpm} BPM` : ''}
                  </div>
                </div>
              </div>
              {/* Animated bouncing equalizer bars */}
              <div className="flex items-end gap-1 h-5 shrink-0" aria-hidden="true">
                {[
                  { dur: '0.54s', delay: '0s' },
                  { dur: '0.72s', delay: '0.16s' },
                  { dur: '0.48s', delay: '0.28s' },
                  { dur: '0.66s', delay: '0.08s' },
                ].map((bar, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-[1px] ${playing ? 'eq-bar' : 'eq-bar-paused'}`}
                    style={
                      playing
                        ? {
                            backgroundColor: track.moodColor,
                            ['--eq-dur' as string]: bar.dur,
                            ['--eq-delay' as string]: bar.delay,
                          }
                        : { backgroundColor: track.moodColor }
                    }
                  />
                ))}
              </div>
            </div>

            <p className="text-xs text-[#d6cfe0] leading-relaxed">{track.subtitle}</p>

            {/* Seek / Progress Bar */}
            {track.audioUrl && (
              <div className="space-y-1">
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  step={0.5}
                  value={Math.min(currentTime, duration > 0 ? duration : 100)}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  disabled={duration <= 0}
                  aria-label="Seek track position"
                  className="w-full h-1.5 accent-[#e8944f] cursor-pointer disabled:opacity-50"
                />
                <div className="flex items-center justify-between font-mono-code text-[10px] text-[#bbb3c9] tabular-nums">
                  <span>{formatTime(currentTime)}</span>
                  <span>{duration > 0 ? formatTime(duration) : 'Loading...'}</span>
                </div>
              </div>
            )}

            {playError && (
              <p className="text-[11px] text-[#f29cb8] font-mono-code">{playError}</p>
            )}

            {stalledHint && track.audioUrl && (
              <p className="text-[11px] text-[#f5c478] bg-[#2a2117] border border-[#73512b] rounded-[2px] px-2.5 py-1.5 leading-snug">
                Audio looks muted or stalled by this embedded browser pane.{' '}
                <a
                  href={track.audioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline font-semibold text-[#ffe0a3] hover:text-white"
                >
                  Open MP3 directly
                </a>{' '}
                or open the site in Chrome/Edge to hear full sound.
              </p>
            )}

            {/* Controls */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchTrack(trackIndex - 1)}
                  aria-label="Previous track"
                  className="pixel-btn h-8 w-8 bg-[#252236] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
                >
                  <SkipBack size={14} weight="fill" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={playing ? 'Pause track' : 'Play track'}
                  className="pixel-btn pixel-btn-accent h-9 px-4 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {playing ? <Pause size={14} weight="fill" /> : <Play size={14} weight="fill" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTrack(trackIndex + 1)}
                  aria-label="Next track"
                  className="pixel-btn h-8 w-8 bg-[#252236] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
                >
                  <SkipForward size={14} weight="fill" />
                </button>
              </div>

              <label className="flex items-center gap-1.5 text-[#bbb3c9] text-xs">
                {volume === 0 ? <SpeakerSlash size={15} /> : <SpeakerHigh size={15} />}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="w-20 accent-[#e8944f] cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Tracklist */}
          <div className="space-y-1.5">
            {MUSIC_TRACKS.map((item, idx) => {
              const active = idx === trackIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTrackIndex(idx);
                    startTrack(item);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-[2px] border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2a253d] border-[#e8944f] text-[#f5f0e7]'
                      : 'bg-[#191724] border-[#3a3452] text-[#d6cfe0] hover:border-[#605882]'
                  }`}
                >
                  <span className="text-xs font-medium truncate">
                    {idx + 1}. {item.title}
                  </span>
                  <span className="font-mono-code text-[10px] text-[#bbb3c9] shrink-0">
                    {active && duration > 0 ? formatTime(duration) : item.durationLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#bbb3c9] leading-relaxed">
            Auto-advances through all {MUSIC_TRACKS.length} tracks · pauses house ambient music
            automatically while playing.
          </p>
        </div>
      </div>
    </div>
  );
}
