import { CHORD_QUALITIES } from './chords';
import { normalizePitchClass, spellIntervals, spellPitchClass } from './notes';
import type {
  AccidentalPreference,
  ChordMatchResult,
  FretCoordinate,
  TuningConfig,
} from './types';

/**
 * Identify candidate chords from 2..6 MIDI notes (sorted by confidence descending).
 * Supports root-position chords, omitted-5th (No5) voicings, and slash-chord inversions.
 */
export function findChordsFromMidiNotes(
  midiNotes: readonly number[],
  preference: AccidentalPreference = 'sharp',
): ChordMatchResult[] {
  if (midiNotes.length < 2) return [];

  const sortedMidi = [...midiNotes].sort((a, b) => a - b);
  const bassPc = normalizePitchClass(sortedMidi[0]);
  const uniquePcs = Array.from(new Set(sortedMidi.map(normalizePitchClass)));

  if (uniquePcs.length < 2) return [];

  const matches: ChordMatchResult[] = [];

  for (const candidateRoot of uniquePcs) {
    const relativeIntervals = uniquePcs
      .map((pc) => ((pc - candidateRoot) % 12 + 12) % 12)
      .sort((a, b) => a - b);
    const relSet = new Set(relativeIntervals);

    for (const quality of CHORD_QUALITIES) {
      const qSet = new Set(quality.intervals);

      // Every played note must belong to the chord quality (no unexplained outside notes)
      let hasForeignNote = false;
      for (const r of relativeIntervals) {
        if (!qSet.has(r)) {
          hasForeignNote = true;
          break;
        }
      }
      if (hasForeignNote) continue;

      // Check which chord tones are omitted
      const omittedIntervals: string[] = [];
      let missingRequired = false;
      for (let i = 0; i < quality.intervals.length; i++) {
        const semi = quality.intervals[i];
        if (!relSet.has(semi)) {
          // Only allow omitting perfect 5th (7) on 4+ note chords or 9th/5th on extended chords
          if (semi === 7 && quality.intervals.length >= 4) {
            omittedIntervals.push('5');
          } else if (quality.requiredSemitones.includes(semi)) {
            missingRequired = true;
            break;
          } else {
            omittedIntervals.push(quality.degreeLabels[i]);
          }
        }
      }
      if (missingRequired) continue;

      // Avoid matching a 2-note interval as a full triad unless it is a Power Chord ('5')
      if (uniquePcs.length === 2 && quality.id !== '5') continue;

      const { rootSpelling, spellings } = spellIntervals(
        candidateRoot,
        quality.intervals,
        quality.degreeLabels,
      );
      const isInversion = bassPc !== candidateRoot;
      const bassSpelling =
        spellings.find((s) => s.pitchClass === bassPc) ?? spellPitchClass(bassPc, preference);

      const baseSymbol = `${rootSpelling.display}${quality.symbol}`;
      const symbol = isInversion ? `${baseSymbol}/${bassSpelling.display}` : baseSymbol;

      let confidence = 100;
      if (isInversion) confidence -= 14;
      confidence -= omittedIntervals.length * 10;
      // Exact size match gets a slight boost over chords with extra omitted tones
      if (uniquePcs.length === quality.intervals.length) confidence += 5;
      // Prefer simpler common qualities on tie (triads/sevenths over obscure extensions)
      if (quality.category === 'triad' || quality.category === 'power') confidence += 3;
      else if (quality.category === 'seventh') confidence += 2;

      matches.push({
        symbol,
        root: rootSpelling,
        bass: bassSpelling,
        qualityId: quality.id,
        qualityNameZh: quality.nameZh,
        qualityNameEn: quality.nameEn,
        isInversion,
        omittedIntervals,
        confidence: Math.max(10, Math.min(100, confidence)),
      });
    }
  }

  // Deduplicate by symbol keeping highest confidence
  const dedup = new Map<string, ChordMatchResult>();
  for (const m of matches) {
    const prev = dedup.get(m.symbol);
    if (!prev || m.confidence > prev.confidence) {
      dedup.set(m.symbol, m);
    }
  }

  return Array.from(dedup.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Convenience wrapper for identifying chords directly from fretboard coordinates.
 */
export function findChordsFromFrets(
  tuning: TuningConfig,
  pins: readonly FretCoordinate[],
  preference: AccidentalPreference = 'sharp',
): ChordMatchResult[] {
  const midiNotes = pins
    .filter((p) => p.stringIndex >= 0 && p.stringIndex < tuning.openStringMidi.length && p.fret >= 0)
    .map((p) => tuning.openStringMidi[p.stringIndex] + p.fret);

  return findChordsFromMidiNotes(midiNotes, preference);
}
