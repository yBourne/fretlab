import { describe, expect, it } from 'vitest';
import {
  buildScaleContext,
  getScaleById,
  makeNoteSpelling,
  midiToFrequency,
  midiToOctave,
  normalizePitchClass,
  spellIntervals,
} from '../../src/theory';

describe('Notes, MIDI & Smart Enharmonic Spelling', () => {
  it('computes accurate MIDI frequency and octave', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 5);
    expect(midiToFrequency(40)).toBeCloseTo(82.4069, 3); // Low E2
    expect(midiToFrequency(64)).toBeCloseTo(329.6276, 3); // High E4
    expect(midiToOctave(60)).toBe(4); // C4
    expect(midiToOctave(40)).toBe(2); // E2
    expect(normalizePitchClass(-1)).toBe(11);
    expect(normalizePitchClass(14)).toBe(2);
  });

  it('enforces all 7 unique letters C-D-E-F-G-A-B across all 12 keys for Major (Ionian)', () => {
    const ionian = getScaleById('ionian');
    for (let root = 0; root < 12; root++) {
      const ctx = buildScaleContext(root as Parameters<typeof buildScaleContext>[0], ionian);
      const letters = new Set(ctx.notes.map((n) => n.spelling.letter));
      expect(letters.size).toBe(7);
      expect(ctx.notes.length).toBe(7);
    }
  });

  it('correctly spells sharp and flat signature major scales including E# and Cb when overridden', () => {
    const ionian = getScaleById('ionian');

    // Eb Major -> Eb F G Ab Bb C D
    const ebMajor = buildScaleContext(3, ionian);
    expect(ebMajor.notes.map((n) => n.spelling.display)).toEqual([
      'Eb',
      'F',
      'G',
      'Ab',
      'Bb',
      'C',
      'D',
    ]);

    // F# Major (explicit root F#) -> F# G# A# B C# D# E#
    const fSharpMajor = buildScaleContext(6, ionian, makeNoteSpelling('F', '#'));
    expect(fSharpMajor.notes.map((n) => n.spelling.display)).toEqual([
      'F#',
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E#',
    ]);

    // Gb Major (explicit root Gb) -> Gb Ab Bb Cb Db Eb F
    const gFlatMajor = buildScaleContext(6, ionian, makeNoteSpelling('G', 'b'));
    expect(gFlatMajor.notes.map((n) => n.spelling.display)).toEqual([
      'Gb',
      'Ab',
      'Bb',
      'Cb',
      'Db',
      'Eb',
      'F',
    ]);
  });

  it('correctly spells harmonic minor mixed accidentals and double sharps', () => {
    const harmonicMinor = getScaleById('harmonic-minor');

    // D Harmonic Minor -> D E F G A Bb C#
    const dHarm = buildScaleContext(2, harmonicMinor);
    expect(dHarm.notes.map((n) => n.spelling.display)).toEqual([
      'D',
      'E',
      'F',
      'G',
      'A',
      'Bb',
      'C#',
    ]);

    // G# Harmonic Minor -> G# A# B C# D# E Fx
    const gSharpHarm = buildScaleContext(8, harmonicMinor, makeNoteSpelling('G', '#'));
    expect(gSharpHarm.notes.map((n) => n.spelling.display)).toEqual([
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E',
      'Fx',
    ]);
  });

  it('spells Blues (b5 vs 5), Bebop (b7 vs 7), and Dim7 (bb7) accurately', () => {
    const aBlues = buildScaleContext(9, getScaleById('minor-blues'));
    expect(aBlues.notes.map((n) => n.spelling.display)).toEqual(['A', 'C', 'D', 'Eb', 'E', 'G']);

    const cBebop = buildScaleContext(0, getScaleById('dominant-bebop'));
    expect(cBebop.notes.map((n) => n.spelling.display)).toEqual([
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'Bb',
      'B',
    ]);

    const cDim7 = spellIntervals(0, [0, 3, 6, 9], ['1', 'b3', 'b5', 'bb7']);
    expect(cDim7.spellings.map((s) => s.display)).toEqual(['C', 'Eb', 'Gb', 'Bbb']);
  });
});
