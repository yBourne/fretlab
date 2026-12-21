import { getChordQualityById } from './chords';
import { LETTERS, makeNoteSpelling, normalizePitchClass, spellIntervals } from './notes';
import type { NoteSpelling, PitchClass } from './types';

export type KeyMode = 'major' | 'natural-minor' | 'harmonic-minor';

export type HarmonyFunctionType =
  | 'tonic'
  | 'subdominant'
  | 'dominant'
  | 'borrowed'
  | 'secondary-dominant'
  | 'tritone-sub';

export interface DiatonicChord {
  degree: number; // 1..7
  root: PitchClass;
  rootSpelling: NoteSpelling;
  triadQualityId: string;
  seventhQualityId: string;
  triadSymbol: string;
  seventhSymbol: string;
  romanTriad: string;
  romanSeventh: string;
  functionType: 'tonic' | 'subdominant' | 'dominant';
  functionLabelZh: string;
  recommendedScaleId: string;
  recommendedScaleRoot: PitchClass;
}

export interface ProgressionBar {
  id: string;
  chordSymbol: string;
  root: PitchClass;
  qualityId: string;
  romanNumeral: string;
  functionType: HarmonyFunctionType;
  beats: number;
  recommendedScaleId: string;
  recommendedScaleRoot: PitchClass;
}

export interface CircleOfFifthsEntry {
  index: number; // 0..11 clockwise starting at C
  majorRoot: PitchClass;
  majorLabel: string;
  majorSpelling: NoteSpelling;
  relativeMinorRoot: PitchClass;
  relativeMinorLabel: string;
  accidentalsCount: number; // positive = sharps, negative = flats
  accidentalDisplay: string;
  signatureNotes: string[];
}

export const CIRCLE_OF_FIFTHS: readonly CircleOfFifthsEntry[] = [
  {
    index: 0,
    majorRoot: 0,
    majorLabel: 'C',
    majorSpelling: makeNoteSpelling('C', ''),
    relativeMinorRoot: 9,
    relativeMinorLabel: 'Am',
    accidentalsCount: 0,
    accidentalDisplay: '无升降号',
    signatureNotes: [],
  },
  {
    index: 1,
    majorRoot: 7,
    majorLabel: 'G',
    majorSpelling: makeNoteSpelling('G', ''),
    relativeMinorRoot: 4,
    relativeMinorLabel: 'Em',
    accidentalsCount: 1,
    accidentalDisplay: '1♯',
    signatureNotes: ['F#'],
  },
  {
    index: 2,
    majorRoot: 2,
    majorLabel: 'D',
    majorSpelling: makeNoteSpelling('D', ''),
    relativeMinorRoot: 11,
    relativeMinorLabel: 'Bm',
    accidentalsCount: 2,
    accidentalDisplay: '2♯',
    signatureNotes: ['F#', 'C#'],
  },
  {
    index: 3,
    majorRoot: 9,
    majorLabel: 'A',
    majorSpelling: makeNoteSpelling('A', ''),
    relativeMinorRoot: 6,
    relativeMinorLabel: 'F#m',
    accidentalsCount: 3,
    accidentalDisplay: '3♯',
    signatureNotes: ['F#', 'C#', 'G#'],
  },
  {
    index: 4,
    majorRoot: 4,
    majorLabel: 'E',
    majorSpelling: makeNoteSpelling('E', ''),
    relativeMinorRoot: 1,
    relativeMinorLabel: 'C#m',
    accidentalsCount: 4,
    accidentalDisplay: '4♯',
    signatureNotes: ['F#', 'C#', 'G#', 'D#'],
  },
  {
    index: 5,
    majorRoot: 11,
    majorLabel: 'B',
    majorSpelling: makeNoteSpelling('B', ''),
    relativeMinorRoot: 8,
    relativeMinorLabel: 'G#m',
    accidentalsCount: 5,
    accidentalDisplay: '5♯',
    signatureNotes: ['F#', 'C#', 'G#', 'D#', 'A#'],
  },
  {
    index: 6,
    majorRoot: 6,
    majorLabel: 'F#/Gb',
    majorSpelling: makeNoteSpelling('F', '#'),
    relativeMinorRoot: 3,
    relativeMinorLabel: 'D#m/Ebm',
    accidentalsCount: 6,
    accidentalDisplay: '6♯ / 6♭',
    signatureNotes: ['F#', 'C#', 'G#', 'D#', 'A#', 'E#'],
  },
  {
    index: 7,
    majorRoot: 1,
    majorLabel: 'Db',
    majorSpelling: makeNoteSpelling('D', 'b'),
    relativeMinorRoot: 10,
    relativeMinorLabel: 'Bbm',
    accidentalsCount: -5,
    accidentalDisplay: '5♭',
    signatureNotes: ['Bb', 'Eb', 'Ab', 'Db', 'Gb'],
  },
  {
    index: 8,
    majorRoot: 8,
    majorLabel: 'Ab',
    majorSpelling: makeNoteSpelling('A', 'b'),
    relativeMinorRoot: 5,
    relativeMinorLabel: 'Fm',
    accidentalsCount: -4,
    accidentalDisplay: '4♭',
    signatureNotes: ['Bb', 'Eb', 'Ab', 'Db'],
  },
  {
    index: 9,
    majorRoot: 3,
    majorLabel: 'Eb',
    majorSpelling: makeNoteSpelling('E', 'b'),
    relativeMinorRoot: 0,
    relativeMinorLabel: 'Cm',
    accidentalsCount: -3,
    accidentalDisplay: '3♭',
    signatureNotes: ['Bb', 'Eb', 'Ab'],
  },
  {
    index: 10,
    majorRoot: 10,
    majorLabel: 'Bb',
    majorSpelling: makeNoteSpelling('B', 'b'),
    relativeMinorRoot: 7,
    relativeMinorLabel: 'Gm',
    accidentalsCount: -2,
    accidentalDisplay: '2♭',
    signatureNotes: ['Bb', 'Eb'],
  },
  {
    index: 11,
    majorRoot: 5,
    majorLabel: 'F',
    majorSpelling: makeNoteSpelling('F', ''),
    relativeMinorRoot: 2,
    relativeMinorLabel: 'Dm',
    accidentalsCount: -1,
    accidentalDisplay: '1♭',
    signatureNotes: ['Bb'],
  },
];

export interface CircleRelationships {
  center: CircleOfFifthsEntry;
  subdominant: CircleOfFifthsEntry; // counter-clockwise (IV)
  dominant: CircleOfFifthsEntry; // clockwise (V)
  neighborIndices: number[]; // [center-1, center, center+1] covering I, IV, V, ii, iii, vi
}

export function getCircleEntryByMajorRoot(majorRoot: PitchClass): CircleOfFifthsEntry {
  return CIRCLE_OF_FIFTHS.find((c) => c.majorRoot === majorRoot) ?? CIRCLE_OF_FIFTHS[0];
}

export function getCircleEntryByMinorRoot(minorRoot: PitchClass): CircleOfFifthsEntry {
  return CIRCLE_OF_FIFTHS.find((c) => c.relativeMinorRoot === minorRoot) ?? CIRCLE_OF_FIFTHS[0];
}

export function getCircleRelationships(majorRoot: PitchClass): CircleRelationships {
  const center = getCircleEntryByMajorRoot(majorRoot);
  const subIdx = (center.index + 11) % 12;
  const domIdx = (center.index + 1) % 12;
  return {
    center,
    subdominant: CIRCLE_OF_FIFTHS[subIdx],
    dominant: CIRCLE_OF_FIFTHS[domIdx],
    neighborIndices: [subIdx, center.index, domIdx],
  };
}

interface DiatonicSpec {
  intervals: number[];
  degrees: string[];
  triadIds: string[];
  seventhIds: string[];
  romanTriads: string[];
  romanSevenths: string[];
  functions: Array<'tonic' | 'subdominant' | 'dominant'>;
  modes: string[];
}

const MODE_SPECS: Record<KeyMode, DiatonicSpec> = {
  major: {
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    triadIds: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'],
    seventhIds: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
    romanTriads: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    romanSevenths: ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'],
    functions: ['tonic', 'subdominant', 'tonic', 'subdominant', 'dominant', 'tonic', 'dominant'],
    modes: ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'],
  },
  'natural-minor': {
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    triadIds: ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'],
    seventhIds: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'],
    romanTriads: ['i', 'ii°', 'bIII', 'iv', 'v', 'bVI', 'bVII'],
    romanSevenths: ['i7', 'iiø7', 'bIIImaj7', 'iv7', 'v7', 'bVImaj7', 'bVII7'],
    functions: ['tonic', 'subdominant', 'tonic', 'subdominant', 'dominant', 'subdominant', 'dominant'],
    modes: ['aeolian', 'locrian', 'ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian'],
  },
  'harmonic-minor': {
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    triadIds: ['minor', 'dim', 'aug', 'minor', 'major', 'major', 'dim'],
    seventhIds: ['mmaj7', 'm7b5', 'maj7', 'm7', '7', 'maj7', 'dim7'],
    romanTriads: ['i', 'ii°', 'bIII+', 'iv', 'V', 'bVI', 'vii°'],
    romanSevenths: ['i(maj7)', 'iiø7', 'bIII+maj7', 'iv7', 'V7', 'bVImaj7', 'vii°7'],
    functions: ['tonic', 'subdominant', 'tonic', 'subdominant', 'dominant', 'subdominant', 'dominant'],
    modes: ['harmonic-minor', 'locrian', 'ionian', 'dorian', 'phrygian-dominant', 'lydian', 'diminished-wh'],
  },
};

export const FUNCTION_LABELS_ZH: Record<HarmonyFunctionType, string> = {
  tonic: '主功能 Tonic',
  subdominant: '下属功能 Subdominant',
  dominant: '属功能 Dominant',
  borrowed: '借用和弦 Borrowed',
  'secondary-dominant': '次属和弦 Sec. Dom',
  'tritone-sub': '三全音替代 Tritone Sub',
};

/**
 * Derive all 7 diatonic triads & seventh chords for any key root and mode
 * (Major, Natural Minor, or Harmonic Minor) with smart enharmonic spelling.
 */
export function deriveDiatonicChords(keyRoot: PitchClass, keyMode: KeyMode): DiatonicChord[] {
  const spec = MODE_SPECS[keyMode];
  const { spellings } = spellIntervals(keyRoot, spec.intervals, spec.degrees);

  return spec.intervals.map((semi, i) => {
    const root = normalizePitchClass(keyRoot + semi);
    const rootSpelling = spellings[i];
    const triadQ = getChordQualityById(spec.triadIds[i]);
    const seventhQ = getChordQualityById(spec.seventhIds[i]);
    const fnType = spec.functions[i];

    return {
      degree: i + 1,
      root,
      rootSpelling,
      triadQualityId: triadQ.id,
      seventhQualityId: seventhQ.id,
      triadSymbol: `${rootSpelling.display}${triadQ.symbol}`,
      seventhSymbol: `${rootSpelling.display}${seventhQ.symbol}`,
      romanTriad: spec.romanTriads[i],
      romanSeventh: spec.romanSevenths[i],
      functionType: fnType,
      functionLabelZh: FUNCTION_LABELS_ZH[fnType],
      recommendedScaleId: spec.modes[i],
      recommendedScaleRoot: root,
    };
  });
}

/**
 * Recommend the best Solo scale (id + root) for a chord inside a progression.
 */
export function recommendSoloScale(
  chordRoot: PitchClass,
  qualityId: string,
  keyRoot: PitchClass,
  keyMode: KeyMode,
): { scaleId: string; scaleRoot: PitchClass; tipZh: string } {
  const diatonic = deriveDiatonicChords(keyRoot, keyMode);
  const matched = diatonic.find(
    (d) =>
      d.root === chordRoot &&
      (d.triadQualityId === qualityId || d.seventhQualityId === qualityId),
  );

  if (matched) {
    return {
      scaleId: matched.recommendedScaleId,
      scaleRoot: chordRoot,
      tipZh: `顺阶 ${matched.romanTriad} 级：优先落在和弦 1-3-5-7 内音，搭配 ${matched.recommendedScaleId} 调式色彩`,
    };
  }

  const q = getChordQualityById(qualityId);
  if (qualityId === '7' || qualityId === '9' || qualityId === '13') {
    const semiFromKey = ((chordRoot - keyRoot) % 12 + 12) % 12;
    if (semiFromKey === 1) {
      return {
        scaleId: 'lydian-dominant',
        scaleRoot: chordRoot,
        tipZh: '三全音替代属七（bII7）：推荐利底亚属音阶（Lydian Dominant），#4 与 b7 顺滑解决至主和弦',
      };
    }
    return {
      scaleId: 'mixolydian',
      scaleRoot: chordRoot,
      tipZh: '属七离调推力：可用 Mixolydian 或蓝调音阶强调三全音（3音 + b7音）解决',
    };
  }

  if (qualityId === '7flat9') {
    return {
      scaleId: 'phrygian-dominant',
      scaleRoot: chordRoot,
      tipZh: '小调属七降九：推荐弗里吉亚属音阶（Phrygian Dominant）强化导音解决张力',
    };
  }

  return {
    scaleId: q.recommendedScaleId,
    scaleRoot: chordRoot,
    tipZh: `借用/特色和弦：围绕 ${q.nameZh} 和弦内音展开，辅以推荐音阶经过`,
  };
}

/**
 * Helper to create a ProgressionBar with smart spelling & auto Solo scale recommendation.
 */
export function buildProgressionBar(
  id: string,
  root: PitchClass,
  qualityId: string,
  romanNumeral: string,
  functionType: HarmonyFunctionType,
  beats: number,
  keyRoot: PitchClass,
  keyMode: KeyMode,
): ProgressionBar {
  const q = getChordQualityById(qualityId);
  const { rootSpelling } = spellIntervals(root, q.intervals, q.degreeLabels);
  const solo = recommendSoloScale(root, qualityId, keyRoot, keyMode);

  return {
    id,
    chordSymbol: `${rootSpelling.display}${q.symbol}`,
    root,
    qualityId,
    romanNumeral,
    functionType,
    beats,
    recommendedScaleId: solo.scaleId,
    recommendedScaleRoot: solo.scaleRoot,
  };
}

/** Re-export LETTERS check for convenience */
export { LETTERS };
