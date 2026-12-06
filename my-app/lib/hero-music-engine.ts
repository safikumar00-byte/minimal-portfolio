export interface HeroTrack {
  id: string;
  title: string;
  artist: string;
  mood: string;
  bpm: number;
  durationSec: number;
  chords: number[][];
  bass: number[];
  melody: (number | null)[];
  style: "rhodes" | "rain" | "minimal";
}

export const HERO_TRACKS: HeroTrack[] = [
  {
    id: "late-night-studio",
    title: "Late Night Studio",
    artist: "Sunil Radio · 01",
    mood: "Warm Rhodes",
    bpm: 82,
    durationSec: 96,
    chords: [
      [293.66, 369.99, 440.0, 554.37],
      [246.94, 293.66, 369.99, 493.88],
      [196.0, 293.66, 369.99, 440.0],
      [220.0, 277.18, 329.63, 369.99],
    ],
    bass: [146.83, 123.47, 98.0, 110.0],
    melody: [
      659.25, null, 554.37, 440.0, null, 587.33, null, 659.25,
      554.37, null, 440.0, null, 369.99, null, 440.0, null,
    ],
    style: "rhodes",
  },
  {
    id: "visakhapatnam-rain",
    title: "Bay Rain",
    artist: "Sunil Radio · 02",
    mood: "Ambient Pad",
    bpm: 72,
    durationSec: 108,
    chords: [
      [174.61, 261.63, 329.63, 440.0],
      [164.81, 246.94, 293.66, 392.0],
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 392.0],
    ],
    bass: [87.31, 82.41, 73.42, 65.41],
    melody: [
      523.25, null, 659.25, null, 587.33, null, 440.0, null,
      493.88, null, 392.0, null, 440.0, null, 523.25, null,
    ],
    style: "rain",
  },
  {
    id: "grid-and-rhythm",
    title: "Grid & Rhythm",
    artist: "Sunil Radio · 03",
    mood: "Minimal Pulse",
    bpm: 96,
    durationSec: 90,
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 261.63, 329.63, 440.0],
      [130.81, 196.0, 246.94, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
    bass: [110.0, 87.31, 65.41, 98.0],
    melody: [
      523.25, 493.88, null, 392.0, 440.0, null, 523.25, null,
      659.25, null, 587.33, 523.25, null, 440.0, 392.0, null,
    ],
    style: "minimal",
  },
];

export class HeroSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private track: HeroTrack = HERO_TRACKS[0];
  private stepIndex = 0;
  private nextNoteTime = 0;
  private playing = false;
  private volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = "lowpass";
      this.masterFilter.frequency.value = 2400;
      this.masterFilter.Q.value = 0.6;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.scaledVolume(this.volume);

      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.18);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.03));
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private scaledVolume(normalized: number): number {
    const clamped = Math.min(1, Math.max(0, normalized));
    return Math.pow(clamped, 1.6) * 0.34;
  }

  public setVolume(percent: number): void {
    this.volume = Math.min(1, Math.max(0, percent / 100));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.scaledVolume(this.volume),
        this.ctx.currentTime,
        0.03,
      );
    }
  }

  public setTrack(track: HeroTrack, elapsedSec = 0): void {
    this.track = track;
    const stepDuration = 60 / track.bpm / 2; // 8th-note grid
    this.stepIndex = Math.max(0, Math.floor(elapsedSec / stepDuration));
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
  }

  public syncElapsed(elapsedSec: number): void {
    const stepDuration = 60 / this.track.bpm / 2;
    this.stepIndex = Math.max(0, Math.floor(elapsedSec / stepDuration));
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
  }

  public start(track: HeroTrack, elapsedSec: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.track = track;
    this.playing = true;
    const stepDuration = 60 / track.bpm / 2;
    this.stepIndex = Math.max(0, Math.floor(elapsedSec / stepDuration));
    this.nextNoteTime = ctx.currentTime + 0.05;

    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.scheduler(), 35);
    this.scheduler();
  }

  public stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.masterFilter = null;
    }
  }

  private scheduler(): void {
    if (!this.playing || !this.ctx || !this.masterFilter) return;
    const lookahead = 0.14;
    const stepDuration = 60 / this.track.bpm / 2;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.triggerStep(this.stepIndex, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.stepIndex += 1;
    }
  }

  private triggerStep(step: number, time: number, stepDuration: number): void {
    if (!this.ctx || !this.masterFilter) return;
    const barIndex = Math.floor(step / 16) % this.track.chords.length;
    const posInBar = step % 16;
    const chord = this.track.chords[barIndex];
    const bassFreq = this.track.bass[barIndex];

    // Warm chord pad / Rhodes hit on downbeats
    if (posInBar === 0 || (this.track.style === "minimal" && posInBar === 8)) {
      const chordLength =
        this.track.style === "rain"
          ? stepDuration * 15.5
          : stepDuration * 7.5;
      chord.forEach((freq, idx) => {
        this.playTone(
          freq,
          time + idx * 0.014,
          chordLength,
          this.track.style === "rain" ? "sine" : "triangle",
          0.075,
        );
      });
    }

    // Soft sub bass
    if (
      posInBar === 0 ||
      posInBar === 6 ||
      (this.track.style !== "rain" && posInBar === 10)
    ) {
      this.playTone(bassFreq, time, stepDuration * 3.4, "sine", 0.18);
    }

    // Gentle melodic plucks / chimes
    const melodyNote = this.track.melody[posInBar];
    if (melodyNote) {
      this.playTone(
        melodyNote,
        time,
        stepDuration * (this.track.style === "rain" ? 4.2 : 2.2),
        "sine",
        0.085,
      );
    }

    // Subtle percussive brush / pulse
    if (this.track.style !== "rain") {
      if (posInBar % 4 === 0) {
        this.playKick(time);
      }
      if (posInBar % 2 === 1 && this.noiseBuffer) {
        this.playBrush(time, posInBar % 4 === 2 ? 0.025 : 0.014);
      }
    } else if (posInBar % 4 === 2 && this.noiseBuffer) {
      this.playBrush(time, 0.01);
    }
  }

  private playTone(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    if (!this.ctx || !this.masterFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private playKick(time: number): void {
    if (!this.ctx || !this.masterFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(108, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.22, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playBrush(time: number, level: number): void {
    if (!this.ctx || !this.masterFilter || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3800;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterFilter);
    src.start(time);
    src.stop(time + 0.09);
  }
}
