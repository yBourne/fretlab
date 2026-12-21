import { describe, expect, it } from 'vitest';
import {
  MAX_STRING_MIDI,
  MIN_STRING_MIDI,
  PRESET_TUNINGS,
  SCALES,
  SCALE_FAMILIES,
  adjustStringTuning,
  buildScaleContext,
  computeScaleFretNodes,
  createCustomTuning,
  generateFretboardMatrix,
  getDiatonicBrightnessSpectrum,
  getScaleById,
  getTuningById,
} from '../../src/theory';

describe('Tunings & Scale Library', () => {
  it('provides all 9 required preset tunings with valid 6-string MIDI layouts', () => {
    expect(PRESET_TUNINGS.length).toBe(9);
    const ids = PRESET_TUNINGS.map((t) => t.id);
    expect(ids).toEqual([
      'standard-e',
      'eb-standard',
      'd-standard',
      'drop-d',
      'drop-c-sharp',
      'drop-c',
      'dadgad',
      'open-g',
      'open-d',
    ]);
    for (const t of PRESET_TUNINGS) {
      expect(t.stringCount).toBe(6);
      expect(t.openStringMidi.length).toBe(6);
      for (const m of t.openStringMidi) {
        expect(m).toBeGreaterThanOrEqual(MIN_STRING_MIDI);
        expect(m).toBeLessThanOrEqual(MAX_STRING_MIDI);
      }
    }
  });

  it('supports per-string custom tuning with safe clamping and preset recognition', () => {
    const std = getTuningById('standard-e');
    const dropDFromAdjust = adjustStringTuning(std, 0, -2);
    expect(dropDFromAdjust.id).toBe('drop-d');

    const custom = createCustomTuning([10, 45, 50, 55, 59, 99]);
    expect(custom.isCustom).toBe(true);
    expect(custom.openStringMidi[0]).toBe(MIN_STRING_MIDI);
    expect(custom.openStringMidi[5]).toBe(MAX_STRING_MIDI);
  });

  it('generates exact 22 and 24 fret matrices for any tuning', () => {
    const dadgad = getTuningById('dadgad');
    const mat22 = generateFretboardMatrix(dadgad, 22);
    const mat24 = generateFretboardMatrix(dadgad, 24);
    expect(mat22.length).toBe(6);
    expect(mat22[0].length).toBe(23); // frets 0..22
    expect(mat24[0].length).toBe(25); // frets 0..24
    expect(mat24[0][0].note.midi).toBe(38); // D2
    expect(mat24[5][12].note.midi).toBe(74); // D5
  });

  it('covers all 5 scale families and orders the 7 church modes from brightest to darkest', () => {
    expect(SCALE_FAMILIES.length).toBe(5);
    for (const family of SCALE_FAMILIES) {
      const members = SCALES.filter((s) => s.familyId === family.id);
      expect(members.length).toBeGreaterThanOrEqual(4);
    }

    const spectrum = getDiatonicBrightnessSpectrum();
    expect(spectrum.map((s) => s.id)).toEqual([
      'lydian',
      'ionian',
      'mixolydian',
      'dorian',
      'aeolian',
      'phrygian',
      'locrian',
    ]);
  });

  it('assigns semantic interval roles and preserves inner skeleton role when characteristic overlaps', () => {
    // Lydian #4 is non-skeleton characteristic -> role 'characteristic', isCharacteristic true
    const lydian = buildScaleContext(0, getScaleById('lydian'));
    const sharp4 = lydian.notes.find((n) => n.semitones === 6)!;
    expect(sharp4.role).toBe('characteristic');
    expect(sharp4.isCharacteristic).toBe(true);

    // Mixolydian b7 is a seventh AND characteristic -> keeps role 'seventh' + isCharacteristic true (outer amber ring)
    const mixo = buildScaleContext(7, getScaleById('mixolydian'));
    const flat7 = mixo.notes.find((n) => n.semitones === 10)!;
    expect(flat7.role).toBe('seventh');
    expect(flat7.isCharacteristic).toBe(true);

    // Compute full fretboard nodes in Open G
    const openG = getTuningById('open-g');
    const nodes = computeScaleFretNodes(openG, 24, 7, getScaleById('dorian'));
    expect(nodes.length).toBeGreaterThan(70);
    expect(nodes.some((n) => n.role === 'root')).toBe(true);
    expect(nodes.some((n) => n.isCharacteristic)).toBe(true);
  });
});
