import { describe, expect, it } from 'vitest';
import {
  PRESET_TUNINGS,
  combineAdjacentPositions,
  compute3NpsPositions,
  computeArpeggioNodes,
  computeCagedPositions,
  computeChordScaleOverlay,
  createCustomTuning,
  findChordsFromFrets,
  findChordsFromMidiNotes,
  generateChordVoicings,
  getChordQualityById,
  getScaleById,
  getTuningById,
  normalizePitchClass,
} from '../../src/theory';

describe('Dynamic Positions (CAGED / 3NPS), Voicings & Chord Finder', () => {
  it('computes 5 overlapping CAGED positions and dual-position chains across all 9 tunings', () => {
    const dorian = getScaleById('dorian');
    for (const tuning of PRESET_TUNINGS) {
      const boxes = computeCagedPositions(tuning, 24, 9, dorian); // A Dorian
      expect(boxes.length).toBe(5);
      for (const box of boxes) {
        expect(box.nodes.length).toBeGreaterThan(10);
        expect(box.endFret - box.startFret).toBeLessThanOrEqual(5);
        expect(box.nodes.some((n) => n.role === 'root')).toBe(true);
      }
      const chained = combineAdjacentPositions(boxes, 0);
      expect(chained).not.toBeNull();
      expect(chained!.nodes.length).toBeGreaterThan(boxes[0].nodes.length);
    }
  });

  it('computes 7 3NPS positions for 7-note scales and gracefully adapts for pentatonic/bebop', () => {
    const std = getTuningById('standard-e');
    const dropC = getTuningById('drop-c');

    const boxes7 = compute3NpsPositions(std, 24, 4, getScaleById('phrygian-dominant'));
    expect(boxes7.length).toBe(7);
    for (const box of boxes7) {
      // Every string inside the neck should have up to 3 notes
      const perString = new Map<number, number>();
      for (const n of box.nodes) {
        perString.set(n.stringIndex, (perString.get(n.stringIndex) ?? 0) + 1);
      }
      for (const count of perString.values()) {
        expect(count).toBeLessThanOrEqual(3);
      }
    }

    const boxesPent = compute3NpsPositions(dropC, 22, 0, getScaleById('minor-pentatonic'));
    expect(boxesPent.length).toBe(5);
    expect(boxesPent.every((b) => b.nodes.length >= 10)).toBe(true);
  });

  it('generates Standard/CAGED, Power, Shell, Drop-2, and Drop-3 voicings across custom tunings', () => {
    const std = getTuningById('standard-e');
    const dropD = getTuningById('drop-d');
    const custom = createCustomTuning([39, 44, 49, 54, 58, 61]);

    // Standard & CAGED Gmaj7
    const maj7 = getChordQualityById('maj7');
    const stdVoicings = generateChordVoicings(std, 7, maj7, { category: 'all', limit: 15 });
    expect(stdVoicings.length).toBeGreaterThanOrEqual(4);

    // Shell voicings for Am7 (Root + b3 + b7, strictly 3 notes, no 5th)
    const m7 = getChordQualityById('m7');
    const shells = generateChordVoicings(std, 9, m7, { category: 'shell', limit: 8 });
    expect(shells.length).toBeGreaterThan(0);
    for (const v of shells) {
      const played = v.frets.filter((f) => f !== null);
      expect(played.length).toBe(3);
      const pcs = v.frets
        .map((f, s) => (f === null ? null : normalizePitchClass(std.openStringMidi[s] + f)))
        .filter((x): x is NonNullable<typeof x> => x !== null);
      expect(pcs).toContain(9); // A
      expect(pcs).toContain(0); // C (b3)
      expect(pcs).toContain(7); // G (b7)
      expect(pcs).not.toContain(4); // E (5th omitted)
    }

    // Drop-2 voicings for Cmaj7
    const drop2 = generateChordVoicings(std, 0, maj7, { category: 'drop2', limit: 8 });
    expect(drop2.length).toBeGreaterThan(0);
    for (const v of drop2) {
      const playedStrings = v.frets
        .map((f, s) => (f !== null ? s : -1))
        .filter((s) => s >= 0);
      expect(playedStrings.length).toBe(4);
      // 4 adjacent strings
      expect(playedStrings[3] - playedStrings[0]).toBe(3);
    }

    // Drop-3 voicings for D7
    const drop3 = generateChordVoicings(std, 2, getChordQualityById('7'), {
      category: 'drop3',
      limit: 6,
    });
    expect(drop3.length).toBeGreaterThan(0);

    // Drop D one-finger D5 power chord (0-0-0 on low strings)
    const d5DropD = generateChordVoicings(dropD, 2, getChordQualityById('5'));
    expect(d5DropD.some((v) => v.frets[0] === 0 && v.frets[1] === 0 && v.frets[2] === 0)).toBe(
      true,
    );

    // Custom tuning still finds playable minor triad voicings
    const customMinor = generateChordVoicings(custom, 1, getChordQualityById('minor'));
    expect(customMinor.length).toBeGreaterThan(0);
  });

  it('computes arpeggios and chord+scale dual-layer overlays accurately', () => {
    const std = getTuningById('standard-e');
    const m7 = getChordQualityById('m7');
    const dorian = getScaleById('dorian');

    const arp = computeArpeggioNodes(std, 22, 9, m7, [5, 8]);
    expect(arp.length).toBeGreaterThan(0);
    expect(arp.every((n) => n.fret >= 5 && n.fret <= 8 && n.isChordTone)).toBe(true);

    const overlay = computeChordScaleOverlay(std, 22, 9, m7, 9, dorian);
    const chordToneNodes = overlay.filter((n) => n.isChordTone);
    const scaleOnlyNodes = overlay.filter((n) => !n.isChordTone);
    expect(chordToneNodes.length).toBeGreaterThan(0);
    expect(scaleOnlyNodes.length).toBeGreaterThan(0);
    // F# (major 6th of A Dorian, pc=6) must appear as characteristic non-chord-tone
    expect(scaleOnlyNodes.some((n) => n.note.spelling.display === 'F#' && n.isCharacteristic)).toBe(
      true,
    );
  });

  it('identifies root-position, no-5th, power, and slash-chord inversions in Chord Finder', () => {
    const std = getTuningById('standard-e');

    // Open C Major: x-3-2-0-1-0
    const cMaj = findChordsFromFrets(std, [
      { stringIndex: 1, fret: 3 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 0 },
      { stringIndex: 4, fret: 1 },
      { stringIndex: 5, fret: 0 },
    ]);
    expect(cMaj[0].symbol).toBe('C');
    expect(cMaj[0].isInversion).toBe(false);

    // First inversion C/E: 0-3-2-0-1-0 (low E2 in bass)
    const cOverE = findChordsFromFrets(std, [
      { stringIndex: 0, fret: 0 },
      { stringIndex: 1, fret: 3 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 0 },
      { stringIndex: 4, fret: 1 },
    ]);
    expect(cOverE.some((m) => m.symbol === 'C/E' && m.isInversion)).toBe(true);

    // Shell Am7 (No 5th): A2 (45), G3 (55), C4 (60)
    const am7Shell = findChordsFromMidiNotes([45, 55, 60]);
    expect(am7Shell.some((m) => m.symbol === 'Am7' && m.omittedIntervals.includes('5'))).toBe(true);

    // Power chord E5: E2 (40), B2 (47)
    const e5 = findChordsFromMidiNotes([40, 47]);
    expect(e5[0].symbol).toBe('E5');

    // Boundary cases: single note or duplicate octaves return empty
    expect(findChordsFromMidiNotes([60])).toEqual([]);
    expect(findChordsFromMidiNotes([40, 52, 64])).toEqual([]);
  });
});
