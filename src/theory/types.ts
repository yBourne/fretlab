export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type NoteLetter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export type Accidental = 'bb' | 'b' | '' | '#' | 'x';

export type AccidentalPreference = 'sharp' | 'flat';

export interface NoteSpelling {
  letter: NoteLetter;
  accidental: Accidental;
  pitchClass: PitchClass;
  display: string;
}

export interface Note {
  midi: number;
  octave: number;
  frequencyHz: number;
  spelling: NoteSpelling;
}

export interface TuningConfig {
  id: string;
  name: string;
  labelZh: string;
  stringCount: number;
  openStringMidi: number[]; // index 0 = 6th string (thickest), index 5 = 1st string (thinnest)
  isCustom?: boolean;
}

export type IntervalRole =
  | 'root'
  | 'third'
  | 'fifth'
  | 'seventh'
  | 'characteristic'
  | 'scale'
  | 'spotlight'
  | 'detected';

export interface IntervalInfo {
  semitones: number;
  label: string;
  nameZh: string;
  nameEn: string;
  consonanceZh: string;
  defaultRole: IntervalRole;
}

export interface FretCoordinate {
  stringIndex: number; // 0 = 6th string, 5 = 1st string
  fret: number; // 0..24
}

export interface FretNode {
  stringIndex: number;
  fret: number;
  note: Note;
  semitonesFromRoot?: number;
  intervalLabel?: string;
  degreeLabel?: string;
  role?: IntervalRole;
  isCharacteristic?: boolean;
  isChordTone?: boolean;
  isVoicingNote?: boolean;
  finger?: number | null;
}

export type ScaleFamilyId =
  | 'pentatonic-blues'
  | 'diatonic-modes'
  | 'minor-variations'
  | 'symmetric-jazz'
  | 'exotic-heavy';

export interface ScaleFamilyInfo {
  id: ScaleFamilyId;
  nameZh: string;
  nameEn: string;
  summaryZh: string;
}

export interface ScaleDefinition {
  id: string;
  familyId: ScaleFamilyId;
  nameEn: string;
  nameZh: string;
  intervals: number[];
  degreeLabels: string[];
  characteristicSemitones: number[];
  brightnessRank?: number; // 1 (Lydian brightest) .. 7 (Locrian darkest)
  formulaText: string;
  moodZh: string;
  suitableChords: string[];
  styleIds: string[];
}

export interface ScaleNote {
  pitchClass: PitchClass;
  semitones: number;
  degreeLabel: string;
  intervalLabel: string;
  spelling: NoteSpelling;
  role: IntervalRole;
  isCharacteristic: boolean;
}

export type PositionSystem = 'full' | 'caged' | '3nps';

export interface PositionBox {
  id: string;
  system: 'caged' | '3nps';
  index: number;
  label: string;
  labelZh: string;
  cagedShape?: 'C' | 'A' | 'G' | 'E' | 'D';
  startFret: number;
  endFret: number;
  nodes: FretNode[];
}

export type ChordCategory = 'triad' | 'power' | 'suspended' | 'seventh' | 'extended';

export type VoicingCategory = 'all' | 'standard' | 'caged' | 'shell' | 'drop2' | 'drop3';

export interface ChordQuality {
  id: string;
  symbol: string;
  nameZh: string;
  nameEn: string;
  category: ChordCategory;
  intervals: number[];
  degreeLabels: string[];
  requiredSemitones: number[]; // Intervals that must exist in a valid voicing
  formulaText: string;
  moodZh: string;
  recommendedScaleId: string;
}

export interface ChordVoicing {
  id: string;
  chordSymbol: string;
  root: PitchClass;
  qualityId: string;
  voicingCategory: 'standard' | 'caged' | 'shell' | 'drop2' | 'drop3';
  frets: Array<number | null>; // length 6, index 0 = 6th string
  fingers: Array<number | null>;
  barre?: { fret: number; fromString: number; toString: number };
  baseFret: number;
  cagedShape?: 'C' | 'A' | 'G' | 'E' | 'D';
  bassPitchClass: PitchClass;
  playabilityScore: number;
}

export interface ChordMatchResult {
  symbol: string;
  root: NoteSpelling;
  bass: NoteSpelling;
  qualityId: string;
  qualityNameZh: string;
  qualityNameEn: string;
  isInversion: boolean;
  omittedIntervals: string[];
  confidence: number;
}

export type LabelMode = 'note' | 'interval' | 'degree';
