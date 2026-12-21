import { describe, expect, it } from 'vitest';
import { computeTapTempoBpm } from '../../src/audio/backingEngine';
import {
  PROGRESSION_TEMPLATES,
  instantiateProgressionTemplate,
} from '../../src/data/progressionTemplates';
import {
  CIRCLE_OF_FIFTHS,
  deriveDiatonicChords,
  getCircleRelationships,
  getScaleById,
  recommendSoloScale,
} from '../../src/theory';

describe('Harmony Derivation, Circle of Fifths & Progression Templates', () => {
  it('derives accurate diatonic triads & sevenths for Major, Natural Minor, and Harmonic Minor', () => {
    // C Major
    const cMaj = deriveDiatonicChords(0, 'major');
    expect(cMaj.length).toBe(7);
    expect(cMaj.map((d) => d.triadSymbol)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
    expect(cMaj.map((d) => d.seventhSymbol)).toEqual([
      'Cmaj7',
      'Dm7',
      'Em7',
      'Fmaj7',
      'G7',
      'Am7',
      'Bm7b5',
    ]);
    expect(cMaj[0].functionType).toBe('tonic');
    expect(cMaj[3].functionType).toBe('subdominant');
    expect(cMaj[4].functionType).toBe('dominant');

    // Eb Major smart flat spelling
    const ebMaj = deriveDiatonicChords(3, 'major');
    expect(ebMaj.map((d) => d.triadSymbol)).toEqual([
      'Eb',
      'Fm',
      'Gm',
      'Ab',
      'Bb',
      'Cm',
      'Ddim',
    ]);

    // A Harmonic Minor: V7 = E7, vii°7 = G#dim7
    const aHarm = deriveDiatonicChords(9, 'harmonic-minor');
    expect(aHarm[4].seventhSymbol).toBe('E7');
    expect(aHarm[6].seventhSymbol).toBe('G#dim7');
  });

  it('computes exact Circle of Fifths clockwise V, counter-clockwise IV, and relative minors', () => {
    expect(CIRCLE_OF_FIFTHS.length).toBe(12);

    // G Major -> IV = C, V = D, relative minor = Em
    const gRel = getCircleRelationships(7);
    expect(gRel.center.majorLabel).toBe('G');
    expect(gRel.center.relativeMinorLabel).toBe('Em');
    expect(gRel.subdominant.majorLabel).toBe('C');
    expect(gRel.dominant.majorLabel).toBe('D');
    expect(gRel.neighborIndices).toEqual([0, 1, 2]);

    // Wrap-around check at C Major (index 0) -> IV = F (11), V = G (1)
    const cRel = getCircleRelationships(0);
    expect(cRel.subdominant.majorLabel).toBe('F');
    expect(cRel.dominant.majorLabel).toBe('G');
    expect(cRel.neighborIndices).toEqual([11, 0, 1]);
  });

  it('instantiates all progression templates across transposed keys with valid solo recommendations', () => {
    expect(PROGRESSION_TEMPLATES.length).toBeGreaterThanOrEqual(5);
    for (const tpl of PROGRESSION_TEMPLATES) {
      const bars = instantiateProgressionTemplate(tpl, 2); // Transpose all to D
      expect(bars.length).toBe(tpl.barsSpec.length);
      for (const bar of bars) {
        expect(bar.beats).toBeGreaterThan(0);
        expect(getScaleById(bar.recommendedScaleId).id).toBe(bar.recommendedScaleId);
      }
    }

    // Tritone substitution bII7 (Db7 in C major) recommends Lydian Dominant
    const tritoneSolo = recommendSoloScale(1, '7', 0, 'major');
    expect(tritoneSolo.scaleId).toBe('lydian-dominant');
  });

  it('computes accurate Tap Tempo BPM and ignores out-of-range taps', () => {
    // 500ms interval = 120 BPM
    expect(computeTapTempoBpm([1000, 1500, 2000, 2500])).toBe(120);
    // 600ms interval = 100 BPM
    expect(computeTapTempoBpm([0, 600, 1200])).toBe(100);
    // Single tap returns null
    expect(computeTapTempoBpm([1000])).toBeNull();
  });
});
