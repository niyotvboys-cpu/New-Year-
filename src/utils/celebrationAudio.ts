// Web Audio API + Speech Synthesis Manager for Happy New Year 2027 – Emmi Wee.
// Plays upbeat celebratory Happy New Year songs, realistic firework launch/burst acoustics,
// and a joyful chorus of many kids' voices saying "Happy New Year!".

export type FireworkAudioStyle = 'chrysanthemum' | 'willow' | 'ring' | 'peony';

interface FormantSyllable {
  start: number;
  duration: number;
  f1: number;
  f2: number;
  f3: number;
  breathAttack?: boolean;
  chordIndex: number;
}

class CelebrationAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private isPlayingMusic = false;
  private hasPlayedEntryVoices = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.82;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.38;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.6;
      this.sfxGain.connect(this.masterGain);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 0.78;
      this.voiceGain.connect(this.masterGain);

      // Pre-generate 2 seconds of white noise buffer for firework bursts and joyful cheering
      const bufferLen = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
      const channel = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferLen; i += 1) {
        channel[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public unlockAudio(triggerEntryVoices = false, lang: 'en' | 'rw' = 'en'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const begin = () => {
      if (!this.isPlayingMusic) {
        this.isPlayingMusic = true;
        this.stepIndex = 0;
        this.scheduleNextPhrase();
      }
      if (triggerEntryVoices && !this.hasPlayedEntryVoices) {
        this.hasPlayedEntryVoices = true;
        this.playKidsHappyNewYear(lang);
      }
    };

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (ctx.state === 'running') {
          begin();
        }
      });
    } else {
      begin();
    }
  }

  public startCelebrationMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlayingMusic) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (ctx.state === 'running' && !this.isPlayingMusic) {
          this.isPlayingMusic = true;
          this.stepIndex = 0;
          this.scheduleNextPhrase();
        }
      });
      return;
    }

    this.isPlayingMusic = true;
    this.stepIndex = 0;
    this.scheduleNextPhrase();
  }

  private scheduleNextPhrase(): void {
    if (!this.isPlayingMusic || !this.ctx || !this.musicGain) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Bright celebratory Happy New Year song progression (Dmaj9 -> Bm7 -> Gmaj7 -> A7sus4)
    const progression: Array<{ bass: number; chord: number[]; melody: number[] }> = [
      {
        bass: 73.42,
        chord: [293.66, 369.99, 440.0, 554.37],
        melody: [587.33, 739.99, 880.0, 1108.73, 1174.66, 880.0],
      },
      {
        bass: 61.74,
        chord: [246.94, 293.66, 369.99, 440.0],
        melody: [493.88, 587.33, 739.99, 880.0, 987.77, 739.99],
      },
      {
        bass: 98.0,
        chord: [196.0, 293.66, 369.99, 493.88],
        melody: [587.33, 739.99, 987.77, 1174.66, 987.77, 880.0],
      },
      {
        bass: 110.0,
        chord: [220.0, 329.63, 440.0, 554.37],
        melody: [659.25, 880.0, 1108.73, 1318.51, 1174.66, 880.0],
      },
    ];

    const phrase = progression[this.stepIndex % progression.length];
    this.stepIndex += 1;

    // Warm sub-bass pulse
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(phrase.bass, now);
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.11, now + 0.3);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    bassOsc.connect(bassGain);
    bassGain.connect(this.musicGain);
    bassOsc.start(now);
    bassOsc.stop(now + 2.85);

    // Lush festive pad
    phrase.chord.forEach((freq, idx) => {
      if (!this.musicGain) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.05, now + 0.5);
      env.gain.exponentialRampToValueAtTime(0.001, now + 2.9);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 2.95);
    });

    // Joyful New Year bells & celesta melody
    phrase.melody.forEach((freq, beat) => {
      if (!this.musicGain) return;
      const startTime = now + beat * 0.42;

      const osc = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq * 2, startTime);
      bellGain.gain.value = 0.16;

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.065, startTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, startTime + 1.15);

      osc.connect(env);
      bell.connect(bellGain);
      bellGain.connect(env);
      env.connect(this.musicGain);

      osc.start(startTime);
      bell.start(startTime);
      osc.stop(startTime + 1.2);
      bell.stop(startTime + 1.2);
    });

    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextPhrase();
    }, 2600);
  }

  /**
   * Plays a joyful group of many kids' voices saying/singing "Happy New Year!"
   * or "Umwaka Mushya Muhire!" in Kinyarwanda mode.
   */
  public playKidsHappyNewYear(lang: 'en' | 'rw' = 'en'): void {
    const ctx = this.ensureContext();
    this.hasPlayedEntryVoices = true;

    // 1. Multi-kid chorus using bright children's vocal tract formants (F1/F2/F3 scaled up ~1.3x)
    if (ctx && this.voiceGain && ctx.state === 'running') {
      const now = ctx.currentTime;

      // Bright high children's harmony notes ("Ha - ppy - New - Year!")
      const kidsChords: number[][] = [
        [392.0, 440.0, 523.25, 587.33],   // "Hap-"
        [440.0, 493.88, 587.33, 659.25],  // "-py"
        [493.88, 587.33, 659.25, 783.99], // "New"
        [587.33, 739.99, 880.0, 1174.66], // "Year!" excited upward cheer
      ];

      // Scaled child vocal tract formants for "Ha - ppy - New - Year!"
      const syllables: FormantSyllable[] = [
        { start: 0.0, duration: 0.22, f1: 920, f2: 1620, f3: 3150, breathAttack: true, chordIndex: 0 },
        { start: 0.23, duration: 0.22, f1: 420, f2: 2750, f3: 3450, chordIndex: 1 },
        { start: 0.48, duration: 0.28, f1: 440, f2: 1280, f3: 2850, chordIndex: 2 },
        { start: 0.78, duration: 0.96, f1: 680, f2: 2200, f3: 3200, chordIndex: 3 },
      ];

      const vibrato = ctx.createOscillator();
      const vibratoDepth = ctx.createGain();
      vibrato.frequency.setValueAtTime(6.1, now);
      vibratoDepth.gain.setValueAtTime(9, now);
      vibrato.connect(vibratoDepth);
      vibrato.start(now);
      vibrato.stop(now + 2.05);

      // Simulate 12 individual children with slight human timing offsets (0..45ms) and pitch variations
      const kidOffsets = [
        { timeOffset: 0.0, cents: -18 },
        { timeOffset: 0.015, cents: 14 },
        { timeOffset: 0.032, cents: -6 },
        { timeOffset: 0.045, cents: 24 },
      ];

      syllables.forEach((syl) => {
        if (!this.voiceGain) return;
        const chord = kidsChords[syl.chordIndex];

        kidOffsets.forEach((kid, kidIdx) => {
          if (!this.voiceGain) return;
          const t0 = now + syl.start + kid.timeOffset;
          const tEnd = t0 + syl.duration;

          const formantSum = ctx.createGain();
          formantSum.gain.setValueAtTime(0.0001, t0);
          formantSum.gain.linearRampToValueAtTime(0.18, t0 + 0.035);
          formantSum.gain.setValueAtTime(0.16, Math.max(t0 + 0.04, tEnd - 0.08));
          formantSum.gain.exponentialRampToValueAtTime(0.0008, tEnd + 0.12);
          formantSum.connect(this.voiceGain);

          const f1Filter = ctx.createBiquadFilter();
          f1Filter.type = 'bandpass';
          f1Filter.frequency.setValueAtTime(syl.f1, t0);
          f1Filter.Q.value = 5.0;

          const f2Filter = ctx.createBiquadFilter();
          f2Filter.type = 'bandpass';
          f2Filter.frequency.setValueAtTime(syl.f2, t0);
          f2Filter.Q.value = 6.8;

          const f3Filter = ctx.createBiquadFilter();
          f3Filter.type = 'bandpass';
          f3Filter.frequency.setValueAtTime(syl.f3, t0);
          f3Filter.Q.value = 8.2;

          f1Filter.connect(formantSum);
          f2Filter.connect(formantSum);
          f3Filter.connect(formantSum);

          const baseFreq = chord[kidIdx % chord.length];
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(baseFreq, t0);
          if (syl.chordIndex === 3) {
            osc.frequency.linearRampToValueAtTime(baseFreq * 1.07, t0 + 0.18);
            osc.frequency.linearRampToValueAtTime(baseFreq * 0.99, tEnd);
          }
          osc.detune.setValueAtTime(kid.cents, t0);
          vibratoDepth.connect(osc.detune);

          const partGain = ctx.createGain();
          partGain.gain.value = 0.22;

          osc.connect(partGain);
          partGain.connect(f1Filter);
          partGain.connect(f2Filter);
          partGain.connect(f3Filter);

          osc.start(t0);
          osc.stop(tEnd + 0.14);
        });

        if (syl.breathAttack && this.noiseBuffer) {
          const t0 = now + syl.start;
          const breath = ctx.createBufferSource();
          breath.buffer = this.noiseBuffer;
          const bFilter = ctx.createBiquadFilter();
          bFilter.type = 'bandpass';
          bFilter.frequency.setValueAtTime(2200, t0);
          bFilter.Q.value = 2.0;
          const bGain = ctx.createGain();
          bGain.gain.setValueAtTime(0.001, t0);
          bGain.gain.linearRampToValueAtTime(0.055, t0 + 0.02);
          bGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);

          breath.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(this.voiceGain);
          breath.start(t0, 0, 0.09);
        }
      });

      // Joyful kids' cheer & applause shimmer on "Year!"
      if (this.noiseBuffer) {
        const cheer = ctx.createBufferSource();
        cheer.buffer = this.noiseBuffer;
        const cheerFilter = ctx.createBiquadFilter();
        cheerFilter.type = 'bandpass';
        cheerFilter.frequency.setValueAtTime(1650, now + 0.72);
        cheerFilter.Q.value = 1.2;
        const cheerGain = ctx.createGain();
        cheerGain.gain.setValueAtTime(0.0001, now + 0.72);
        cheerGain.gain.linearRampToValueAtTime(0.06, now + 0.96);
        cheerGain.gain.exponentialRampToValueAtTime(0.001, now + 2.05);

        cheer.connect(cheerFilter);
        cheerFilter.connect(cheerGain);
        cheerGain.connect(this.voiceGain);
        cheer.start(now + 0.72, 0.1, 1.35);
      }
    }

    // 2. Spoken cheerful high-pitched kids' voices via Web Speech API
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const voices =
          this.cachedVoices.length > 0
            ? this.cachedVoices
            : window.speechSynthesis.getVoices();
        const englishVoices = voices.filter((v) =>
          v.lang.toLowerCase().startsWith('en')
        );
        const voiceA = englishVoices[0] || voices[0] || null;
        const voiceB = englishVoices[1] || voiceA;
        const phrase = lang === 'rw' ? 'Umwaka Mushya Muhire!' : 'Happy New Year!';

        const kidOne = new SpeechSynthesisUtterance(phrase);
        if (voiceA) kidOne.voice = voiceA;
        kidOne.pitch = 1.55;
        kidOne.rate = lang === 'rw' ? 0.95 : 1.04;
        kidOne.volume = 0.85;
        window.speechSynthesis.speak(kidOne);

        const kidTwo = new SpeechSynthesisUtterance(phrase);
        if (voiceB) kidTwo.voice = voiceB;
        kidTwo.pitch = 1.42;
        kidTwo.rate = lang === 'rw' ? 0.98 : 1.08;
        kidTwo.volume = 0.78;
        window.speechSynthesis.speak(kidTwo);
      } catch {
        // Ignore if speechSynthesis is unavailable
      }
    }
  }

  public playRocketLaunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const duration = 0.52;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.5;
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now, 0, duration);

    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(620, now);
    whistle.frequency.exponentialRampToValueAtTime(1480, now + duration * 0.85);
    wGain.gain.setValueAtTime(0.0001, now);
    wGain.gain.linearRampToValueAtTime(0.022, now + 0.08);
    wGain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    whistle.connect(wGain);
    wGain.connect(this.sfxGain);
    whistle.start(now);
    whistle.stop(now + duration);
  }

  public playFireworkBurst(
    intensity = 1,
    style: FireworkAudioStyle = 'chrysanthemum'
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const vol = Math.min(1.15, Math.max(0.4, intensity));

    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(125 * (0.9 + Math.random() * 0.2), now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.42);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.28 * vol, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now);
    subOsc.stop(now + 0.5);

    const shellNoise = ctx.createBufferSource();
    shellNoise.buffer = this.noiseBuffer;

    const shellFilter = ctx.createBiquadFilter();
    shellFilter.type = 'lowpass';
    shellFilter.frequency.setValueAtTime(2400, now);
    shellFilter.frequency.exponentialRampToValueAtTime(260, now + 0.55);

    const shellGain = ctx.createGain();
    shellGain.gain.setValueAtTime(0.28 * vol, now);
    shellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    shellNoise.connect(shellFilter);
    shellFilter.connect(shellGain);
    shellGain.connect(this.sfxGain);
    shellNoise.start(now, Math.random() * 0.5, 0.62);

    const crackleCount = style === 'willow' ? 6 : style === 'chrysanthemum' ? 5 : 3;
    for (let i = 0; i < crackleCount; i += 1) {
      const offset = 0.08 + i * 0.09 + Math.random() * 0.07;
      const crackleLen = 0.09 + Math.random() * 0.08;

      const cNoise = ctx.createBufferSource();
      cNoise.buffer = this.noiseBuffer;

      const cFilter = ctx.createBiquadFilter();
      cFilter.type = 'highpass';
      cFilter.frequency.setValueAtTime(1800 + Math.random() * 1400, now + offset);

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.001, now + offset);
      cGain.gain.linearRampToValueAtTime(0.075 * vol, now + offset + 0.008);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + offset + crackleLen);

      cNoise.connect(cFilter);
      cFilter.connect(cGain);
      cGain.connect(this.sfxGain);
      cNoise.start(now + offset, Math.random() * 1.1, crackleLen);
    }
  }

  public dispose(): void {
    this.isPlayingMusic = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const celebrationAudio = new CelebrationAudioManager();
