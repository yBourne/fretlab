import { CIRCLE_OF_FIFTHS, INTERVAL_TABLE, deriveDiatonicChords, getDiatonicBrightnessSpectrum } from '../theory';

export interface IntervalQuickRow {
  semitones: number;
  label: string;
  nameZh: string;
  nameEn: string;
  consonanceZh: string;
  fretboardShapeZh: string;
}

export const INTERVAL_QUICK_TABLE: readonly IntervalQuickRow[] = [
  ...INTERVAL_TABLE.map((row) => ({
    semitones: row.semitones,
    label: row.label,
    nameZh: row.nameZh,
    nameEn: row.nameEn,
    consonanceZh: row.consonanceZh,
    fretboardShapeZh:
      row.semitones === 0
        ? '同弦同品（或高一弦低 5 品）'
        : row.semitones === 1
          ? '同弦右移 1 品（或高一弦左移 4 品）'
          : row.semitones === 2
            ? '同弦右移 2 品（或高一弦左移 3 品）'
            : row.semitones === 3
              ? '同弦右移 3 品 / 高一弦左移 2 品'
              : row.semitones === 4
                ? '高一弦左移 1 品（3→2 弦为同品！）'
                : row.semitones === 5
                  ? '高一弦同品（3→2 弦右移 1 品）'
                  : row.semitones === 6
                    ? '高一弦右移 1 品（经典斜向三全音）'
                    : row.semitones === 7
                      ? '高一弦右移 2 品（强力和弦 5 度形状）'
                      : row.semitones === 8
                        ? '高一弦右移 3 品 / 跨两弦左移 2 品'
                        : row.semitones === 9
                          ? '跨两弦左移 1 品（多利亚特征音位置）'
                          : row.semitones === 10
                            ? '跨两弦同品（3/2 弦跨弦右移 1 品）'
                            : '跨两弦右移 1 品（大七导音形状）',
  })),
  {
    semitones: 12,
    label: '8ve',
    nameZh: '纯八度',
    nameEn: 'Perfect Octave',
    consonanceZh: '完全协和 · 同音名高八度',
    fretboardShapeZh: '6→4 弦 / 5→3 弦右移 2 品；4→2 弦 / 3→1 弦右移 3 品',
  },
];

export interface ChordScaleMatrixRow {
  chordLabel: string;
  chordQualityId: string;
  functionHintZh: string;
  primaryScaleIds: string[];
  advancedScaleIds: string[];
  targetNotesZh: string;
}

export const CHORD_SCALE_MATRIX: readonly ChordScaleMatrixRow[] = [
  {
    chordLabel: 'Maj (大三和弦)',
    chordQualityId: 'major',
    functionHintZh: '大调主/下属/属核心稳定和声',
    primaryScaleIds: ['ionian', 'major-pentatonic'],
    advancedScaleIds: ['lydian', 'mixolydian'],
    targetNotesZh: '1, 3, 5（加入 9 音更清亮）',
  },
  {
    chordLabel: 'm (小三和弦)',
    chordQualityId: 'minor',
    functionHintZh: '小调主和弦或大调关系小调',
    primaryScaleIds: ['aeolian', 'minor-pentatonic'],
    advancedScaleIds: ['dorian', 'harmonic-minor', 'hirajoshi'],
    targetNotesZh: '1, b3, 5（Dorian 强调 6 音，Aeolian 强调 b6）',
  },
  {
    chordLabel: '5 (强力和弦)',
    chordQualityId: '5',
    functionHintZh: '中性无三音，摇滚与金属失真万能底座',
    primaryScaleIds: ['minor-pentatonic', 'minor-blues', 'aeolian'],
    advancedScaleIds: ['phrygian', 'phrygian-dominant'],
    targetNotesZh: '1, 5（视段落情绪自由选择小三或大三）',
  },
  {
    chordLabel: 'Maj7 (大七和弦)',
    chordQualityId: 'maj7',
    functionHintZh: '大调 I / IV 级，都市爵士与流行抒情',
    primaryScaleIds: ['ionian', 'lydian'],
    advancedScaleIds: ['major-bebop', 'major-pentatonic'],
    targetNotesZh: '3, 7（避开纯 4 度长停留，#4 利底亚极顺耳）',
  },
  {
    chordLabel: 'm7 (小七和弦)',
    chordQualityId: 'm7',
    functionHintZh: '大调 ii / vi 级或 Funk/Jazz 小调主和弦',
    primaryScaleIds: ['dorian', 'minor-pentatonic'],
    advancedScaleIds: ['aeolian', 'minor-bebop', 'phrygian'],
    targetNotesZh: 'b3, b7, 9, 6（Dorian 大六度最具现代感）',
  },
  {
    chordLabel: '7 (属七和弦)',
    chordQualityId: '7',
    functionHintZh: 'V7 解决推力或 12 小节布鲁斯主干',
    primaryScaleIds: ['mixolydian', 'minor-blues', 'major-blues'],
    advancedScaleIds: ['dominant-bebop', 'lydian-dominant', 'altered'],
    targetNotesZh: '3, b7（三全音骨架决定解决张力）',
  },
  {
    chordLabel: 'm7b5 (半减七)',
    chordQualityId: 'm7b5',
    functionHintZh: '小调 iiø7 或大调 viiø7 过渡和弦',
    primaryScaleIds: ['locrian'],
    advancedScaleIds: ['melodic-minor'],
    targetNotesZh: 'b3, b5, b7（突出减五度幽暗色彩）',
  },
  {
    chordLabel: 'dim7 (减七和弦)',
    chordQualityId: 'dim7',
    functionHintZh: '对称戏剧经过与和声小调 vii°7',
    primaryScaleIds: ['diminished-wh', 'harmonic-minor'],
    advancedScaleIds: ['diminished-hw'],
    targetNotesZh: '1, b3, b5, bb7（每 3 品完全对称移位）',
  },
  {
    chordLabel: '7#9 / 7b9 (变化属七)',
    chordQualityId: '7sharp9',
    functionHintZh: '高张力属和弦、Hendrix 摇滚与爵士解决',
    primaryScaleIds: ['altered', 'diminished-hw'],
    advancedScaleIds: ['phrygian-dominant', 'minor-blues'],
    targetNotesZh: '3, b7 + #9/b9（强拍解决回目标和弦三音）',
  },
];

export const MODE_SPECTRUM_STEP_CHANGE_ZH: Record<string, string> = {
  lydian: '基准最亮（含 #4）',
  ionian: '#4 → 4（降第四音）',
  mixolydian: '7 → b7（降第七音）',
  dorian: '3 → b3（降第三音，进入小调）',
  aeolian: '6 → b6（降第六音）',
  phrygian: '2 → b2（降第二音）',
  locrian: '5 → b5（降第五音，最暗）',
};

export function getTwelveKeysReference() {
  return CIRCLE_OF_FIFTHS.map((entry) => ({
    entry,
    diatonic: deriveDiatonicChords(entry.majorRoot, 'major'),
  }));
}

export function getModeBrightnessReference() {
  return getDiatonicBrightnessSpectrum().map((scale) => ({
    scale,
    stepChangeZh: MODE_SPECTRUM_STEP_CHANGE_ZH[scale.id] ?? '',
  }));
}
