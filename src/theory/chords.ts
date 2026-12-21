import { degreeToIntervalLabel, resolveIntervalRole } from './intervals';
import { createNote, normalizePitchClass, spellIntervals } from './notes';
import { buildScaleContext } from './scales';
import type {
  ChordQuality,
  ChordVoicing,
  FretNode,
  PitchClass,
  ScaleDefinition,
  TuningConfig,
  VoicingCategory,
} from './types';

export const CHORD_QUALITIES: readonly ChordQuality[] = [
  // Triads
  {
    id: 'major',
    symbol: '',
    nameZh: '大三和弦',
    nameEn: 'Major Triad',
    category: 'triad',
    intervals: [0, 4, 7],
    degreeLabels: ['1', '3', '5'],
    requiredSemitones: [0, 4, 7],
    formulaText: '1 - 3 - 5',
    moodZh: '明亮稳定、坚实开阔',
    recommendedScaleId: 'ionian',
  },
  {
    id: 'minor',
    symbol: 'm',
    nameZh: '小三和弦',
    nameEn: 'Minor Triad',
    category: 'triad',
    intervals: [0, 3, 7],
    degreeLabels: ['1', 'b3', '5'],
    requiredSemitones: [0, 3, 7],
    formulaText: '1 - b3 - 5',
    moodZh: '深沉内敛、抒情忧郁',
    recommendedScaleId: 'aeolian',
  },
  {
    id: 'dim',
    symbol: 'dim',
    nameZh: '减三和弦',
    nameEn: 'Diminished Triad',
    category: 'triad',
    intervals: [0, 3, 6],
    degreeLabels: ['1', 'b3', 'b5'],
    requiredSemitones: [0, 3, 6],
    formulaText: '1 - b3 - b5',
    moodZh: '紧张收缩、强烈等待解决',
    recommendedScaleId: 'locrian',
  },
  {
    id: 'aug',
    symbol: 'aug',
    nameZh: '增三和弦',
    nameEn: 'Augmented Triad',
    category: 'triad',
    intervals: [0, 4, 8],
    degreeLabels: ['1', '3', '#5'],
    requiredSemitones: [0, 4, 8],
    formulaText: '1 - 3 - #5',
    moodZh: '梦幻悬浮、向上推力',
    recommendedScaleId: 'whole-tone',
  },

  // Power
  {
    id: '5',
    symbol: '5',
    nameZh: '强力和弦（五度和弦）',
    nameEn: 'Power Chord',
    category: 'power',
    intervals: [0, 7],
    degreeLabels: ['1', '5'],
    requiredSemitones: [0, 7],
    formulaText: '1 - 5',
    moodZh: '无三音中性粗粝，过载失真下极度清晰厚重',
    recommendedScaleId: 'minor-pentatonic',
  },

  // Suspended
  {
    id: 'sus2',
    symbol: 'sus2',
    nameZh: '挂二和弦',
    nameEn: 'Suspended 2nd',
    category: 'suspended',
    intervals: [0, 2, 7],
    degreeLabels: ['1', '2', '5'],
    requiredSemitones: [0, 2, 7],
    formulaText: '1 - 2 - 5',
    moodZh: '晶莹通透、空灵宽广，流行与独立摇滚分解利器',
    recommendedScaleId: 'major-pentatonic',
  },
  {
    id: 'sus4',
    symbol: 'sus4',
    nameZh: '挂四和弦',
    nameEn: 'Suspended 4th',
    category: 'suspended',
    intervals: [0, 5, 7],
    degreeLabels: ['1', '4', '5'],
    requiredSemitones: [0, 5, 7],
    formulaText: '1 - 4 - 5',
    moodZh: '悬而未决、渴望落回大/小三度',
    recommendedScaleId: 'mixolydian',
  },

  // Sevenths
  {
    id: 'maj7',
    symbol: 'maj7',
    nameZh: '大七和弦',
    nameEn: 'Major 7th',
    category: 'seventh',
    intervals: [0, 4, 7, 11],
    degreeLabels: ['1', '3', '5', '7'],
    requiredSemitones: [0, 4, 11],
    formulaText: '1 - 3 - 5 - 7',
    moodZh: '温暖浪漫、都市爵士与 Neo-Soul 标配色彩',
    recommendedScaleId: 'ionian',
  },
  {
    id: 'm7',
    symbol: 'm7',
    nameZh: '小七和弦',
    nameEn: 'Minor 7th',
    category: 'seventh',
    intervals: [0, 3, 7, 10],
    degreeLabels: ['1', 'b3', '5', 'b7'],
    requiredSemitones: [0, 3, 10],
    formulaText: '1 - b3 - 5 - b7',
    moodZh: '丝滑舒展、现代感十足，Funk / Jazz / R&B 核心',
    recommendedScaleId: 'dorian',
  },
  {
    id: '7',
    symbol: '7',
    nameZh: '属七和弦',
    nameEn: 'Dominant 7th',
    category: 'seventh',
    intervals: [0, 4, 7, 10],
    degreeLabels: ['1', '3', '5', 'b7'],
    requiredSemitones: [0, 4, 10],
    formulaText: '1 - 3 - 5 - b7',
    moodZh: '大三与小七形成三全音张力，布鲁斯与和声解决发动机',
    recommendedScaleId: 'mixolydian',
  },
  {
    id: 'm7b5',
    symbol: 'm7b5',
    nameZh: '半减七和弦',
    nameEn: 'Half-Diminished 7th',
    category: 'seventh',
    intervals: [0, 3, 6, 10],
    degreeLabels: ['1', 'b3', 'b5', 'b7'],
    requiredSemitones: [0, 3, 6, 10],
    formulaText: '1 - b3 - b5 - b7',
    moodZh: '幽暗深邃，小调 ii-V-i 的经典二级起点',
    recommendedScaleId: 'locrian',
  },
  {
    id: 'dim7',
    symbol: 'dim7',
    nameZh: '减七和弦',
    nameEn: 'Diminished 7th',
    category: 'seventh',
    intervals: [0, 3, 6, 9],
    degreeLabels: ['1', 'b3', 'b5', 'bb7'],
    requiredSemitones: [0, 3, 6, 9],
    formulaText: '1 - b3 - b5 - bb7',
    moodZh: '对称双三全音，强烈戏剧经过与新古典张力',
    recommendedScaleId: 'diminished-wh',
  },
  {
    id: 'mmaj7',
    symbol: 'm(maj7)',
    nameZh: '小大七和弦',
    nameEn: 'Minor Major 7th',
    category: 'seventh',
    intervals: [0, 3, 7, 11],
    degreeLabels: ['1', 'b3', '5', '7'],
    requiredSemitones: [0, 3, 11],
    formulaText: '1 - b3 - 5 - 7',
    moodZh: '黑色电影悬疑感，旋律小调与和声小调主和弦',
    recommendedScaleId: 'melodic-minor',
  },

  // Extended & Altered
  {
    id: 'add9',
    symbol: 'add9',
    nameZh: '加九和弦',
    nameEn: 'Add 9',
    category: 'extended',
    intervals: [0, 2, 4, 7],
    degreeLabels: ['1', '9', '3', '5'],
    requiredSemitones: [0, 2, 4],
    formulaText: '1 - 3 - 5 - 9',
    moodZh: '清澈宽广、微甜诗意，流行摇滚开放把位常客',
    recommendedScaleId: 'ionian',
  },
  {
    id: '6',
    symbol: '6',
    nameZh: '大六和弦',
    nameEn: 'Major 6th',
    category: 'extended',
    intervals: [0, 4, 7, 9],
    degreeLabels: ['1', '3', '5', '6'],
    requiredSemitones: [0, 4, 9],
    formulaText: '1 - 3 - 5 - 6',
    moodZh: '复古轻快、爵士摇摆收尾和弦',
    recommendedScaleId: 'major-pentatonic',
  },
  {
    id: 'm6',
    symbol: 'm6',
    nameZh: '小六和弦',
    nameEn: 'Minor 6th',
    category: 'extended',
    intervals: [0, 3, 7, 9],
    degreeLabels: ['1', 'b3', '5', '6'],
    requiredSemitones: [0, 3, 9],
    formulaText: '1 - b3 - 5 - 6',
    moodZh: '优雅多利亚韵味，吉普赛爵士与融合小调色彩',
    recommendedScaleId: 'dorian',
  },
  {
    id: '9',
    symbol: '9',
    nameZh: '属九和弦',
    nameEn: 'Dominant 9th',
    category: 'extended',
    intervals: [0, 2, 4, 7, 10],
    degreeLabels: ['1', '9', '3', '5', 'b7'],
    requiredSemitones: [0, 2, 4, 10],
    formulaText: '1 - 3 - 5 - b7 - 9',
    moodZh: 'Funk 切音灵魂和弦（James Brown 标志律动）',
    recommendedScaleId: 'mixolydian',
  },
  {
    id: 'maj9',
    symbol: 'maj9',
    nameZh: '大九和弦',
    nameEn: 'Major 9th',
    category: 'extended',
    intervals: [0, 2, 4, 7, 11],
    degreeLabels: ['1', '9', '3', '5', '7'],
    requiredSemitones: [0, 2, 4, 11],
    formulaText: '1 - 3 - 5 - 7 - 9',
    moodZh: '丝绒般顺滑的 Neo-Soul 与现代流行高级色彩',
    recommendedScaleId: 'lydian',
  },
  {
    id: 'm9',
    symbol: 'm9',
    nameZh: '小九和弦',
    nameEn: 'Minor 9th',
    category: 'extended',
    intervals: [0, 2, 3, 7, 10],
    degreeLabels: ['1', '9', 'b3', '5', 'b7'],
    requiredSemitones: [0, 2, 3, 10],
    formulaText: '1 - b3 - 5 - b7 - 9',
    moodZh: '深邃迷人的都市小调织体，R&B 与 Fusion 挚爱',
    recommendedScaleId: 'dorian',
  },
  {
    id: '7sharp9',
    symbol: '7#9',
    nameZh: '属七升九（Hendrix 和弦）',
    nameEn: 'Dominant 7#9',
    category: 'extended',
    intervals: [0, 3, 4, 7, 10],
    degreeLabels: ['1', '#9', '3', '5', 'b7'],
    requiredSemitones: [0, 3, 4, 10],
    formulaText: '1 - 3 - 5 - b7 - #9',
    moodZh: '大三与小三（#9）激烈碰撞，Jimi Hendrix 标志性狂野蓝调摇滚张力',
    recommendedScaleId: 'minor-blues',
  },
  {
    id: '7flat9',
    symbol: '7b9',
    nameZh: '属七降九和弦',
    nameEn: 'Dominant 7b9',
    category: 'extended',
    intervals: [0, 1, 4, 7, 10],
    degreeLabels: ['1', 'b9', '3', '5', 'b7'],
    requiredSemitones: [0, 1, 4, 10],
    formulaText: '1 - 3 - 5 - b7 - b9',
    moodZh: '强烈小调属功能推力，和声小调与弗里吉亚属核心和声',
    recommendedScaleId: 'phrygian-dominant',
  },
  {
    id: '7sus4',
    symbol: '7sus4',
    nameZh: '属七挂四和弦',
    nameEn: 'Dominant 7sus4',
    category: 'extended',
    intervals: [0, 5, 7, 10],
    degreeLabels: ['1', '4', '5', 'b7'],
    requiredSemitones: [0, 5, 10],
    formulaText: '1 - 4 - 5 - b7',
    moodZh: '现代融合开放属和弦，柔和而不失推进感',
    recommendedScaleId: 'mixolydian',
  },
  {
    id: '11',
    symbol: '11',
    nameZh: '十一和弦',
    nameEn: 'Dominant 11th',
    category: 'extended',
    intervals: [0, 2, 5, 7, 10],
    degreeLabels: ['1', '9', '11', '5', 'b7'],
    requiredSemitones: [0, 2, 5, 10],
    formulaText: '1 - (3) - 5 - b7 - 9 - 11',
    moodZh: '省三音以避免小二度碰撞，宽广清亮的新灵魂乐律动和弦',
    recommendedScaleId: 'mixolydian',
  },
  {
    id: '13',
    symbol: '13',
    nameZh: '属十三和弦',
    nameEn: 'Dominant 13th',
    category: 'extended',
    intervals: [0, 4, 7, 9, 10],
    degreeLabels: ['1', '3', '5', '13', 'b7'],
    requiredSemitones: [0, 4, 9, 10],
    formulaText: '1 - 3 - (5) - b7 - (9) - 13',
    moodZh: '饱满丰润的爵士/布鲁斯高阶属和弦',
    recommendedScaleId: 'mixolydian',
  },
];

export function getChordQualityById(id: string): ChordQuality {
  return CHORD_QUALITIES.find((q) => q.id === id) ?? CHORD_QUALITIES[0];
}

export function formatChordSymbol(root: PitchClass, quality: ChordQuality): string {
  const { rootSpelling } = spellIntervals(root, quality.intervals, quality.degreeLabels);
  return `${rootSpelling.display}${quality.symbol}`;
}

function detectBarreAndFingers(
  frets: Array<number | null>,
): { fingers: Array<number | null>; barre?: { fret: number; fromString: number; toString: number } } {
  const frettedPositions = frets
    .map((f, s) => ({ s, f }))
    .filter((x): x is { s: number; f: number } => x.f !== null && x.f > 0);

  if (frettedPositions.length === 0) {
    return { fingers: frets.map(() => null) };
  }

  const minFret = Math.min(...frettedPositions.map((p) => p.f));
  const atMin = frettedPositions.filter((p) => p.f === minFret);
  const hasOpenAbove = frets.some(
    (f, s) => f === 0 && atMin.length >= 2 && s > atMin[0].s && s < atMin[atMin.length - 1].s,
  );

  let barre: { fret: number; fromString: number; toString: number } | undefined;
  if (atMin.length >= 2 && !hasOpenAbove && frettedPositions.length >= 4) {
    barre = {
      fret: minFret,
      fromString: atMin[0].s,
      toString: atMin[atMin.length - 1].s,
    };
  }

  const fingers: Array<number | null> = frets.map(() => null);
  const distinctFrets = Array.from(new Set(frettedPositions.map((p) => p.f))).sort((a, b) => a - b);

  for (const pos of frettedPositions) {
    if (barre && pos.f === barre.fret && pos.s >= barre.fromString && pos.s <= barre.toString) {
      fingers[pos.s] = 1;
    } else {
      const fretRank = distinctFrets.indexOf(pos.f);
      fingers[pos.s] = Math.min(4, Math.max(1, fretRank + (barre ? 1 : 1)));
    }
  }

  return { fingers, barre };
}

function classifyCagedShape(
  frets: Array<number | null>,
  rootPc: PitchClass,
  tuning: TuningConfig,
): 'C' | 'A' | 'G' | 'E' | 'D' | undefined {
  const active = frets
    .map((f, s) => ({ s, f }))
    .filter((x): x is { s: number; f: number } => x.f !== null);
  if (active.length < 3) return undefined;
  const bass = active[0];
  const bassPc = normalizePitchClass(tuning.openStringMidi[bass.s] + bass.f);
  if (bassPc !== rootPc) return undefined;

  const fretted = active.filter((x) => x.f > 0).map((x) => x.f);
  const minFret = fretted.length ? Math.min(...fretted) : 0;
  if (bass.s === 0) {
    return bass.f <= minFret + 1 ? 'E' : 'G';
  }
  if (bass.s === 1) {
    return bass.f <= minFret + 1 ? 'A' : 'C';
  }
  if (bass.s === 2) {
    return 'D';
  }
  return undefined;
}

/**
 * Dynamic tuning-agnostic chord voicing generator supporting Standard/CAGED,
 * Shell (Root + 3rd + 7th), Drop-2 (4 adjacent strings), and Drop-3 (bass + skip + 3 adjacent).
 */
export function generateChordVoicings(
  tuning: TuningConfig,
  root: PitchClass,
  quality: ChordQuality,
  options?: {
    category?: VoicingCategory;
    maxFret?: number;
    limit?: number;
  },
): ChordVoicing[] {
  const category = options?.category ?? 'all';
  const maxFret = options?.maxFret ?? 16;
  const limit = options?.limit ?? 12;

  const chordSymbol = formatChordSymbol(root, quality);
  const allowedPcs = new Set(quality.intervals.map((semi) => normalizePitchClass(root + semi)));
  const results = new Map<string, ChordVoicing>();

  const registerVoicing = (
    frets: Array<number | null>,
    voicingCategory: 'standard' | 'caged' | 'shell' | 'drop2' | 'drop3',
    bonusScore = 0,
  ) => {
    const key = `${voicingCategory}:${frets.map((f) => (f === null ? 'x' : f)).join('-')}`;
    if (results.has(key)) return;

    const played = frets
      .map((f, s) => ({ s, f }))
      .filter((x): x is { s: number; f: number } => x.f !== null);
    if (played.length < 2) return;

    const fretted = played.filter((x) => x.f > 0).map((x) => x.f);
    const minFret = fretted.length > 0 ? Math.min(...fretted) : 0;
    const maxFretUsed = fretted.length > 0 ? Math.max(...fretted) : 0;
    const span = fretted.length > 0 ? maxFretUsed - minFret : 0;
    if (span > 4) return;

    const bass = played[0];
    const bassPc = normalizePitchClass(tuning.openStringMidi[bass.s] + bass.f);
    const playedPcs = new Set(
      played.map((x) => normalizePitchClass(tuning.openStringMidi[x.s] + x.f)),
    );

    const openCount = played.filter((x) => x.f === 0).length;
    const hasRootInBass = bassPc === root;
    const completeness = playedPcs.size / quality.intervals.length;

    let score = 50 + bonusScore;
    if (hasRootInBass) score += 28;
    score += openCount * 5;
    score += completeness * 18;
    score -= span * 5;
    score -= minFret * 0.9;
    score += played.length * 2.5;

    // Penalize non-contiguous internal muted strings for standard/caged voicings
    if (voicingCategory === 'standard' || voicingCategory === 'caged') {
      const firstS = played[0].s;
      const lastS = played[played.length - 1].s;
      let internalMutes = 0;
      for (let s = firstS + 1; s < lastS; s++) {
        if (frets[s] === null) internalMutes++;
      }
      score -= internalMutes * 25;
    }

    const { fingers, barre } = detectBarreAndFingers(frets);
    const cagedShape = classifyCagedShape(frets, root, tuning);
    const finalCategory =
      voicingCategory === 'standard' && cagedShape && played.length >= 4 ? 'caged' : voicingCategory;

    results.set(key, {
      id: `${quality.id}-${root}-${finalCategory}-${frets.map((f) => (f === null ? 'x' : f)).join('_')}`,
      chordSymbol,
      root,
      qualityId: quality.id,
      voicingCategory: finalCategory,
      frets,
      fingers,
      barre,
      baseFret: Math.max(1, minFret),
      cagedShape,
      bassPitchClass: bassPc,
      playabilityScore: Number(score.toFixed(2)),
    });
  };

  // Precompute valid chord-tone frets per string
  const stringValidFrets: number[][] = tuning.openStringMidi.map((openMidi) => {
    const valid: number[] = [];
    for (let f = 0; f <= maxFret; f++) {
      if (allowedPcs.has(normalizePitchClass(openMidi + f))) {
        valid.push(f);
      }
    }
    return valid;
  });

  // 1. Power Chord specialized search (clean 2 or 3 adjacent low strings)
  if (quality.id === '5' && (category === 'all' || category === 'standard' || category === 'caged')) {
    const fifthPc = normalizePitchClass(root + 7);
    for (let baseS = 0; baseS <= 3; baseS++) {
      for (const fRoot of stringValidFrets[baseS]) {
        if (normalizePitchClass(tuning.openStringMidi[baseS] + fRoot) !== root) continue;
        if (fRoot > 12) continue;
        const fFifthCandidates = stringValidFrets[baseS + 1].filter(
          (f) =>
            normalizePitchClass(tuning.openStringMidi[baseS + 1] + f) === fifthPc &&
            Math.abs(f - fRoot) <= 3,
        );
        for (const fFifth of fFifthCandidates) {
          const frets2: Array<number | null> = [null, null, null, null, null, null];
          frets2[baseS] = fRoot;
          frets2[baseS + 1] = fFifth;
          registerVoicing(frets2, 'standard', 12);

          if (baseS + 2 < 6) {
            const fOct = stringValidFrets[baseS + 2].find(
              (f) =>
                normalizePitchClass(tuning.openStringMidi[baseS + 2] + f) === root &&
                Math.abs(f - fRoot) <= 3 &&
                Math.abs(f - fFifth) <= 3,
            );
            if (fOct !== undefined) {
              const frets3 = [...frets2];
              frets3[baseS + 2] = fOct;
              registerVoicing(frets3, 'standard', 20);
            }
          }
        }
      }
    }
  }

  // 2. Shell Voicings (3-note Root + 3rd + 7th, omitting 5th)
  const thirdSemi = quality.intervals.find((s) => s === 3 || s === 4);
  const seventhSemi = quality.intervals.find((s) => s === 10 || s === 11 || (quality.id === 'dim7' && s === 9));
  if (
    thirdSemi !== undefined &&
    seventhSemi !== undefined &&
    (category === 'all' || category === 'shell')
  ) {
    const shellSets: Array<[number, number, number]> = [
      [0, 2, 3], // 6-4-3 strings (classic Freddie Green / jazz shell)
      [1, 2, 3], // 5-4-3 strings
      [0, 3, 4], // 6-3-2 strings
    ];
    const thirdPc = normalizePitchClass(root + thirdSemi);
    const seventhPc = normalizePitchClass(root + seventhSemi);

    for (const [sBass, sMid, sTop] of shellSets) {
      for (const fBass of stringValidFrets[sBass]) {
        if (fBass > 12) continue;
        if (normalizePitchClass(tuning.openStringMidi[sBass] + fBass) !== root) continue;

        for (const fMid of stringValidFrets[sMid]) {
          if (Math.abs(fMid - fBass) > 3 && fMid !== 0 && fBass !== 0) continue;
          const midPc = normalizePitchClass(tuning.openStringMidi[sMid] + fMid);
          if (midPc !== thirdPc && midPc !== seventhPc) continue;
          const neededTopPc = midPc === thirdPc ? seventhPc : thirdPc;

          for (const fTop of stringValidFrets[sTop]) {
            if (normalizePitchClass(tuning.openStringMidi[sTop] + fTop) !== neededTopPc) continue;
            const nonZero = [fBass, fMid, fTop].filter((x) => x > 0);
            if (nonZero.length > 0 && Math.max(...nonZero) - Math.min(...nonZero) > 3) continue;

            const frets: Array<number | null> = [null, null, null, null, null, null];
            frets[sBass] = fBass;
            frets[sMid] = fMid;
            frets[sTop] = fTop;
            registerVoicing(frets, 'shell', 14);
          }
        }
      }
    }
  }

  // 3. Drop-2 (4 adjacent strings) & Drop-3 (skip 1 string above bass) Voicings
  if (
    quality.intervals.length >= 4 &&
    (category === 'all' || category === 'drop2' || category === 'drop3')
  ) {
    // Take 4 core tones for 4-string voicings (R, 3rd/sus, 5th/ext, 7th/6th)
    const coreFour =
      quality.intervals.length === 4
        ? quality.intervals
        : quality.requiredSemitones.length === 4
          ? quality.requiredSemitones
          : quality.intervals.slice(0, 4);
    const coreSet = new Set(coreFour.map((semi) => normalizePitchClass(root + semi)));

    const search4StringSets = (
      stringSets: Array<[number, number, number, number]>,
      vCat: 'drop2' | 'drop3',
    ) => {
      for (const [s0, s1, s2, s3] of stringSets) {
        for (let winStart = 0; winStart <= 12; winStart++) {
          const winEnd = winStart + 4;
          const c0 = stringValidFrets[s0].filter(
            (f) =>
              f >= winStart &&
              f <= winEnd &&
              coreSet.has(normalizePitchClass(tuning.openStringMidi[s0] + f)),
          );
          const c1 = stringValidFrets[s1].filter(
            (f) =>
              f >= winStart &&
              f <= winEnd &&
              coreSet.has(normalizePitchClass(tuning.openStringMidi[s1] + f)),
          );
          const c2 = stringValidFrets[s2].filter(
            (f) =>
              f >= winStart &&
              f <= winEnd &&
              coreSet.has(normalizePitchClass(tuning.openStringMidi[s2] + f)),
          );
          const c3 = stringValidFrets[s3].filter(
            (f) =>
              f >= winStart &&
              f <= winEnd &&
              coreSet.has(normalizePitchClass(tuning.openStringMidi[s3] + f)),
          );

          for (const f0 of c0) {
            for (const f1 of c1) {
              for (const f2 of c2) {
                for (const f3 of c3) {
                  const pcs = new Set([
                    normalizePitchClass(tuning.openStringMidi[s0] + f0),
                    normalizePitchClass(tuning.openStringMidi[s1] + f1),
                    normalizePitchClass(tuning.openStringMidi[s2] + f2),
                    normalizePitchClass(tuning.openStringMidi[s3] + f3),
                  ]);
                  if (pcs.size < 4) continue;
                  // Check voices are strictly ascending in MIDI pitch (true Drop-2 / Drop-3)
                  const m0 = tuning.openStringMidi[s0] + f0;
                  const m1 = tuning.openStringMidi[s1] + f1;
                  const m2 = tuning.openStringMidi[s2] + f2;
                  const m3 = tuning.openStringMidi[s3] + f3;
                  if (!(m0 < m1 && m1 < m2 && m2 < m3)) continue;

                  const nonZero = [f0, f1, f2, f3].filter((x) => x > 0);
                  if (nonZero.length > 0 && Math.max(...nonZero) - Math.min(...nonZero) > 4) continue;

                  const frets: Array<number | null> = [null, null, null, null, null, null];
                  frets[s0] = f0;
                  frets[s1] = f1;
                  frets[s2] = f2;
                  frets[s3] = f3;
                  registerVoicing(frets, vCat, 10);
                }
              }
            }
          }
        }
      }
    };

    if (category === 'all' || category === 'drop2') {
      search4StringSets(
        [
          [2, 3, 4, 5], // top 4 strings
          [1, 2, 3, 4], // middle 4 strings
          [0, 1, 2, 3], // bottom 4 strings
        ],
        'drop2',
      );
    }
    if (category === 'all' || category === 'drop3') {
      search4StringSets(
        [
          [0, 2, 3, 4], // 6-4-3-2
          [1, 3, 4, 5], // 5-3-2-1
        ],
        'drop3',
      );
    }
  }

  // 4. General Standard & CAGED ergonomic search across open + barre windows
  if (quality.id !== '5' && (category === 'all' || category === 'standard' || category === 'caged')) {
    const requiredPcs = quality.requiredSemitones.map((semi) => normalizePitchClass(root + semi));

    // Search open window (allow 0 + frets 1..4) and movable windows (start..start+3)
    const windows: Array<{ start: number; end: number; allowOpen: boolean }> = [
      { start: 1, end: 4, allowOpen: true },
    ];
    for (let w = 1; w <= 12; w++) {
      windows.push({ start: w, end: w + 3, allowOpen: false });
    }

    for (const win of windows) {
      // Pick up to 2 best fret choices per string in window
      const choicesPerString: Array<Array<number | null>> = tuning.openStringMidi.map((_, s) => {
        const fretsInWin = stringValidFrets[s].filter(
          (f) => (f >= win.start && f <= win.end) || (win.allowOpen && f === 0),
        );
        // Limit branching factor to keep search ultra-fast (< 2ms)
        const trimmed = fretsInWin.slice(0, 2);
        return [...trimmed, null];
      });

      const current: Array<number | null> = [null, null, null, null, null, null];

      const dfs = (s: number, started: boolean, mutedAfterStart: boolean) => {
        if (s === 6) {
          const played = current
            .map((f, idx) => ({ idx, f }))
            .filter((x): x is { idx: number; f: number } => x.f !== null);
          if (played.length < Math.min(3, requiredPcs.length)) return;

          // Root in bass strongly preferred for standard shapes
          const bassPc = normalizePitchClass(tuning.openStringMidi[played[0].idx] + played[0].f);
          if (bassPc !== root) return;

          const presentPcs = new Set(
            played.map((x) => normalizePitchClass(tuning.openStringMidi[x.idx] + x.f)),
          );
          for (const req of requiredPcs) {
            if (!presentPcs.has(req)) return;
          }

          // At most 4 distinct non-barre fretted fingers needed
          const fretted = played.filter((x) => x.f > 0);
          if (fretted.length > 4) {
            const minF = Math.min(...fretted.map((x) => x.f));
            const aboveMin = fretted.filter((x) => x.f > minF).length;
            const hasOpenInsideBarre = current.some(
              (f, idx) => f === 0 && idx > played[0].idx,
            );
            if (aboveMin > 3 || hasOpenInsideBarre) return;
          }

          registerVoicing([...current], 'standard', win.allowOpen ? 8 : 0);
          return;
        }

        for (const choice of choicesPerString[s]) {
          // Avoid fragmented shapes with multiple skips on standard voicings
          if (choice !== null && mutedAfterStart) continue;
          current[s] = choice;
          const nextStarted = started || choice !== null;
          const nextMutedAfterStart = mutedAfterStart || (started && choice === null);
          dfs(s + 1, nextStarted, nextMutedAfterStart);
        }
      };

      dfs(0, false, false);
    }
  }

  let list = Array.from(results.values());
  if (category !== 'all') {
    list = list.filter((v) => v.voicingCategory === category);
  }

  // Deduplicate identical fret signatures keeping highest score
  const byFrets = new Map<string, ChordVoicing>();
  for (const v of list) {
    const sig = v.frets.map((f) => (f === null ? 'x' : f)).join('-');
    const existing = byFrets.get(sig);
    if (!existing || v.playabilityScore > existing.playabilityScore) {
      byFrets.set(sig, v);
    }
  }

  const deduped = Array.from(byFrets.values()).sort(
    (a, b) => b.playabilityScore - a.playabilityScore,
  );

  // Ensure neck diversity: pick highest scoring per baseFret bucket first, then fill up to limit
  const selected: ChordVoicing[] = [];
  const usedBaseFrets = new Set<number>();
  for (const v of deduped) {
    if (selected.length >= limit) break;
    if (!usedBaseFrets.has(v.baseFret)) {
      selected.push(v);
      usedBaseFrets.add(v.baseFret);
    }
  }
  for (const v of deduped) {
    if (selected.length >= limit) break;
    if (!selected.includes(v)) {
      selected.push(v);
    }
  }

  return selected.sort((a, b) => a.baseFret - b.baseFret || b.playabilityScore - a.playabilityScore);
}

/**
 * Compute all arpeggio FretNodes across the fretboard (or within a specific fret range).
 */
export function computeArpeggioNodes(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  root: PitchClass,
  quality: ChordQuality,
  fretRange?: [number, number],
  activeVoicing?: ChordVoicing | null,
): FretNode[] {
  const { spellings } = spellIntervals(root, quality.intervals, quality.degreeLabels);
  const pcToInfo = new Map<
    PitchClass,
    { semitones: number; degreeLabel: string; spelling: (typeof spellings)[number] }
  >();

  for (let i = 0; i < quality.intervals.length; i++) {
    const semitones = quality.intervals[i];
    pcToInfo.set(normalizePitchClass(root + semitones), {
      semitones,
      degreeLabel: quality.degreeLabels[i],
      spelling: spellings[i],
    });
  }

  const minF = fretRange ? fretRange[0] : 0;
  const maxF = fretRange ? Math.min(fretCount, fretRange[1]) : fretCount;
  const nodes: FretNode[] = [];

  for (let s = 0; s < tuning.openStringMidi.length; s++) {
    const openMidi = tuning.openStringMidi[s];
    for (let f = minF; f <= maxF; f++) {
      const midi = openMidi + f;
      const pc = normalizePitchClass(midi);
      const info = pcToInfo.get(pc);
      if (info) {
        const isVoicingNote = activeVoicing ? activeVoicing.frets[s] === f : false;
        nodes.push({
          stringIndex: s,
          fret: f,
          note: createNote(midi, info.spelling),
          semitonesFromRoot: info.semitones,
          intervalLabel: degreeToIntervalLabel(info.degreeLabel, info.semitones),
          degreeLabel: info.degreeLabel,
          role: resolveIntervalRole(info.semitones, info.degreeLabel, false),
          isChordTone: true,
          isVoicingNote,
          finger: isVoicingNote && activeVoicing ? activeVoicing.fingers[s] : null,
        });
      }
    }
  }

  return nodes;
}

/**
 * Dual-layer overlay: computes unified fretboard nodes combining Target Chord Tones
 * (foreground) with Background Scale Tones (secondary layer) for improvisation comparison.
 */
export function computeChordScaleOverlay(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  chordRoot: PitchClass,
  quality: ChordQuality,
  scaleRoot: PitchClass,
  scale: ScaleDefinition,
  activeVoicing?: ChordVoicing | null,
): FretNode[] {
  const { spellings: chordSpellings } = spellIntervals(
    chordRoot,
    quality.intervals,
    quality.degreeLabels,
  );
  const chordPcMap = new Map<
    PitchClass,
    { semitones: number; degreeLabel: string; spelling: (typeof chordSpellings)[number] }
  >();
  for (let i = 0; i < quality.intervals.length; i++) {
    const semi = quality.intervals[i];
    chordPcMap.set(normalizePitchClass(chordRoot + semi), {
      semitones: semi,
      degreeLabel: quality.degreeLabels[i],
      spelling: chordSpellings[i],
    });
  }

  const { pcToScaleNote } = buildScaleContext(scaleRoot, scale);
  const nodes: FretNode[] = [];

  for (let s = 0; s < tuning.openStringMidi.length; s++) {
    const openMidi = tuning.openStringMidi[s];
    for (let f = 0; f <= fretCount; f++) {
      const midi = openMidi + f;
      const pc = normalizePitchClass(midi);
      const chordInfo = chordPcMap.get(pc);
      const scaleInfo = pcToScaleNote.get(pc);
      const isVoicingNote = activeVoicing ? activeVoicing.frets[s] === f : false;

      if (chordInfo) {
        nodes.push({
          stringIndex: s,
          fret: f,
          note: createNote(midi, chordInfo.spelling),
          semitonesFromRoot: chordInfo.semitones,
          intervalLabel: degreeToIntervalLabel(chordInfo.degreeLabel, chordInfo.semitones),
          degreeLabel: chordInfo.degreeLabel,
          role: resolveIntervalRole(chordInfo.semitones, chordInfo.degreeLabel, false),
          isCharacteristic: scaleInfo?.isCharacteristic ?? false,
          isChordTone: true,
          isVoicingNote,
          finger: isVoicingNote && activeVoicing ? activeVoicing.fingers[s] : null,
        });
      } else if (scaleInfo) {
        nodes.push({
          stringIndex: s,
          fret: f,
          note: createNote(midi, scaleInfo.spelling),
          semitonesFromRoot: scaleInfo.semitones,
          intervalLabel: scaleInfo.intervalLabel,
          degreeLabel: scaleInfo.degreeLabel,
          role: scaleInfo.isCharacteristic ? 'characteristic' : 'scale',
          isCharacteristic: scaleInfo.isCharacteristic,
          isChordTone: false,
          isVoicingNote: false,
        });
      }
    }
  }

  return nodes;
}
