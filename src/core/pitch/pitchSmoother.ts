import { frequencyToPitchInfo, type PitchDetectionResult } from './yinDetector';

export interface SmoothedPitchResult extends PitchDetectionResult {
  stableFrames: number;
}

/**
 * Multi-frame median pitch smoother with anti-octave-jump protection.
 * Rejects single-frame 2x / 0.5x harmonic octave glitches while tracking real note changes smoothly.
 */
export class PitchSmoother {
  private history: number[] = [];
  private lastStableMidi: number | null = null;
  private stableFrames = 0;
  private pendingOctaveJumpCount = 0;

  constructor(private readonly windowSize = 5) {}

  public reset() {
    this.history = [];
    this.lastStableMidi = null;
    this.stableFrames = 0;
    this.pendingOctaveJumpCount = 0;
  }

  public push(raw: PitchDetectionResult | null): SmoothedPitchResult | null {
    if (!raw) {
      this.stableFrames = 0;
      this.pendingOctaveJumpCount = 0;
      if (this.history.length > 0) this.history.shift();
      return null;
    }

    // Anti-octave-jump guard: if raw jumps exactly ±12 semitones (±1.5 semi) from recent median,
    // require 2 consecutive confirmations before accepting (filters transient 2nd-harmonic pops).
    if (this.history.length >= 2) {
      const prevMedian = this.computeMedian(this.history);
      const ratio = raw.frequencyHz / prevMedian;
      const isOctaveSpike =
        (ratio > 1.88 && ratio < 2.12) || (ratio > 0.47 && ratio < 0.53);
      if (isOctaveSpike && this.pendingOctaveJumpCount < 2) {
        this.pendingOctaveJumpCount++;
        const heldInfo = frequencyToPitchInfo(prevMedian);
        return {
          ...raw,
          frequencyHz: Number(prevMedian.toFixed(2)),
          ...heldInfo,
          stableFrames: this.stableFrames,
        };
      }
    }
    this.pendingOctaveJumpCount = 0;

    this.history.push(raw.frequencyHz);
    if (this.history.length > this.windowSize) {
      this.history.shift();
    }

    const medianFreq = this.computeMedian(this.history);
    const info = frequencyToPitchInfo(medianFreq);

    if (this.lastStableMidi === info.nearestMidi) {
      this.stableFrames++;
    } else {
      this.lastStableMidi = info.nearestMidi;
      this.stableFrames = 1;
    }

    return {
      frequencyHz: Number(medianFreq.toFixed(2)),
      ...info,
      confidence: raw.confidence,
      rms: raw.rms,
      stableFrames: this.stableFrames,
    };
  }

  private computeMedian(arr: readonly number[]): number {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  }
}
