import { createNote, normalizePitchClass, spellPitchClass } from './notes';
import type { AccidentalPreference, FretNode, NoteSpelling, PitchClass, TuningConfig } from './types';

/** Safe custom tuning MIDI bounds: C1 (24) to G5 (79) */
export const MIN_STRING_MIDI = 24;
export const MAX_STRING_MIDI = 79;

/**
 * 9 standard preset electric guitar tunings (PRD §4.1).
 * Index 0 = 6th string (thickest / lowest), index 5 = 1st string (thinnest / highest).
 */
export const PRESET_TUNINGS: readonly TuningConfig[] = [
  {
    id: 'standard-e',
    name: 'Standard E',
    labelZh: '标准 E 调弦 (E A D G B E)',
    stringCount: 6,
    openStringMidi: [40, 45, 50, 55, 59, 64], // E2 A2 D3 G3 B3 E4
  },
  {
    id: 'eb-standard',
    name: 'Half-Step Down (Eb)',
    labelZh: '降半音 Eb (Eb Ab Db Gb Bb Eb)',
    stringCount: 6,
    openStringMidi: [39, 44, 49, 54, 58, 63], // Eb2 Ab2 Db3 Gb3 Bb3 Eb4
  },
  {
    id: 'd-standard',
    name: 'Whole-Step Down (D)',
    labelZh: '降全音 D (D G C F A D)',
    stringCount: 6,
    openStringMidi: [38, 43, 48, 53, 57, 62], // D2 G2 C3 F3 A3 D4
  },
  {
    id: 'drop-d',
    name: 'Drop D',
    labelZh: 'Drop D (D A D G B E)',
    stringCount: 6,
    openStringMidi: [38, 45, 50, 55, 59, 64], // D2 A2 D3 G3 B3 E4
  },
  {
    id: 'drop-c-sharp',
    name: 'Drop C#',
    labelZh: 'Drop C# (C# G# C# F# A# D#)',
    stringCount: 6,
    openStringMidi: [37, 44, 49, 54, 58, 63], // C#2 G#2 C#3 F#3 A#3 D#4
  },
  {
    id: 'drop-c',
    name: 'Drop C',
    labelZh: 'Drop C (C G C F A D)',
    stringCount: 6,
    openStringMidi: [36, 43, 48, 53, 57, 62], // C2 G2 C3 F3 A3 D4
  },
  {
    id: 'dadgad',
    name: 'DADGAD',
    labelZh: 'DADGAD 凯尔特开放调弦',
    stringCount: 6,
    openStringMidi: [38, 45, 50, 55, 57, 62], // D2 A2 D3 G3 A3 D4
  },
  {
    id: 'open-g',
    name: 'Open G',
    labelZh: '开放 G 调弦 (D G D G B D)',
    stringCount: 6,
    openStringMidi: [38, 43, 50, 55, 59, 62], // D2 G2 D3 G3 B3 D4
  },
  {
    id: 'open-d',
    name: 'Open D',
    labelZh: '开放 D 调弦 (D A D F# A D)',
    stringCount: 6,
    openStringMidi: [38, 45, 50, 54, 57, 62], // D2 A2 D3 F#3 A3 D4
  },
];

export function getTuningById(id: string): TuningConfig {
  return PRESET_TUNINGS.find((t) => t.id === id) ?? PRESET_TUNINGS[0];
}

export function clampStringMidi(midi: number): number {
  return Math.max(MIN_STRING_MIDI, Math.min(MAX_STRING_MIDI, Math.round(midi)));
}

export function formatTuningNotes(
  openStringMidi: readonly number[],
  pref: AccidentalPreference = 'sharp',
): string {
  return openStringMidi
    .map((m) => {
      const s = spellPitchClass(normalizePitchClass(m), pref);
      return s.display;
    })
    .join(' ');
}

export function createCustomTuning(
  openStringMidi: readonly number[],
  customName = 'Custom Tuning',
): TuningConfig {
  const clamped = openStringMidi.map(clampStringMidi);
  const matchedPreset = PRESET_TUNINGS.find(
    (p) =>
      p.openStringMidi.length === clamped.length &&
      p.openStringMidi.every((m, idx) => m === clamped[idx]),
  );
  if (matchedPreset) {
    return matchedPreset;
  }
  const notesSummary = formatTuningNotes(clamped);
  return {
    id: `custom-${clamped.join('-')}`,
    name: customName,
    labelZh: `自定义调弦 (${notesSummary})`,
    stringCount: clamped.length,
    openStringMidi: clamped,
    isCustom: true,
  };
}

export function adjustStringTuning(
  tuning: TuningConfig,
  stringIndex: number,
  deltaSemitones: number,
): TuningConfig {
  if (stringIndex < 0 || stringIndex >= tuning.openStringMidi.length) {
    return tuning;
  }
  const next = [...tuning.openStringMidi];
  next[stringIndex] = clampStringMidi(next[stringIndex] + deltaSemitones);
  return createCustomTuning(next);
}

/**
 * Generate full [stringIndex][fret] matrix of FretNodes for any TuningConfig and 22/24 frets.
 */
export function generateFretboardMatrix(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  spellingMap?: ReadonlyMap<PitchClass, NoteSpelling>,
  preference: AccidentalPreference = 'sharp',
): FretNode[][] {
  return tuning.openStringMidi.map((openMidi, stringIndex) => {
    const row: FretNode[] = [];
    for (let fret = 0; fret <= fretCount; fret++) {
      const midi = openMidi + fret;
      const pc = normalizePitchClass(midi);
      const spelling = spellingMap?.get(pc);
      row.push({
        stringIndex,
        fret,
        note: createNote(midi, spelling, preference),
      });
    }
    return row;
  });
}
