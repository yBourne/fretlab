import { describe, expect, it } from 'vitest';
import { PitchSmoother } from '../../src/core/pitch/pitchSmoother';
import {
  detectPitchYIN,
  synthesizeGuitarTestWaveform,
} from '../../src/core/pitch/yinDetector';
import { midiToFrequency } from '../../src/theory';

describe('Improved YIN Pitch Detector & Anti-Octave-Jump Smoother', () => {
  const SR = 44100;

  it('detects harmonic-rich electric guitar pitches across full C2 (65Hz) to E6 (1318Hz) within ±3 cents', () => {
    const testMidis = [
      36, // Drop C: C2 (~65.41 Hz)
      40, // Low E2 (~82.41 Hz)
      45, // A2 (110.00 Hz)
      50, // D3 (~146.83 Hz)
      55, // G3 (~196.00 Hz)
      59, // B3 (~246.94 Hz)
      64, // High E4 (~329.63 Hz)
      69, // A4 (440.00 Hz)
      76, // E5 (~659.25 Hz)
      88, // 24-fret High E6 (~1318.51 Hz)
    ];

    for (const midi of testMidis) {
      const targetFreq = midiToFrequency(midi);
      const buf = synthesizeGuitarTestWaveform(targetFreq, SR, 2048, 0.015);
      const res = detectPitchYIN(buf, SR);
      expect(res).not.toBeNull();
      expect(res!.nearestMidi).toBe(midi);
      expect(Math.abs(res!.cents)).toBeLessThanOrEqual(3.0);
      expect(res!.confidence).toBeGreaterThan(0.85);
    }
  });

  it('blocks silence and low-amplitude background noise via RMS gate', () => {
    const silence = new Float32Array(2048);
    expect(detectPitchYIN(silence, SR)).toBeNull();

    const quietNoise = new Float32Array(2048);
    for (let i = 0; i < quietNoise.length; i++) {
      quietNoise[i] = ((i % 7) - 3) * 0.0015;
    }
    expect(detectPitchYIN(quietNoise, SR)).toBeNull();
  });

  it('filters single-frame 2x harmonic octave spikes via PitchSmoother', () => {
    const smoother = new PitchSmoother(5);
    const a2Buf = synthesizeGuitarTestWaveform(110, SR, 2048, 0.01);
    const a3SpikeBuf = synthesizeGuitarTestWaveform(220, SR, 2048, 0.01);

    const r1 = smoother.push(detectPitchYIN(a2Buf, SR));
    const r2 = smoother.push(detectPitchYIN(a2Buf, SR));
    expect(r1?.nearestMidi).toBe(45);
    expect(r2?.nearestMidi).toBe(45);

    // Inject transient 1-frame octave jump (220Hz = A3): smoother must hold A2 (MIDI 45)
    const spikeRes = smoother.push(detectPitchYIN(a3SpikeBuf, SR));
    expect(spikeRes?.nearestMidi).toBe(45);

    // Returning to A2 continues cleanly
    const r4 = smoother.push(detectPitchYIN(a2Buf, SR));
    expect(r4?.nearestMidi).toBe(45);
    expect(r4!.stableFrames).toBeGreaterThanOrEqual(3);
  });
});
