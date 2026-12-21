import {
  INTERVAL_TABLE,
  buildScaleContext,
  getChordQualityById,
  getScaleById,
  normalizePitchClass,
  spellPitchClass,
  type PitchClass,
  type TuningConfig,
} from '../../theory';

export type DrillType = 'fretboard-note' | 'interval-ear' | 'chord-ear' | 'scale-pitch';

export type StringSubsetFilter = 'all' | 'low-3' | 'high-3';
export type FretRangePreset = '0-5' | '0-12' | '5-17' | 'all';

export interface FretboardNoteQuestion {
  type: 'fretboard-note';
  id: string;
  stringIndex: number;
  fret: number;
  targetMidi: number;
  targetPc: PitchClass;
  targetNoteDisplay: string;
  weakSpotKey: string;
  weakSpotLabelZh: string;
}

export interface IntervalEarQuestion {
  type: 'interval-ear';
  id: string;
  rootMidi: number;
  rootPc: PitchClass;
  rootStringIndex: number;
  rootFret: number;
  semitones: number;
  targetMidi: number;
  targetPc: PitchClass;
  intervalLabel: string;
  intervalNameZh: string;
  options: Array<{ semitones: number; label: string; nameZh: string }>;
  weakSpotKey: string;
  weakSpotLabelZh: string;
}

export interface ChordEarQuestion {
  type: 'chord-ear';
  id: string;
  rootPc: PitchClass;
  rootDisplay: string;
  qualityId: string;
  qualityNameZh: string;
  chordSymbol: string;
  formulaText: string;
  midiNotes: number[];
  options: Array<{ qualityId: string; symbol: string; nameZh: string }>;
  weakSpotKey: string;
  weakSpotLabelZh: string;
}

export interface ScalePitchQuestion {
  type: 'scale-pitch';
  id: string;
  rootPc: PitchClass;
  rootDisplay: string;
  scaleId: string;
  scaleNameZh: string;
  scaleNameEn: string;
  targets: Array<{
    pc: PitchClass;
    noteDisplay: string;
    intervalLabel: string;
    isCharacteristic: boolean;
  }>;
  weakSpotKey: string;
  weakSpotLabelZh: string;
}

export type DrillQuestion =
  | FretboardNoteQuestion
  | IntervalEarQuestion
  | ChordEarQuestion
  | ScalePitchQuestion;

const DRILL_CHORD_POOL = [
  'major',
  'minor',
  '5',
  'sus4',
  'dim',
  'aug',
  'maj7',
  'm7',
  '7',
  'm7b5',
] as const;

const DRILL_SCALE_POOL = [
  'dorian',
  'lydian',
  'mixolydian',
  'phrygian',
  'minor-blues',
  'harmonic-minor',
] as const;

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function fretRangePresetToBounds(preset: FretRangePreset, fretCount: 22 | 24): [number, number] {
  if (preset === '0-5') return [0, 5];
  if (preset === '0-12') return [0, 12];
  if (preset === '5-17') return [5, 17];
  return [0, fretCount];
}

export function generateFretboardNoteQuestion(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  stringFilter: StringSubsetFilter = 'all',
  fretPreset: FretRangePreset = '0-12',
  rng: () => number = Math.random,
): FretboardNoteQuestion {
  const strings =
    stringFilter === 'low-3'
      ? [0, 1, 2]
      : stringFilter === 'high-3'
        ? [3, 4, 5]
        : [0, 1, 2, 3, 4, 5];
  const [minF, maxF] = fretRangePresetToBounds(fretPreset, fretCount);
  const stringIndex = pickRandom(strings, rng);
  const fret = minF + Math.floor(rng() * (maxF - minF + 1));
  const targetMidi = tuning.openStringMidi[stringIndex] + fret;
  const targetPc = normalizePitchClass(targetMidi);
  const targetNoteDisplay = spellPitchClass(targetPc, 'sharp').display;
  const zoneLabel = fret <= 5 ? '低把位 0-5品' : fret <= 12 ? '中把位 6-12品' : '高把位 13品+';

  return {
    type: 'fretboard-note',
    id: `fn-${stringIndex}-${fret}-${Math.floor(rng() * 1e6)}`,
    stringIndex,
    fret,
    targetMidi,
    targetPc,
    targetNoteDisplay,
    weakSpotKey: `zone:${zoneLabel}`,
    weakSpotLabelZh: `指板认音 · ${zoneLabel}`,
  };
}

export function generateIntervalEarQuestion(
  tuning: TuningConfig,
  rng: () => number = Math.random,
): IntervalEarQuestion {
  const candidateSemis = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const semitones = pickRandom(candidateSemis, rng);
  const rootStringIndex = pickRandom([0, 1, 2, 3], rng);
  const rootFret = 2 + Math.floor(rng() * 8);
  const rootMidi = tuning.openStringMidi[rootStringIndex] + rootFret;
  const rootPc = normalizePitchClass(rootMidi);
  const targetMidi = rootMidi + semitones;
  const targetPc = normalizePitchClass(targetMidi);

  const info = INTERVAL_TABLE[semitones];
  const distractors = shuffle(
    candidateSemis.filter((s) => s !== semitones),
    rng,
  ).slice(0, 3);
  const options = shuffle([semitones, ...distractors], rng).map((s) => ({
    semitones: s,
    label: INTERVAL_TABLE[s].label,
    nameZh: INTERVAL_TABLE[s].nameZh,
  }));

  return {
    type: 'interval-ear',
    id: `iv-${rootMidi}-${semitones}-${Math.floor(rng() * 1e6)}`,
    rootMidi,
    rootPc,
    rootStringIndex,
    rootFret,
    semitones,
    targetMidi,
    targetPc,
    intervalLabel: info.label,
    intervalNameZh: info.nameZh,
    options,
    weakSpotKey: `interval:${info.label}`,
    weakSpotLabelZh: `音程辨识 · ${info.nameZh} (${info.label})`,
  };
}

export function generateChordEarQuestion(
  rng: () => number = Math.random,
): ChordEarQuestion {
  const rootPc = Math.floor(rng() * 12) as PitchClass;
  const qualityId = pickRandom(DRILL_CHORD_POOL, rng);
  const quality = getChordQualityById(qualityId);
  const rootDisplay = spellPitchClass(rootPc, 'sharp').display;
  const baseMidi = 48 + rootPc; // C3..B3 comfortable guitar range
  const midiNotes = quality.intervals.map((semi) => baseMidi + semi);

  const distractors = shuffle(
    DRILL_CHORD_POOL.filter((id) => id !== qualityId),
    rng,
  ).slice(0, 3);
  const options = shuffle([qualityId, ...distractors], rng).map((id) => {
    const q = getChordQualityById(id);
    return { qualityId: q.id, symbol: q.symbol || 'Maj', nameZh: q.nameZh };
  });

  return {
    type: 'chord-ear',
    id: `ch-${rootPc}-${qualityId}-${Math.floor(rng() * 1e6)}`,
    rootPc,
    rootDisplay,
    qualityId,
    qualityNameZh: quality.nameZh,
    chordSymbol: `${rootDisplay}${quality.symbol}`,
    formulaText: quality.formulaText,
    midiNotes,
    options,
    weakSpotKey: `chord:${quality.id}`,
    weakSpotLabelZh: `和弦听辨 · ${quality.nameZh}`,
  };
}

export function generateScalePitchQuestion(
  rng: () => number = Math.random,
): ScalePitchQuestion {
  const rootPc = pickRandom([0, 2, 4, 5, 7, 9] as const, rng) as PitchClass;
  const scaleId = pickRandom(DRILL_SCALE_POOL, rng);
  const scale = getScaleById(scaleId);
  const ctx = buildScaleContext(rootPc, scale);

  // Pick 3 key targets: Root + 3rd + Characteristic Note (deduplicated)
  const chosen = new Map<
    PitchClass,
    { pc: PitchClass; noteDisplay: string; intervalLabel: string; isCharacteristic: boolean }
  >();

  const rootNote = ctx.notes[0];
  chosen.set(rootNote.pitchClass, {
    pc: rootNote.pitchClass,
    noteDisplay: rootNote.spelling.display,
    intervalLabel: rootNote.intervalLabel,
    isCharacteristic: false,
  });

  const thirdNote = ctx.notes.find((n) => n.role === 'third');
  if (thirdNote) {
    chosen.set(thirdNote.pitchClass, {
      pc: thirdNote.pitchClass,
      noteDisplay: thirdNote.spelling.display,
      intervalLabel: thirdNote.intervalLabel,
      isCharacteristic: thirdNote.isCharacteristic,
    });
  }

  for (const cn of ctx.notes.filter((n) => n.isCharacteristic)) {
    if (chosen.size >= 3) break;
    chosen.set(cn.pitchClass, {
      pc: cn.pitchClass,
      noteDisplay: cn.spelling.display,
      intervalLabel: cn.intervalLabel,
      isCharacteristic: true,
    });
  }

  // Ensure at least 3 targets
  for (const n of ctx.notes) {
    if (chosen.size >= 3) break;
    if (!chosen.has(n.pitchClass)) {
      chosen.set(n.pitchClass, {
        pc: n.pitchClass,
        noteDisplay: n.spelling.display,
        intervalLabel: n.intervalLabel,
        isCharacteristic: n.isCharacteristic,
      });
    }
  }

  return {
    type: 'scale-pitch',
    id: `sp-${rootPc}-${scaleId}-${Math.floor(rng() * 1e6)}`,
    rootPc,
    rootDisplay: ctx.rootSpelling.display,
    scaleId,
    scaleNameZh: scale.nameZh,
    scaleNameEn: scale.nameEn,
    targets: Array.from(chosen.values()),
    weakSpotKey: `scale:${scale.id}`,
    weakSpotLabelZh: `调式实弹 · ${scale.nameZh}`,
  };
}

/**
 * Check whether a detected guitar MIDI note matches a target pitch (either exact MIDI or pitch-class).
 */
export function doesDetectedPitchMatch(
  detectedMidi: number,
  targetPc: PitchClass,
  exactMidi?: number,
): boolean {
  if (exactMidi !== undefined) {
    return detectedMidi === exactMidi || normalizePitchClass(detectedMidi) === targetPc;
  }
  return normalizePitchClass(detectedMidi) === targetPc;
}
