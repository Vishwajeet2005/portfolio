/**
 * Warm procedural Web Audio engine:
 * - Cozy audible lofi Rhodes chords + warm bass + brushed kick/hi-hat + vinyl bed
 * - Auto-starts when entering the house via WELCOME doormat (unless manually muted)
 * - Tactile wooden SFX for footsteps, Mini Chess moves/captures/check/undo, and UI interactions
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private cachedNoiseBuffer: AudioBuffer | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private enabled = false;
  private userMuted = false;
  private chordTimer: number | null = null;
  private lofiStep = 0;
  private visibilityBound = false;
  private jukeboxTimer: number | null = null;
  private jukeboxStep = 0;
  private jukeboxGain: GainNode | null = null;
  private jukeboxCtx: AudioContext | null = null;
  private pausedAmbientForJukebox = false;

  // Warm dreamy Fmaj7 -> Em7 -> Dm7 -> Cmaj7 progression (Hz) + bass roots
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 293.66],
    [146.83, 174.61, 220.0, 261.63],
    [130.81, 164.81, 196.0, 246.94],
  ];
  private readonly bassRoots: number[] = [87.31, 82.41, 73.42, 65.41];
  private readonly topMelodies: (number | null)[] = [
    440.0, null, 523.25, 392.0,
    392.0, null, 440.0, 329.63,
    349.23, null, 440.0, 329.63,
    329.63, null, 392.0, 261.63,
  ];

  private readonly handleVisibility = () => {
    if (!this.ctx || !this.enabled) return;
    if (document.hidden) {
      this.stopAmbientLoop();
      void this.ctx.suspend();
    } else {
      void this.ctx.resume();
      this.startAmbientLoop();
    }
  };

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isUserMuted(): boolean {
    return this.userMuted;
  }

  /**
   * Starts cozy house lofi music on entry (valid user click gesture like WELCOME doormat!)
   * unless the visitor explicitly muted audio beforehand.
   */
  public autoStartOnEnter(): boolean {
    if (this.userMuted) return false;
    if (this.enabled) {
      this.startVinylBed();
      this.startAmbientLoop();
      return true;
    }
    this.enabled = true;
    this.bindVisibility();
    this.ensureCtx();
    this.startVinylBed();
    this.startAmbientLoop();
    return true;
  }

  private bindVisibility() {
    if (!this.visibilityBound && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibility);
      this.visibilityBound = true;
    }
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    this.userMuted = !this.enabled;
    this.bindVisibility();

    if (this.enabled) {
      this.ensureCtx();
      this.playChime();
      this.startVinylBed();
      this.startAmbientLoop();
    } else {
      this.pausedAmbientForJukebox = false;
      this.stopAmbientLoop();
      this.stopVinylBed();
    }
    return this.enabled;
  }

  /**
   * Synchronously creates/resumes AudioContext inside a direct click/pointerdown gesture
   * so deferred walk-to-door/record callbacks never stay suspended under strict autoplay rules.
   */
  public unlockGesture(): void {
    if (this.userMuted || typeof window === 'undefined') return;
    const ctx = this.ensureCtx(true);
    if (ctx && ctx.state === 'suspended' && !document.hidden) {
      void ctx.resume();
    }
  }

  private ensureCtx(allowBeforeAutoStart = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.userMuted) return null;
    if (!this.enabled && !allowBeforeAutoStart) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.cachedNoiseBuffer && this.cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.cachedNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    this.cachedNoiseBuffer = buffer;
    return buffer;
  }

  private startVinylBed() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain || this.noiseSource) return;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.038, ctx.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.noiseSource = src;
  }

  private stopVinylBed() {
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // Already stopped
      }
      this.noiseSource = null;
    }
  }

  private playSoftNote(
    freq: number,
    duration: number,
    gainPeak: number,
    delay = 0,
    cutoff = 950,
    allowBeforeAutoStart = false,
  ) {
    const ctx = this.ensureCtx(allowBeforeAutoStart);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playSoftKick() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private playBrushedHat() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4200, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.4, 0.06);
  }

  private playLofiBeatStep() {
    const beat = this.lofiStep % 16; // 4 chords x 4 beats per chord
    const bar = Math.floor(beat / 4);
    const inBar = beat % 4;
    this.lofiStep += 1;

    // Warm audible Rhodes chord swell on every chord change
    if (inBar === 0) {
      const chord = this.chords[bar];
      chord.forEach((freq, i) => {
        this.playSoftNote(freq, 2.35, 0.095, i * 0.045, 1320);
      });
      // Mellow sub-bass root grounding the progression
      this.playSoftNote(this.bassRoots[bar], 2.2, 0.135, 0, 360);
    }

    // Gentle lofi boom-bap groove: soft kick on 0 & 2, brushed hat on off-beats 1 & 3
    if (inBar === 0 || inBar === 2) {
      this.playSoftKick();
    } else {
      this.playBrushedHat();
    }

    // Sparse dreamy Rhodes top-line notes
    const mel = this.topMelodies[beat];
    if (mel) {
      this.playSoftNote(mel, 0.85, 0.068, 0.08, 1650);
    }
  }

  private startAmbientLoop() {
    if (this.chordTimer !== null) return;
    this.playLofiBeatStep();
    // ~74 BPM quarter-note lofi groove
    this.chordTimer = window.setInterval(() => {
      if (!this.enabled || document.hidden) return;
      this.playLofiBeatStep();
    }, 620);
  }

  private stopAmbientLoop() {
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
  }

  public playStep() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280 + Math.random() * 80, now);
    filter.Q.setValueAtTime(2.2, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    const offset = Math.random() * 1.8;
    src.start(now, offset, 0.07);
  }

  public playChime() {
    this.playSoftNote(523.25, 0.35, 0.055, 0, 1400);
    this.playSoftNote(659.25, 0.42, 0.045, 0.06, 1400);
  }

  public playPurr() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);

    // Strictly non-negative AM purr: modGain oscillates inside [0.25, 0.95],
    // multiplied by a separate decaying envelope so gain NEVER goes negative!
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(0.6, now);
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(23, now);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.35, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);

    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0.001, now);
    envGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
    envGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    src.connect(filter);
    filter.connect(modGain);
    modGain.connect(envGain);
    envGain.connect(this.masterGain);

    src.start(now);
    lfo.start(now);
    src.stop(now + 0.68);
    lfo.stop(now + 0.68);
  }

  public playSip() {
    this.playSoftNote(392.0, 0.14, 0.045, 0, 1200);
    this.playSoftNote(523.25, 0.18, 0.04, 0.07, 1300);
  }

  public playTrophy() {
    this.playSoftNote(523.25, 0.25, 0.055, 0, 1600);
    this.playSoftNote(659.25, 0.28, 0.055, 0.08, 1600);
    this.playSoftNote(783.99, 0.45, 0.06, 0.16, 1800);
  }

  public playDoorOpen() {
    // Soft latch click followed by warm home-entry chord
    this.playStep();
    this.playSoftNote(261.63, 0.4, 0.045, 0.09, 1000);
    this.playSoftNote(329.63, 0.48, 0.045, 0.16, 1100);
    this.playSoftNote(392.0, 0.56, 0.048, 0.24, 1200);
  }

  public playDoorClose() {
    this.playSoftNote(329.63, 0.22, 0.038, 0, 900);
    this.playSoftNote(220.0, 0.3, 0.038, 0.08, 700);
  }

  public playBirdChirp() {
    this.playSoftNote(1046.5, 0.09, 0.045, 0, 2200);
    this.playSoftNote(1318.5, 0.11, 0.042, 0.08, 2400);
    this.playSoftNote(1567.98, 0.16, 0.04, 0.18, 2600);
  }

  public playSecretJingle() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playSoftNote(n, 0.24, 0.055, idx * 0.08, 1900));
  }

  public playBikeBell() {
    const ctx = this.ensureCtx(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Bright brass double-ring bicycle bell with metallic overtone
    const strikes = [
      { delay: 0, base: 1567.98 },
      { delay: 0.11, base: 1760.0 },
    ];
    for (const strike of strikes) {
      [1, 2.02].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(strike.base * mult, now + strike.delay);
        gain.gain.setValueAtTime(0.0001, now + strike.delay);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.045, now + strike.delay + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + strike.delay + (idx === 0 ? 0.34 : 0.18));
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now + strike.delay);
        osc.stop(now + strike.delay + 0.36);
      });
    }
  }

  public playMusicToggleNote(turningOn: boolean) {
    if (turningOn) {
      this.playSoftNote(523.25, 0.2, 0.085, 0, 1800, true);
      this.playSoftNote(659.25, 0.24, 0.08, 0.07, 1900, true);
      this.playSoftNote(783.99, 0.32, 0.085, 0.14, 2100, true);
    } else {
      const ctx = this.ensureCtx(true);
      if (!ctx || !this.masterGain) return;
      // Gentle falling vinyl-lift pluck (only plays if not hard-muted before toggle)
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(329.63, now + 0.16);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  public playSwingWhoosh() {
    const ctx = this.ensureCtx(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.6, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(210, now + 0.52);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.1, 0.58);
  }

  public playBushRustle() {
    const ctx = this.ensureCtx(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Two soft leafy brush bursts mimicking rustling garden foliage
    const bursts = [
      { delay: 0, freq: 1450, dur: 0.13, peak: 0.11 },
      { delay: 0.08, freq: 2150, dur: 0.16, peak: 0.085 },
    ];
    for (const b of bursts) {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(b.freq, now + b.delay);
      filter.Q.setValueAtTime(1.1, now + b.delay);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + b.delay);
      gain.gain.linearRampToValueAtTime(b.peak, now + b.delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + b.delay + b.dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now + b.delay, Math.random() * 1.5, b.dur + 0.03);
    }
  }

  /** Crisp wooden SFX for Mini Chess moves (plays even outside before entering house; honors manual mute). */
  private playWoodTap(freq: number, vol: number, delay = 0) {
    const ctx = this.ensureCtx(true);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.06);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playChessSelect() {
    this.playWoodTap(520, 0.055);
  }

  public playChessMove() {
    this.playWoodTap(310, 0.12);
    this.playWoodTap(165, 0.08, 0.015);
  }

  public playChessCapture() {
    this.playWoodTap(420, 0.14);
    this.playWoodTap(260, 0.15, 0.055);
  }

  public playChessCheck() {
    this.playSoftNote(659.25, 0.16, 0.07, 0, 1800, true);
    this.playSoftNote(880.0, 0.24, 0.075, 0.09, 2000, true);
  }

  public playChessUndo() {
    this.playWoodTap(240, 0.09);
  }

  public playUiClick() {
    this.playWoodTap(620, 0.045);
  }

  // --- Independent Oak Swing Jukebox (plays even when ambient mute is active!) ---
  private ensureJukeboxCtx(volume = 0.7): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.jukeboxCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.jukeboxCtx = new AudioCtx();
      this.jukeboxGain = this.jukeboxCtx.createGain();
      this.jukeboxGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)) * 0.85, this.jukeboxCtx.currentTime);
      this.jukeboxGain.connect(this.jukeboxCtx.destination);
    }
    if (this.jukeboxCtx.state === 'suspended') {
      void this.jukeboxCtx.resume();
    }
    return this.jukeboxCtx;
  }

  public setJukeboxVolume(volume: number) {
    if (this.jukeboxGain && this.jukeboxCtx) {
      this.jukeboxGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)) * 0.85,
        this.jukeboxCtx.currentTime,
      );
    }
  }

  public pauseAmbientForTrack() {
    if (this.enabled) {
      this.pausedAmbientForJukebox = true;
      this.stopAmbientLoop();
      this.stopVinylBed();
    }
  }

  public stopJukebox() {
    if (this.jukeboxTimer !== null) {
      window.clearInterval(this.jukeboxTimer);
      this.jukeboxTimer = null;
    }
    // Resume ambient chord bed seamlessly if the user had it enabled before opening Jukebox!
    if (this.pausedAmbientForJukebox) {
      this.pausedAmbientForJukebox = false;
      if (this.enabled && !document.hidden) {
        this.startVinylBed();
        this.startAmbientLoop();
      }
    }
  }

  public playJukeboxPreset(preset: 'twilight' | 'rainy-study' | 'arcade-breeze', volume = 0.7) {
    this.stopJukebox();
    // Pause hallway ambient loop while Jukebox plays so two chord tracks NEVER clash!
    if (this.enabled) {
      this.pausedAmbientForJukebox = true;
      this.stopAmbientLoop();
      this.stopVinylBed();
    }
    const ctx = this.ensureJukeboxCtx(volume);
    if (!ctx || !this.jukeboxGain) return;
    this.setJukeboxVolume(volume);
    this.jukeboxStep = 0;

    const triggerTone = (
      freq: number,
      duration: number,
      peak: number,
      type: OscillatorType,
      cutoff: number,
      delay = 0,
    ) => {
      if (!this.jukeboxCtx || !this.jukeboxGain) return;
      const now = this.jukeboxCtx.currentTime + delay;
      const osc = this.jukeboxCtx.createOscillator();
      const filter = this.jukeboxCtx.createBiquadFilter();
      const gain = this.jukeboxCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.jukeboxGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    };

    const tick = () => {
      const step = this.jukeboxStep;
      this.jukeboxStep += 1;
      if (preset === 'twilight') {
        const chord = this.chords[step % this.chords.length];
        chord.forEach((freq, i) => triggerTone(freq, 2.3, 0.12, 'triangle', 920, i * 0.07));
      } else if (preset === 'rainy-study') {
        const minorChords = [
          [220.0, 261.63, 329.63, 392.0],
          [174.61, 220.0, 261.63, 329.63],
          [196.0, 246.94, 293.66, 349.23],
          [164.81, 196.0, 246.94, 329.63],
        ];
        const c = minorChords[step % minorChords.length];
        c.forEach((freq, i) => triggerTone(freq, 2.5, 0.105, 'sine', 780, i * 0.12));
        triggerTone(c[2] * 2, 0.55, 0.068, 'triangle', 1120, 0.9);
      } else {
        const arp = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66];
        const note = arp[step % arp.length];
        triggerTone(note, 0.24, 0.11, 'triangle', 1550, 0);
        if (step % 4 === 0) {
          triggerTone(note / 2, 0.65, 0.12, 'sine', 560, 0);
        }
      }
    };

    tick();
    const intervalMs = preset === 'arcade-breeze' ? 280 : preset === 'rainy-study' ? 2800 : 2500;
    this.jukeboxTimer = window.setInterval(tick, intervalMs);
  }
}

export const sound = new SoundEngine();
