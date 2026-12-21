import { ensureAudioUnlocked, getAudioContext } from './audioContext';
import { GuitarEffectsChain, type GuitarToneSettings } from './effectsChain';
import { synthesizeKarplusStrongBuffer } from './karplusStrong';
import { sampleLoader, type SampleEngineStatus } from './sampleLoader';

export interface PlayableFretNote {
  midi: number;
  stringIndex: number;
  fret: number;
}

export interface PlayNoteOptions {
  velocity?: number;
  durationSec?: number;
  when?: number;
  bendSemitones?: number;
  slideFromSemitones?: number;
  palmMute?: boolean;
  legato?: boolean;
}

class GuitarSynthFacade {
  private chain: GuitarEffectsChain | null = null;
  private toneSettings: GuitarToneSettings = {
    mode: 'clean',
    gain: 0.35,
    tone: 0.68,
    reverb: 0.28,
    delay: 0.14,
    master: 0.8,
  };
  private scheduledTimers: number[] = [];
  private activeSources = new Set<AudioBufferSourceNode>();

  private async ensureChain(): Promise<{ ctx: AudioContext; chain: GuitarEffectsChain } | null> {
    const ctx = await ensureAudioUnlocked();
    if (!ctx) return null;
    if (!this.chain) {
      this.chain = new GuitarEffectsChain(ctx, this.toneSettings);
      sampleLoader.preloadAll(ctx);
    }
    return { ctx, chain: this.chain };
  }

  public getSampleStatus(): SampleEngineStatus {
    return sampleLoader.getStatus();
  }

  public subscribeSampleStatus(cb: (status: SampleEngineStatus) => void): () => void {
    return sampleLoader.subscribe(cb);
  }

  public setForcePhysicalFallback(enabled: boolean) {
    sampleLoader.setForceFallback(enabled);
  }

  public updateToneSettings(partial: Partial<GuitarToneSettings>) {
    this.toneSettings = { ...this.toneSettings, ...partial };
    if (this.chain) {
      this.chain.applySettings(this.toneSettings);
    }
  }

  public getToneSettings(): GuitarToneSettings {
    return { ...this.toneSettings };
  }

  public stopAll() {
    for (const id of this.scheduledTimers) {
      window.clearTimeout(id);
    }
    this.scheduledTimers = [];

    const ctx = getAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      for (const src of this.activeSources) {
        try {
          src.stop(now + 0.02);
        } catch {
          // already ended
        }
      }
    }
    this.activeSources.clear();
  }

  public async playNote(
    midi: number,
    velocityOrOpts: number | PlayNoteOptions = 0.85,
    durationSecArg = 1.8,
  ): Promise<void> {
    const ready = await this.ensureChain();
    if (!ready) return;
    const { ctx, chain } = ready;

    const opts: PlayNoteOptions =
      typeof velocityOrOpts === 'number'
        ? { velocity: velocityOrOpts, durationSec: durationSecArg }
        : velocityOrOpts;

    const velocity = opts.velocity ?? 0.85;
    const durationSec = opts.palmMute
      ? Math.min(opts.durationSec ?? 0.45, 0.36)
      : (opts.durationSec ?? 1.8);

    const cached = sampleLoader.getCachedSample(midi);
    let buffer: AudioBuffer;
    let playbackRate = 1;

    if (cached) {
      buffer = cached.buffer;
      playbackRate = cached.playbackRate;
    } else {
      const { zoneMidi } = sampleLoader.findNearestZone(midi);
      void sampleLoader.loadZone(ctx, zoneMidi);
      buffer = synthesizeKarplusStrongBuffer(ctx, midi, Math.max(1.5, durationSec));
      playbackRate = 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const startTime = Math.max(ctx.currentTime, opts.when ?? ctx.currentTime);

    if (opts.slideFromSemitones && opts.slideFromSemitones !== 0) {
      const startRate = playbackRate * Math.pow(2, opts.slideFromSemitones / 12);
      src.playbackRate.setValueAtTime(startRate, startTime);
      src.playbackRate.exponentialRampToValueAtTime(playbackRate, startTime + 0.085);
    } else {
      src.playbackRate.setValueAtTime(playbackRate, startTime);
    }

    if (opts.bendSemitones && opts.bendSemitones > 0) {
      const targetRate = playbackRate * Math.pow(2, opts.bendSemitones / 12);
      const bendStart = startTime + Math.min(0.06, durationSec * 0.15);
      const bendEnd = startTime + Math.min(0.24, durationSec * 0.55);
      src.playbackRate.setValueAtTime(playbackRate, bendStart);
      src.playbackRate.linearRampToValueAtTime(targetRate, bendEnd);
    }

    const noteGain = ctx.createGain();
    const attack = opts.legato ? 0.018 : 0.004;
    const effVel = opts.legato ? velocity * 0.86 : velocity;
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(effVel, startTime + attack);
    if (opts.palmMute) {
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    } else {
      noteGain.gain.setValueAtTime(effVel, startTime + Math.max(0.06, durationSec - 0.14));
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    }

    if (opts.palmMute) {
      const muteLpf = ctx.createBiquadFilter();
      muteLpf.type = 'lowpass';
      muteLpf.frequency.value = 1150;
      src.connect(muteLpf);
      muteLpf.connect(noteGain);
      src.onended = () => {
        this.activeSources.delete(src);
        muteLpf.disconnect();
        noteGain.disconnect();
      };
    } else {
      src.connect(noteGain);
      src.onended = () => {
        this.activeSources.delete(src);
        noteGain.disconnect();
      };
    }

    noteGain.connect(chain.input);
    this.activeSources.add(src);

    src.start(startTime);
    src.stop(startTime + durationSec + 0.04);
  }

  public async strumNotes(
    notes: readonly PlayableFretNote[],
    direction: 'down' | 'up' = 'down',
    onNoteActive?: (note: PlayableFretNote | null, index: number) => void,
    onComplete?: () => void,
  ): Promise<void> {
    this.stopAll();
    if (notes.length === 0) {
      onComplete?.();
      return;
    }
    await this.ensureChain();

    const ordered = [...notes].sort((a, b) =>
      direction === 'down' ? a.stringIndex - b.stringIndex : b.stringIndex - a.stringIndex,
    );
    const staggerMs = 26;

    ordered.forEach((note, idx) => {
      const id = window.setTimeout(() => {
        void this.playNote(note.midi, 0.72, 2.0);
        onNoteActive?.(note, idx);
      }, idx * staggerMs);
      this.scheduledTimers.push(id);
    });

    const endId = window.setTimeout(() => {
      onNoteActive?.(null, -1);
      onComplete?.();
    }, ordered.length * staggerMs + 750);
    this.scheduledTimers.push(endId);
  }

  public async playSequence(
    notes: readonly PlayableFretNote[],
    bpm = 110,
    onNoteActive?: (note: PlayableFretNote | null, index: number) => void,
    onComplete?: () => void,
  ): Promise<void> {
    this.stopAll();
    if (notes.length === 0) {
      onComplete?.();
      return;
    }
    await this.ensureChain();

    // Eighth-note steps at given BPM
    const stepMs = Math.max(120, Math.round((60000 / Math.max(40, Math.min(240, bpm))) / 2));

    notes.forEach((note, idx) => {
      const id = window.setTimeout(() => {
        void this.playNote(note.midi, 0.8, Math.min(1.6, (stepMs / 1000) * 2.2));
        onNoteActive?.(note, idx);
      }, idx * stepMs);
      this.scheduledTimers.push(id);
    });

    const endId = window.setTimeout(() => {
      onNoteActive?.(null, -1);
      onComplete?.();
    }, notes.length * stepMs + 280);
    this.scheduledTimers.push(endId);
  }
}

export const guitarSynth = new GuitarSynthFacade();
