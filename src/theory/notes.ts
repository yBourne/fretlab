import type {
  Accidental,
  AccidentalPreference,
  Note,
  NoteLetter,
  NoteSpelling,
  PitchClass,
} from './types';

export const LETTERS: readonly NoteLetter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export const LETTER_TO_PC: Record<NoteLetter, PitchClass> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SHARP_SPELLINGS: readonly { letter: NoteLetter; accidental: Accidental }[] = [
  { letter: 'C', accidental: '' },
  { letter: 'C', accidental: '#' },
  { letter: 'D', accidental: '' },
  { letter: 'D', accidental: '#' },
  { letter: 'E', accidental: '' },
  { letter: 'F', accidental: '' },
  { letter: 'F', accidental: '#' },
  { letter: 'G', accidental: '' },
  { letter: 'G', accidental: '#' },
  { letter: 'A', accidental: '' },
  { letter: 'A', accidental: '#' },
  { letter: 'B', accidental: '' },
];

const FLAT_SPELLINGS: readonly { letter: NoteLetter; accidental: Accidental }[] = [
  { letter: 'C', accidental: '' },
  { letter: 'D', accidental: 'b' },
  { letter: 'D', accidental: '' },
  { letter: 'E', accidental: 'b' },
  { letter: 'E', accidental: '' },
  { letter: 'F', accidental: '' },
  { letter: 'G', accidental: 'b' },
  { letter: 'G', accidental: '' },
  { letter: 'A', accidental: 'b' },
  { letter: 'A', accidental: '' },
  { letter: 'B', accidental: 'b' },
  { letter: 'B', accidental: '' },
];

/** All plausible root spellings for a given pitch class (e.g., PC 6 -> F# or Gb). */
const ROOT_CANDIDATES: Record<PitchClass, ReadonlyArray<{ letter: NoteLetter; accidental: Accidental }>> = {
  0: [{ letter: 'C', accidental: '' }],
  1: [
    { letter: 'D', accidental: 'b' },
    { letter: 'C', accidental: '#' },
  ],
  2: [{ letter: 'D', accidental: '' }],
  3: [
    { letter: 'E', accidental: 'b' },
    { letter: 'D', accidental: '#' },
  ],
  4: [{ letter: 'E', accidental: '' }],
  5: [{ letter: 'F', accidental: '' }],
  6: [
    { letter: 'F', accidental: '#' },
    { letter: 'G', accidental: 'b' },
  ],
  7: [{ letter: 'G', accidental: '' }],
  8: [
    { letter: 'A', accidental: 'b' },
    { letter: 'G', accidental: '#' },
  ],
  9: [{ letter: 'A', accidental: '' }],
  10: [
    { letter: 'B', accidental: 'b' },
    { letter: 'A', accidental: '#' },
  ],
  11: [
    { letter: 'B', accidental: '' },
    { letter: 'C', accidental: 'b' },
  ],
};

export function normalizePitchClass(value: number): PitchClass {
  const mod = ((Math.round(value) % 12) + 12) % 12;
  return mod as PitchClass;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1;
}

export function makeNoteSpelling(letter: NoteLetter, accidental: Accidental): NoteSpelling {
  const offset =
    accidental === 'bb'
      ? -2
      : accidental === 'b'
        ? -1
        : accidental === '#'
          ? 1
          : accidental === 'x'
            ? 2
            : 0;
  return {
    letter,
    accidental,
    pitchClass: normalizePitchClass(LETTER_TO_PC[letter] + offset),
    display: `${letter}${accidental}`,
  };
}

export function formatUnicodeAccidental(display: string): string {
  return display
    .replace(/bb/g, '𝄫')
    .replace(/x/g, '𝄪')
    .replace(/#/g, '♯')
    .replace(/b/g, '♭');
}

export function spellPitchClass(
  pc: PitchClass,
  preference: AccidentalPreference = 'sharp',
): NoteSpelling {
  const entry = preference === 'flat' ? FLAT_SPELLINGS[pc] : SHARP_SPELLINGS[pc];
  return {
    letter: entry.letter,
    accidental: entry.accidental,
    pitchClass: pc,
    display: `${entry.letter}${entry.accidental}`,
  };
}

/**
 * Spell a pitch class using a specific diatonic letter.
 * Returns null if the distance exceeds double accidental (-2..+2).
 */
export function spellPitchClassWithLetter(
  pc: PitchClass,
  letter: NoteLetter,
): NoteSpelling | null {
  const naturalPc = LETTER_TO_PC[letter];
  let diff = (pc - naturalPc + 12) % 12;
  if (diff > 6) diff -= 12;

  let accidental: Accidental;
  if (diff === -2) accidental = 'bb';
  else if (diff === -1) accidental = 'b';
  else if (diff === 0) accidental = '';
  else if (diff === 1) accidental = '#';
  else if (diff === 2) accidental = 'x';
  else return null;

  return {
    letter,
    accidental,
    pitchClass: pc,
    display: `${letter}${accidental}`,
  };
}

/**
 * Parse a degree label like '1', 'b3', '#4', 'bb7', '9', '#11', 'b13'
 * into its 0-based generic diatonic letter step (0..6).
 */
export function degreeLabelToLetterOffset(degreeLabel: string): number {
  const match = degreeLabel.match(/(\d+)/);
  if (!match) return 0;
  const num = parseInt(match[1], 10);
  if (num <= 0) return 0;
  return (num - 1) % 7;
}

function scoreSpellingSet(spellings: NoteSpelling[]): number {
  let score = 0;
  let sharps = 0;
  let flats = 0;
  for (const s of spellings) {
    if (s.accidental === 'x' || s.accidental === 'bb') {
      score += 20; // strongly discourage double accidentals when a simpler enharmonic root exists
    } else if (s.accidental === '#') {
      score += 2;
      sharps++;
    } else if (s.accidental === 'b') {
      score += 2;
      flats++;
    }
    // Slight penalty for E#, B#, Fb, Cb when cleaner enharmonic root exists (e.g. B vs Cb)
    if (
      (s.letter === 'E' && s.accidental === '#') ||
      (s.letter === 'B' && s.accidental === '#') ||
      (s.letter === 'F' && s.accidental === 'b') ||
      (s.letter === 'C' && s.accidental === 'b')
    ) {
      score += 3;
    }
  }
  // Slight preference against mixing sharps and flats unless required (like harmonic minor)
  if (sharps > 0 && flats > 0) {
    score += 1;
  }
  return score;
}

/**
 * Deterministic smart enharmonic spelling for any scale or chord.
 * - Enforces generic letter steps from degreeLabels (so 7-note scales use all 7 letters C..B once).
 * - When rootSpellingOverride is omitted, evaluates enharmonic root candidates (e.g. C# vs Db, F# vs Gb)
 *   and selects the musically cleanest spelling with fewest accidentals / no triple accidentals.
 */
export function spellIntervals(
  root: PitchClass,
  intervals: readonly number[],
  degreeLabels: readonly string[],
  rootSpellingOverride?: NoteSpelling,
): { rootSpelling: NoteSpelling; spellings: NoteSpelling[] } {
  const candidates: NoteSpelling[] = rootSpellingOverride
    ? [rootSpellingOverride]
    : ROOT_CANDIDATES[root].map((c) => makeNoteSpelling(c.letter, c.accidental));

  let bestResult: { rootSpelling: NoteSpelling; spellings: NoteSpelling[]; score: number } | null =
    null;

  for (const candidateRoot of candidates) {
    const rootLetterIdx = LETTERS.indexOf(candidateRoot.letter);
    const spellings: NoteSpelling[] = [];
    let invalid = false;

    for (let i = 0; i < intervals.length; i++) {
      const targetPc = normalizePitchClass(root + intervals[i]);
      const deg = degreeLabels[i] ?? String(i + 1);
      const letterOffset = degreeLabelToLetterOffset(deg);
      const letter = LETTERS[(rootLetterIdx + letterOffset) % 7];
      const spelled = spellPitchClassWithLetter(targetPc, letter);
      if (!spelled) {
        invalid = true;
        break;
      }
      spellings.push(spelled);
    }

    if (!invalid) {
      const score = scoreSpellingSet(spellings);
      if (!bestResult || score < bestResult.score) {
        bestResult = { rootSpelling: candidateRoot, spellings, score };
      }
    }
  }

  if (bestResult) {
    return { rootSpelling: bestResult.rootSpelling, spellings: bestResult.spellings };
  }

  // Fallback for exotic extreme edge cases (e.g., forced double-accidental root override)
  const fallbackRoot = rootSpellingOverride ?? spellPitchClass(root, 'sharp');
  const pref: AccidentalPreference = fallbackRoot.accidental.includes('b') ? 'flat' : 'sharp';
  return {
    rootSpelling: fallbackRoot,
    spellings: intervals.map((semis) =>
      spellPitchClass(normalizePitchClass(root + semis), pref),
    ),
  };
}

export function createNote(
  midi: number,
  spelling?: NoteSpelling,
  preference: AccidentalPreference = 'sharp',
): Note {
  const pc = normalizePitchClass(midi);
  return {
    midi,
    octave: midiToOctave(midi),
    frequencyHz: Number(midiToFrequency(midi).toFixed(2)),
    spelling: spelling ?? spellPitchClass(pc, preference),
  };
}

/** Standard 12 root selector options with friendly bilingual labels */
export const ROOT_OPTIONS: ReadonlyArray<{ pc: PitchClass; label: string; altLabel?: string }> = [
  { pc: 0, label: 'C' },
  { pc: 1, label: 'C# / Db', altLabel: 'Db' },
  { pc: 2, label: 'D' },
  { pc: 3, label: 'Eb / D#', altLabel: 'Eb' },
  { pc: 4, label: 'E' },
  { pc: 5, label: 'F' },
  { pc: 6, label: 'F# / Gb', altLabel: 'F#' },
  { pc: 7, label: 'G' },
  { pc: 8, label: 'Ab / G#', altLabel: 'Ab' },
  { pc: 9, label: 'A' },
  { pc: 10, label: 'Bb / A#', altLabel: 'Bb' },
  { pc: 11, label: 'B' },
];
