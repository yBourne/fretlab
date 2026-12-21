import { ensureAudioUnlocked } from './audioContext';
import { guitarSynth } from './guitarSynth';
import {
  generateChordVoicings,
  getChordQualityById,
  midiToFrequency,
  type ProgressionBar,
  type TuningConfig,
} from '../theory';
import type { DrumGrooveId } from '../data/progressionTemplates';

export interface BackingConfig {
  bpm: number;
  groove: DrumGrooveId;
  drumsEnabled: boolean;
  bassEnabled: boolean;
  chordsEnabled: boolean;
  drumsVolume: number; // 0..1
  bassVolume: number; // 0..1
  chordsVolume: number; // 0..1
  loopRange: [number, number] | null; // inclusive bar indices
}

export interface BackingTickInfo {
  barIndex: number;
  beatInBar: number; // 0-based
  beatsInBar: number;
}

/** Pure helper for Tap Tempo calculation from recent timestamp ms array */
export function computeTapTempoBpm(timestampsMs: readonly number[]): number | null {
  if (timestampsMs.length < 2) return null;
  const recent = timestampsMs.slice(-6);
  const intervals: number[] = [];
  for (let i = 1; i < recent.length; i++) {
    const dt = recent[i] - recent[i - 1];
    if (dt >= 220 && dt <= 2000) intervals.push(dt);
  }
  if (intervals.length === 0) return null;
  const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  return Math.max(40, Math.min(240, Math.round(60000 / avg)));
}

/**
 * High-precision Web Audio API Lookahead Scheduler (25ms poll / 100ms lookahead)
 * driving synthesized Drums/Metronome, Electric Bass, and Electric Guitar Chord Comping
 * with zero drift and synchronized bar/beat UI callbacks.
 */
class BackingLoopEngine {
  private running = false;
  private timerId: number | null = null;
  private uiTimers: number[] = [];
  private noiseBuffer: AudioBuffer | null = null;

  private bars: ProgressionBar[] = [];
  private tuning: TuningConfig | null = null;
  private config: BackingConfig = {
    bpm: 108,
    groove: 'rock',
    drumsEnabled: true,
    bassEnabled: true,
    chordsEnabled: true,
    drumsVolume: 0.72,
    bassVolume: 0.7,
    chordsVolume: 0.62,
    loopRange: null,
  };

  private nextStepTime = 0;
  private currentBarIdx = 0;
  private currentSubBeat = 0; // eighth-note resolution (0..beats*2-1)
  private onTick: ((info: BackingTickInfo) => void) | null = null;

  public updateConfig(partial: Partial<BackingConfig>) {
    this.config = { ...this.config, ...partial };
  }

  public updateBars(bars: ProgressionBar[], tuning: TuningConfig) {
    this.bars = bars;
    this.tuning = tuning;
    if (this.currentBarIdx >= bars.length) {
      this.currentBarIdx = 0;
      this.currentSubBeat = 0;
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public async start(
    bars: ProgressionBar[],
    tuning: TuningConfig,
    config: BackingConfig,
    onTick: (info: BackingTickInfo) => void,
  ): Promise<void> {
    this.stop();
    if (bars.length === 0) return;

    const ctx = await ensureAudioUnlocked();
    if (!ctx) return;

    this.bars = bars;
    this.tuning = tuning;
    this.config = { ...config };
    this.onTick = onTick;
    this.ensureNoiseBuffer(ctx);

    const [startBar] = this.getEffectiveLoopRange();
    this.currentBarIdx = startBar;
    this.currentSubBeat = 0;
    this.nextStepTime = ctx.currentTime + 0.06;
    this.running = true;

    this.schedulerTick(ctx);
    this.timerId = window.setInterval(() => this.schedulerTick(ctx), 25);
  }

  public stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    for (const id of this.uiTimers) window.clearTimeout(id);
    this.uiTimers = [];
  }

  private getEffectiveLoopRange(): [number, number] {
    const maxIdx = Math.max(0, this.bars.length - 1);
    if (!this.config.loopRange) return [0, maxIdx];
    const start = Math.max(0, Math.min(maxIdx, this.config.loopRange[0]));
    const end = Math.max(start, Math.min(maxIdx, this.config.loopRange[1]));
    return [start, end];
  }

  private ensureNoiseBuffer(ctx: AudioContext) {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) return;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let seed = 424242;
    for (let i = 0; i < len; i++) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      ch[i] = (seed / 0xffffffff) * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  private schedulerTick(ctx: AudioContext) {
    if (!this.running || this.bars.length === 0) return;

    const lookaheadSec = 0.11;
    while (this.nextStepTime < ctx.currentTime + lookaheadSec) {
      const [loopStart, loopEnd] = this.getEffectiveLoopRange();
      if (this.currentBarIdx < loopStart || this.currentBarIdx > loopEnd) {
        this.currentBarIdx = loopStart;
        this.currentSubBeat = 0;
      }

      const bar = this.bars[this.currentBarIdx];
      const beats = Math.max(1, bar.beats);
      const totalSubBeats = beats * 2; // 8th-note grid

      this.scheduleSubBeat(ctx, bar, this.currentBarIdx, this.currentSubBeat, beats, this.nextStepTime);

      // Advance eighth-note step (with gentle swing feel on jazz/blues odd eighth notes)
      const beatDuration = 60 / Math.max(40, Math.min(240, this.config.bpm));
      const isSwing = this.config.groove === 'jazz' || this.config.groove === 'blues';
      const stepDur = isSwing
        ? this.currentSubBeat % 2 === 0
          ? beatDuration * 0.62
          : beatDuration * 0.38
        : beatDuration * 0.5;

      this.nextStepTime += stepDur;
      this.currentSubBeat++;

      if (this.currentSubBeat >= totalSubBeats) {
        this.currentSubBeat = 0;
        this.currentBarIdx = this.currentBarIdx >= loopEnd ? loopStart : this.currentBarIdx + 1;
      }
    }
  }

  private scheduleSubBeat(
    ctx: AudioContext,
    bar: ProgressionBar,
    barIdx: number,
    subBeat: number,
    beatsInBar: number,
    time: number,
  ) {
    const isQuarterBeat = subBeat % 2 === 0;
    const beatInBar = Math.floor(subBeat / 2);

    // Sync UI cursor precisely at each quarter beat
    if (isQuarterBeat && this.onTick) {
      const delayMs = Math.max(0, Math.round((time - ctx.currentTime) * 1000));
      const cb = this.onTick;
      const tid = window.setTimeout(() => {
        if (this.running) cb({ barIndex: barIdx, beatInBar, beatsInBar });
      }, delayMs);
      this.uiTimers.push(tid);
      if (this.uiTimers.length > 32) this.uiTimers.shift();
    }

    // 1. Drums / Metronome
    if (this.config.drumsEnabled && this.config.drumsVolume > 0.01) {
      this.scheduleDrums(ctx, this.config.groove, subBeat, beatInBar, time, this.config.drumsVolume);
    }

    // 2. Electric Bass root / fifth pulse
    if (this.config.bassEnabled && this.config.bassVolume > 0.01) {
      const playBass =
        (this.config.groove === 'funk' && (subBeat === 0 || subBeat === 3 || subBeat === 4 || subBeat === 6)) ||
        (this.config.groove === 'jazz' && isQuarterBeat) ||
        (this.config.groove !== 'funk' && this.config.groove !== 'jazz' && (subBeat === 0 || subBeat === 4 || subBeat === 6));
      if (playBass) {
        // Bass sits cleanly in E1..Eb2 (MIDI 28..43)
        let bassMidi = 36 + bar.root; // C2..B2
        if (bassMidi > 43) bassMidi -= 12;
        if (subBeat === 4 && this.config.groove !== 'metronome') {
          bassMidi += 7; // 5th bounce on beat 3
        } else if (this.config.groove === 'jazz' && beatInBar === 1) {
          bassMidi += 4;
        } else if (this.config.groove === 'jazz' && beatInBar === 3) {
          bassMidi += 7;
        }
        this.playBassNote(ctx, bassMidi, time, 0.34, this.config.bassVolume * 0.42);
      }
    }

    // 3. Electric Guitar Comping through our studio guitarSynth
    if (this.config.chordsEnabled && this.config.chordsVolume > 0.01 && this.tuning) {
      const strumNow =
        subBeat === 0 ||
        (this.config.groove === 'funk' && (subBeat === 3 || subBeat === 6)) ||
        (this.config.groove === 'jazz' && subBeat === 5) ||
        (this.config.groove === 'blues' && subBeat === 4);

      if (strumNow) {
        const quality = getChordQualityById(bar.qualityId);
        const voicings = generateChordVoicings(this.tuning, bar.root, quality, {
          category: this.config.groove === 'jazz' ? 'shell' : 'all',
          limit: 2,
        });
        const v = voicings[0];
        if (v) {
          const vel = (subBeat === 0 ? 0.56 : 0.36) * this.config.chordsVolume;
          const dur = this.config.groove === 'funk' ? 0.28 : 1.15;
          let stagger = 0;
          v.frets.forEach((f, s) => {
            if (f !== null && this.tuning) {
              const midi = this.tuning.openStringMidi[s] + f;
              void guitarSynth.playNote(midi, {
                velocity: vel,
                durationSec: dur,
                when: time + stagger,
                palmMute: this.config.groove === 'funk' && subBeat !== 0,
              });
              stagger += 0.014;
            }
          });
        }
      }
    }
  }

  private scheduleDrums(
    ctx: AudioContext,
    groove: DrumGrooveId,
    subBeat: number,
    beatInBar: number,
    time: number,
    vol: number,
  ) {
    if (groove === 'metronome') {
      if (subBeat % 2 === 0) {
        this.playClick(ctx, time, beatInBar === 0, vol * 0.55);
      }
      return;
    }

    if (groove === 'rock') {
      if (subBeat === 0 || subBeat === 4 || subBeat === 5) this.playKick(ctx, time, vol * 0.72);
      if (subBeat === 2 || subBeat === 6) this.playSnare(ctx, time, vol * 0.55);
      this.playHiHat(ctx, time, subBeat % 2 === 0 ? vol * 0.24 : vol * 0.14);
    } else if (groove === 'blues') {
      if (subBeat === 0 || subBeat === 4) this.playKick(ctx, time, vol * 0.68);
      if (subBeat === 2 || subBeat === 6) this.playSnare(ctx, time, vol * 0.5);
      this.playHiHat(ctx, time, subBeat % 2 === 0 ? vol * 0.22 : vol * 0.16);
    } else if (groove === 'funk') {
      if (subBeat === 0 || subBeat === 3 || subBeat === 5) this.playKick(ctx, time, vol * 0.72);
      if (subBeat === 2 || subBeat === 6) this.playSnare(ctx, time, vol * 0.58);
      this.playHiHat(ctx, time, subBeat === 6 ? vol * 0.28 : vol * 0.17);
    } else if (groove === 'jazz') {
      if (subBeat === 0) this.playKick(ctx, time, vol * 0.38);
      if (subBeat === 2 || subBeat === 6) this.playHiHat(ctx, time, vol * 0.3);
      // Ride cymbal ding-ding-a-ding
      if (subBeat === 0 || subBeat === 2 || subBeat === 3 || subBeat === 4 || subBeat === 6 || subBeat === 7) {
        this.playHiHat(ctx, time, subBeat % 2 === 0 ? vol * 0.22 : vol * 0.12);
      }
    }
  }

  private playClick(ctx: AudioContext, time: number, accent: boolean, gainVal: number) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, time);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  private playKick(ctx: AudioContext, time: number, gainVal: number) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  private playSnare(ctx: AudioContext, time: number, gainVal: number) {
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(time);
      src.stop(time + 0.15);
    }
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, time);
    body.frequency.exponentialRampToValueAtTime(115, time + 0.06);
    bg.gain.setValueAtTime(gainVal * 0.55, time);
    bg.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
    body.connect(bg);
    bg.connect(ctx.destination);
    body.start(time);
    body.stop(time + 0.09);
  }

  private playHiHat(ctx: AudioContext, time: number, gainVal: number) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(time);
    src.stop(time + 0.06);
  }

  private playBassNote(
    ctx: AudioContext,
    midi: number,
    time: number,
    durationSec: number,
    gainVal: number,
  ) {
    const osc = ctx.createOscillator();
    const lpf = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFrequency(midi), time);
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(620, time);
    lpf.frequency.exponentialRampToValueAtTime(260, time + durationSec);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);
    osc.connect(lpf);
    lpf.connect(g);
    g.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + durationSec + 0.02);
  }
}

export const backingEngine = new BackingLoopEngine();
