import { midiToOctave, normalizePitchClass, spellPitchClass } from '../../theory';

export interface PitchDetectionResult {
  frequencyHz: number;
  midiFloat: number;
  nearestMidi: number;
  cents: number; // -50 .. +50
  noteName: string;
  octave: number;
  confidence: number; // 0 .. 1
  rms: number;
}

export interface YinOptions {
  minFreqHz?: number;
  maxFreqHz?: number;
  rmsThreshold?: number;
  yinThreshold?: number;
}

/**
 * Compute Root-Mean-Square amplitude of a time-domain audio buffer.
 */
export function computeRms(buffer: Float32Array): number {
  if (buffer.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    const v = buffer[i];
    sum += v * v;
  }
  return Math.sqrt(sum / buffer.length);
}

/**
 * Convert frequency (Hz) to exact floating MIDI note, nearest integer MIDI, and cents offset (-50..+50).
 */
export function frequencyToPitchInfo(frequencyHz: number): {
  midiFloat: number;
  nearestMidi: number;
  cents: number;
  noteName: string;
  octave: number;
} {
  const midiFloat = 69 + 12 * Math.log2(frequencyHz / 440);
  const nearestMidi = Math.round(midiFloat);
  const cents = Number(((midiFloat - nearestMidi) * 100).toFixed(1));
  const pc = normalizePitchClass(nearestMidi);
  const spelling = spellPitchClass(pc, 'sharp');
  return {
    midiFloat,
    nearestMidi,
    cents,
    noteName: spelling.display,
    octave: midiToOctave(nearestMidi),
  };
}

/**
 * Pure TypeScript Improved YIN Autocorrelation Pitch Detector.
 * Tuned for 6-string electric guitar full range: 60 Hz (below Drop C C2 65.41Hz)
 * to 1450 Hz (above 24-fret E6 1318.51Hz), with RMS noise gate and parabolic interpolation.
 */
export function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number,
  options: YinOptions = {},
): PitchDetectionResult | null {
  const minFreq = options.minFreqHz ?? 58;
  const maxFreq = options.maxFreqHz ?? 1450;
  const rmsThreshold = options.rmsThreshold ?? 0.012;
  const yinThreshold = options.yinThreshold ?? 0.16;

  const rms = computeRms(buffer);
  if (rms < rmsThreshold) return null;

  const halfLen = Math.floor(buffer.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(halfLen - 1, Math.ceil(sampleRate / minFreq));
  if (maxTau <= minTau + 2) return null;

  // Step 1 & 2: Difference function d(tau)
  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  // Step 3: Cumulative Mean Normalized Difference Function d'(tau)
  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // Step 4: Absolute threshold — find first local minimum below yinThreshold
  let bestTau = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < yinThreshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  // Fallback: global minimum if still reasonably periodic (< 0.28)
  if (bestTau === -1) {
    let minVal = 1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.28) return null;
  }

  const confidence = Math.max(0, Math.min(1, 1 - cmndf[bestTau]));
  if (confidence < 0.72) return null;

  // Step 5: Parabolic interpolation for sub-sample frequency precision (<= ±2 cents)
  let refinedTau = bestTau;
  if (bestTau > minTau && bestTau < maxTau) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-9) {
      refinedTau = bestTau + (s2 - s0) / denom;
    }
  }

  const frequencyHz = sampleRate / refinedTau;
  if (!Number.isFinite(frequencyHz) || frequencyHz < minFreq || frequencyHz > maxFreq) {
    return null;
  }

  const info = frequencyToPitchInfo(frequencyHz);
  return {
    frequencyHz: Number(frequencyHz.toFixed(2)),
    ...info,
    confidence: Number(confidence.toFixed(3)),
    rms: Number(rms.toFixed(4)),
  };
}

/**
 * Synthesize realistic harmonic-rich electric guitar test waveform (fundamental + 2nd/3rd/4th harmonics
 * + optional white noise) for unit testing and built-in Simulated Guitar Input mode.
 */
export function synthesizeGuitarTestWaveform(
  frequencyHz: number,
  sampleRate = 44100,
  length = 2048,
  noiseAmplitude = 0.01,
): Float32Array {
  const out = new Float32Array(length);
  let seed = Math.round(frequencyHz * 100) + 918273;
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const w = 2 * Math.PI * frequencyHz * t;
    // Realistic magnetic-pickup electric guitar harmonic profile
    const sig =
      0.52 * Math.sin(w) +
      0.27 * Math.sin(2 * w + 0.3) +
      0.14 * Math.sin(3 * w + 0.7) +
      0.06 * Math.sin(4 * w + 1.1) +
      noiseAmplitude * rand();
    out[i] = sig;
  }
  return out;
}
