import { degreeToIntervalLabel, resolveIntervalRole } from './intervals';
import { createNote, normalizePitchClass, spellIntervals } from './notes';
import type {
  FretNode,
  NoteSpelling,
  PitchClass,
  ScaleDefinition,
  ScaleFamilyId,
  ScaleFamilyInfo,
  ScaleNote,
  TuningConfig,
} from './types';

export const SCALE_FAMILIES: readonly ScaleFamilyInfo[] = [
  {
    id: 'pentatonic-blues',
    nameZh: '五声与布鲁斯家族',
    nameEn: 'Pentatonic & Blues',
    summaryZh: '电吉他最核心的即兴安全框，蓝调音带来强烈张力与人声般的推弦表现力。',
  },
  {
    id: 'diatonic-modes',
    nameZh: '自然大小调与七大教会调式',
    nameEn: 'Diatonic & Church Modes',
    summaryZh: '按明暗光谱从最亮 Lydian (#4) 排列至最暗 Locrian (b2/b5)，塑造截然不同的调式氛围。',
  },
  {
    id: 'minor-variations',
    nameZh: '小调变化家族',
    nameEn: 'Minor Variations',
    summaryZh: '和声小调、旋律小调及其现代融合/爵士派生调式，提供导音解决与高张力属和弦色彩。',
  },
  {
    id: 'symmetric-jazz',
    nameZh: '对称与爵士进阶家族',
    nameEn: 'Symmetric & Jazz',
    summaryZh: '对称音程移位规律与 8 音 Bebop 经过音对齐，专为属和弦高张力与现代融合乐句打造。',
  },
  {
    id: 'exotic-heavy',
    nameZh: '异域与重型特色家族',
    nameEn: 'Exotic & Heavy',
    summaryZh: '增二度与东方五声结构，兼具金属、新古典速弹与世界音乐辨识度。',
  },
];

export const SCALES: readonly ScaleDefinition[] = [
  // 1. Pentatonic & Blues
  {
    id: 'minor-pentatonic',
    familyId: 'pentatonic-blues',
    nameEn: 'Minor Pentatonic',
    nameZh: '小调五声音阶',
    intervals: [0, 3, 5, 7, 10],
    degreeLabels: ['1', 'b3', '4', '5', 'b7'],
    characteristicSemitones: [3, 10],
    formulaText: '1 - b3 - 4 - 5 - b7',
    moodZh: '直白有力、百搭硬朗，摇滚与布鲁斯电吉他即兴第一语言',
    suitableChords: ['m', 'm7', '5', '7'],
    styleIds: ['blues', 'rock', 'metal', 'funk-neosoul'],
  },
  {
    id: 'major-pentatonic',
    familyId: 'pentatonic-blues',
    nameEn: 'Major Pentatonic',
    nameZh: '大调五声音阶',
    intervals: [0, 2, 4, 7, 9],
    degreeLabels: ['1', '2', '3', '5', '6'],
    characteristicSemitones: [4, 9],
    formulaText: '1 - 2 - 3 - 5 - 6',
    moodZh: '阳光开阔、甜美歌唱感，乡村、经典摇滚与流行必备',
    suitableChords: ['Maj', 'Maj7', '6', 'add9', '7'],
    styleIds: ['blues', 'rock', 'pop-indie', 'funk-neosoul'],
  },
  {
    id: 'minor-blues',
    familyId: 'pentatonic-blues',
    nameEn: 'Minor Blues',
    nameZh: '小调布鲁斯音阶',
    intervals: [0, 3, 5, 6, 7, 10],
    degreeLabels: ['1', 'b3', '4', 'b5', '5', 'b7'],
    characteristicSemitones: [6],
    formulaText: '1 - b3 - 4 - b5 - 5 - b7',
    moodZh: '蓝调降五音（Blue Note）注入标志性微张力与粗粝律动',
    suitableChords: ['7', 'm7', '5', '7#9'],
    styleIds: ['blues', 'rock', 'metal'],
  },
  {
    id: 'major-blues',
    familyId: 'pentatonic-blues',
    nameEn: 'Major Blues',
    nameZh: '大调布鲁斯音阶',
    intervals: [0, 2, 3, 4, 7, 9],
    degreeLabels: ['1', '2', 'b3', '3', '5', '6'],
    characteristicSemitones: [3],
    formulaText: '1 - 2 - b3 - 3 - 5 - 6',
    moodZh: '小三度滑向大三度的俏皮律动，经典芝加哥布鲁斯与灵魂乐灵魂',
    suitableChords: ['Maj', '7', '6', '9'],
    styleIds: ['blues', 'funk-neosoul', 'rock'],
  },

  // 2. Diatonic & Church Modes (ordered or ranked by brightness 1..7)
  {
    id: 'lydian',
    familyId: 'diatonic-modes',
    nameEn: 'Lydian Mode',
    nameZh: '利底亚调式',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    degreeLabels: ['1', '2', '3', '#4', '5', '6', '7'],
    characteristicSemitones: [6],
    brightnessRank: 1,
    formulaText: '1 - 2 - 3 - #4 - 5 - 6 - 7',
    moodZh: '最明亮的教会调式，升四度带来悬浮、科幻、史诗电影感（Steve Vai / Joe Satriani 招牌）',
    suitableChords: ['Maj7', 'Maj9', 'add9', 'Maj'],
    styleIds: ['rock', 'pop-indie', 'jazz-fusion'],
  },
  {
    id: 'ionian',
    familyId: 'diatonic-modes',
    nameEn: 'Ionian (Major)',
    nameZh: '伊奥尼亚（自然大调）',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degreeLabels: ['1', '2', '3', '4', '5', '6', '7'],
    characteristicSemitones: [4, 11],
    brightnessRank: 2,
    formulaText: '1 - 2 - 3 - 4 - 5 - 6 - 7',
    moodZh: '西方调性音乐基准，明亮稳定、积极圆满',
    suitableChords: ['Maj', 'Maj7', 'add9', '6'],
    styleIds: ['pop-indie', 'rock'],
  },
  {
    id: 'mixolydian',
    familyId: 'diatonic-modes',
    nameEn: 'Mixolydian Mode',
    nameZh: '混合利底亚调式',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degreeLabels: ['1', '2', '3', '4', '5', '6', 'b7'],
    characteristicSemitones: [10],
    brightnessRank: 3,
    formulaText: '1 - 2 - 3 - 4 - 5 - 6 - b7',
    moodZh: '大调的明朗叠加降七音的摇滚不羁感，属七和弦与经典摇滚 Riff 黄金音阶',
    suitableChords: ['7', '9', '13', '7sus4'],
    styleIds: ['rock', 'blues', 'funk-neosoul'],
  },
  {
    id: 'dorian',
    familyId: 'diatonic-modes',
    nameEn: 'Dorian Mode',
    nameZh: '多利亚调式',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degreeLabels: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    characteristicSemitones: [9],
    brightnessRank: 4,
    formulaText: '1 - 2 - b3 - 4 - 5 - 6 - b7',
    moodZh: '明暗平衡的现代小调，大六度注入律动与希望感，Funk、Fusion 与 Carlos Santana 核心色彩',
    suitableChords: ['m7', 'm9', 'm6', 'm'],
    styleIds: ['funk-neosoul', 'jazz-fusion', 'rock', 'blues'],
  },
  {
    id: 'aeolian',
    familyId: 'diatonic-modes',
    nameEn: 'Aeolian (Natural Minor)',
    nameZh: '爱奥利亚（自然小调）',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degreeLabels: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    characteristicSemitones: [8],
    brightnessRank: 5,
    formulaText: '1 - 2 - b3 - 4 - 5 - b6 - b7',
    moodZh: '深沉抒情、史诗悲壮，降六度奠定经典摇滚与金属小调氛围',
    suitableChords: ['m', 'm7', '5'],
    styleIds: ['rock', 'metal', 'pop-indie'],
  },
  {
    id: 'phrygian',
    familyId: 'diatonic-modes',
    nameEn: 'Phrygian Mode',
    nameZh: '弗里吉亚调式',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    degreeLabels: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    characteristicSemitones: [1],
    brightnessRank: 6,
    formulaText: '1 - b2 - b3 - 4 - 5 - b6 - b7',
    moodZh: '降二度半音压迫感，西班牙弗拉门戈与激流/重金属 Riff 杀手锏',
    suitableChords: ['m', 'm7', '5'],
    styleIds: ['metal', 'rock'],
  },
  {
    id: 'locrian',
    familyId: 'diatonic-modes',
    nameEn: 'Locrian Mode',
    nameZh: '洛克里亚调式',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    degreeLabels: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
    characteristicSemitones: [1, 6],
    brightnessRank: 7,
    formulaText: '1 - b2 - b3 - 4 - b5 - b6 - b7',
    moodZh: '最暗沉不稳定的教会调式，缺乏纯五度支撑，专配半减七和弦与极端金属张力段落',
    suitableChords: ['m7b5', 'dim'],
    styleIds: ['metal', 'jazz-fusion'],
  },

  // 3. Minor Variations
  {
    id: 'harmonic-minor',
    familyId: 'minor-variations',
    nameEn: 'Harmonic Minor',
    nameZh: '和声小调',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degreeLabels: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    characteristicSemitones: [8, 11],
    formulaText: '1 - 2 - b3 - 4 - 5 - b6 - 7',
    moodZh: 'b6 到 7 的增二度戏剧张力与强烈导音解决，新古典速弹（Yngwie）与古典金属标配',
    suitableChords: ['m', 'm(maj7)', 'dim7', '7b9'],
    styleIds: ['metal', 'jazz-fusion'],
  },
  {
    id: 'melodic-minor',
    familyId: 'minor-variations',
    nameEn: 'Melodic Minor (Jazz)',
    nameZh: '旋律小调（爵士上行）',
    intervals: [0, 2, 3, 5, 7, 9, 11],
    degreeLabels: ['1', '2', 'b3', '4', '5', '6', '7'],
    characteristicSemitones: [3, 9, 11],
    formulaText: '1 - 2 - b3 - 4 - 5 - 6 - 7',
    moodZh: '小三度配大六大七，摩登神秘、悬疑精致，现代爵士与融合乐母音阶',
    suitableChords: ['m(maj7)', 'm6', 'm9'],
    styleIds: ['jazz-fusion'],
  },
  {
    id: 'lydian-dominant',
    familyId: 'minor-variations',
    nameEn: 'Lydian Dominant',
    nameZh: '利底亚属音阶',
    intervals: [0, 2, 4, 6, 7, 9, 10],
    degreeLabels: ['1', '2', '3', '#4', '5', '6', 'b7'],
    characteristicSemitones: [6, 10],
    formulaText: '1 - 2 - 3 - #4 - 5 - 6 - b7',
    moodZh: '旋律小调第四调式，#4 与 b7 并存，三全音替代与现代 Fusion 属七和弦利器',
    suitableChords: ['7', '9', '13'],
    styleIds: ['jazz-fusion', 'funk-neosoul'],
  },
  {
    id: 'altered',
    familyId: 'minor-variations',
    nameEn: 'Altered (Super Locrian)',
    nameZh: '变化音阶（超级洛克里亚）',
    intervals: [0, 1, 3, 4, 6, 8, 10],
    degreeLabels: ['1', 'b2', '#2', '3', 'b5', '#5', 'b7'],
    characteristicSemitones: [1, 3, 6, 8],
    formulaText: '1 - b9 - #9 - 3 - b5 - #5 - b7',
    moodZh: '集齐全部属和弦变化延伸音（b9/#9/b5/#5），在 V7 → I 解决前释放极致爵士张力',
    suitableChords: ['7#9', '7b9', '7'],
    styleIds: ['jazz-fusion'],
  },

  // 4. Symmetric & Jazz
  {
    id: 'diminished-hw',
    familyId: 'symmetric-jazz',
    nameEn: 'Half-Whole Diminished',
    nameZh: '半全减音阶（属减）',
    intervals: [0, 1, 3, 4, 6, 7, 9, 10],
    degreeLabels: ['1', 'b2', '#2', '3', '#4', '5', '6', 'b7'],
    characteristicSemitones: [1, 3, 6],
    formulaText: '1 - b9 - #9 - 3 - #11 - 5 - 13 - b7',
    moodZh: '每 3 品对称循环的 8 音音阶，完美包裹 7b9 / 7#9 / 13b9 属和弦张力',
    suitableChords: ['7b9', '7#9', '7', '13'],
    styleIds: ['jazz-fusion', 'metal'],
  },
  {
    id: 'diminished-wh',
    familyId: 'symmetric-jazz',
    nameEn: 'Whole-Half Diminished',
    nameZh: '全半减音阶',
    intervals: [0, 2, 3, 5, 6, 8, 9, 11],
    degreeLabels: ['1', '2', 'b3', '4', 'b5', 'b6', '6', '7'],
    characteristicSemitones: [6, 9],
    formulaText: '1 - 2 - b3 - 4 - b5 - b6 - bb7 - 7',
    moodZh: '对称悬疑、紧张诡谲，减七和弦（dim7）经过与金属过渡乐句专用',
    suitableChords: ['dim7', 'dim'],
    styleIds: ['jazz-fusion', 'metal'],
  },
  {
    id: 'whole-tone',
    familyId: 'symmetric-jazz',
    nameEn: 'Whole Tone',
    nameZh: '全音阶',
    intervals: [0, 2, 4, 6, 8, 10],
    degreeLabels: ['1', '2', '3', '#4', '#5', 'b7'],
    characteristicSemitones: [6, 8],
    formulaText: '1 - 2 - 3 - #4 - #5 - b7',
    moodZh: '全由大二度构成的无重力梦幻漂浮感，增三和弦与 7#5 属和弦特效音阶',
    suitableChords: ['aug', '7'],
    styleIds: ['jazz-fusion'],
  },
  {
    id: 'dominant-bebop',
    familyId: 'symmetric-jazz',
    nameEn: 'Dominant Bebop',
    nameZh: '属调比波普音阶',
    intervals: [0, 2, 4, 5, 7, 9, 10, 11],
    degreeLabels: ['1', '2', '3', '4', '5', '6', 'b7', '7'],
    characteristicSemitones: [10, 11],
    formulaText: '1 - 2 - 3 - 4 - 5 - 6 - b7 - 7',
    moodZh: '在 Mixolydian 加入大七经过音，令八分音符长线条的和弦内音天然对齐正拍',
    suitableChords: ['7', '9', '13'],
    styleIds: ['jazz-fusion', 'blues'],
  },
  {
    id: 'major-bebop',
    familyId: 'symmetric-jazz',
    nameEn: 'Major Bebop',
    nameZh: '大调比波普音阶',
    intervals: [0, 2, 4, 5, 7, 8, 9, 11],
    degreeLabels: ['1', '2', '3', '4', '5', '#5', '6', '7'],
    characteristicSemitones: [8],
    formulaText: '1 - 2 - 3 - 4 - 5 - #5 - 6 - 7',
    moodZh: '大调音阶嵌入 #5 经过音，丝滑衔接经典摇摆爵士大六与大七和声线条',
    suitableChords: ['Maj7', '6', 'Maj9'],
    styleIds: ['jazz-fusion'],
  },
  {
    id: 'minor-bebop',
    familyId: 'symmetric-jazz',
    nameEn: 'Minor (Dorian) Bebop',
    nameZh: '小调比波普音阶',
    intervals: [0, 2, 3, 4, 5, 7, 9, 10],
    degreeLabels: ['1', '2', 'b3', '3', '4', '5', '6', 'b7'],
    characteristicSemitones: [4, 9],
    formulaText: '1 - 2 - b3 - 3 - 4 - 5 - 6 - b7',
    moodZh: '多利亚中加入大三经过音，轻松驾驭 ii-V-I 中的小七和弦流畅线条',
    suitableChords: ['m7', 'm9', 'm6'],
    styleIds: ['jazz-fusion', 'funk-neosoul'],
  },

  // 5. Exotic & Heavy
  {
    id: 'phrygian-dominant',
    familyId: 'exotic-heavy',
    nameEn: 'Phrygian Dominant',
    nameZh: '弗里吉亚属音阶',
    intervals: [0, 1, 4, 5, 7, 8, 10],
    degreeLabels: ['1', 'b2', '3', '4', '5', 'b6', 'b7'],
    characteristicSemitones: [1, 4],
    formulaText: '1 - b2 - 3 - 4 - 5 - b6 - b7',
    moodZh: '和声小调第五调式，b2 到 3 的增二度浓烈中东/弗拉门戈与重金属史诗色彩',
    suitableChords: ['7', '7b9', 'Maj', '5'],
    styleIds: ['metal', 'rock'],
  },
  {
    id: 'hungarian-minor',
    familyId: 'exotic-heavy',
    nameEn: 'Hungarian Minor',
    nameZh: '匈牙利小调（吉普赛小调）',
    intervals: [0, 2, 3, 6, 7, 8, 11],
    degreeLabels: ['1', '2', 'b3', '#4', '5', 'b6', '7'],
    characteristicSemitones: [6, 11],
    formulaText: '1 - 2 - b3 - #4 - 5 - b6 - 7',
    moodZh: '双增二度（b3-#4 与 b6-7），极富哥特神秘与前卫金属戏剧张力',
    suitableChords: ['m', 'm(maj7)', '5'],
    styleIds: ['metal'],
  },
  {
    id: 'hirajoshi',
    familyId: 'exotic-heavy',
    nameEn: 'Hirajoshi',
    nameZh: '平调子（日式五声）',
    intervals: [0, 2, 3, 7, 8],
    degreeLabels: ['1', '2', 'b3', '5', 'b6'],
    characteristicSemitones: [3, 8],
    formulaText: '1 - 2 - b3 - 5 - b6',
    moodZh: '日本传统筝曲五声音阶，冷冽空灵，极适合电吉他宽跨度琶音与前卫摇滚',
    suitableChords: ['m', '5', 'sus2'],
    styleIds: ['metal', 'rock', 'pop-indie'],
  },
  {
    id: 'double-harmonic-major',
    familyId: 'exotic-heavy',
    nameEn: 'Double Harmonic Major',
    nameZh: '双和声大调（拜占庭音阶）',
    intervals: [0, 1, 4, 5, 7, 8, 11],
    degreeLabels: ['1', 'b2', '3', '4', '5', 'b6', '7'],
    characteristicSemitones: [1, 8, 11],
    formulaText: '1 - b2 - 3 - 4 - 5 - b6 - 7',
    moodZh: '对称双增二度，浓烈沙漠与拜占庭异域风情（《Misirlou》标志音阶）',
    suitableChords: ['Maj', 'Maj7', '5'],
    styleIds: ['metal', 'rock'],
  },
];

export function getScaleById(id: string): ScaleDefinition {
  return SCALES.find((s) => s.id === id) ?? SCALES[0];
}

export function getScalesByFamily(familyId: ScaleFamilyId): ScaleDefinition[] {
  return SCALES.filter((s) => s.familyId === familyId);
}

/** Seven church modes sorted brightest (1: Lydian) to darkest (7: Locrian) */
export function getDiatonicBrightnessSpectrum(): ScaleDefinition[] {
  return SCALES.filter((s) => typeof s.brightnessRank === 'number').sort(
    (a, b) => (a.brightnessRank ?? 99) - (b.brightnessRank ?? 99),
  );
}

export function buildScaleContext(
  root: PitchClass,
  scale: ScaleDefinition,
  rootSpellingOverride?: NoteSpelling,
): {
  rootSpelling: NoteSpelling;
  notes: ScaleNote[];
  pcToScaleNote: Map<PitchClass, ScaleNote>;
  spellingMap: Map<PitchClass, NoteSpelling>;
} {
  const { rootSpelling, spellings } = spellIntervals(
    root,
    scale.intervals,
    scale.degreeLabels,
    rootSpellingOverride,
  );
  const charSet = new Set(scale.characteristicSemitones);
  const notes: ScaleNote[] = [];
  const pcToScaleNote = new Map<PitchClass, ScaleNote>();
  const spellingMap = new Map<PitchClass, NoteSpelling>();

  for (let i = 0; i < scale.intervals.length; i++) {
    const semitones = scale.intervals[i];
    const pc = normalizePitchClass(root + semitones);
    const degreeLabel = scale.degreeLabels[i];
    const isCharacteristic = charSet.has(semitones);
    const role = resolveIntervalRole(semitones, degreeLabel, isCharacteristic);
    const note: ScaleNote = {
      pitchClass: pc,
      semitones,
      degreeLabel,
      intervalLabel: degreeToIntervalLabel(degreeLabel, semitones),
      spelling: spellings[i],
      role,
      isCharacteristic,
    };
    notes.push(note);
    pcToScaleNote.set(pc, note);
    spellingMap.set(pc, spellings[i]);
  }

  return { rootSpelling, notes, pcToScaleNote, spellingMap };
}

/**
 * Compute all scale FretNodes across the entire fretboard for any TuningConfig.
 */
export function computeScaleFretNodes(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  root: PitchClass,
  scale: ScaleDefinition,
): FretNode[] {
  const { pcToScaleNote } = buildScaleContext(root, scale);
  const nodes: FretNode[] = [];

  for (let stringIndex = 0; stringIndex < tuning.openStringMidi.length; stringIndex++) {
    const openMidi = tuning.openStringMidi[stringIndex];
    for (let fret = 0; fret <= fretCount; fret++) {
      const midi = openMidi + fret;
      const pc = normalizePitchClass(midi);
      const scaleNote = pcToScaleNote.get(pc);
      if (scaleNote) {
        nodes.push({
          stringIndex,
          fret,
          note: createNote(midi, scaleNote.spelling),
          semitonesFromRoot: scaleNote.semitones,
          intervalLabel: scaleNote.intervalLabel,
          degreeLabel: scaleNote.degreeLabel,
          role: scaleNote.role,
          isCharacteristic: scaleNote.isCharacteristic,
        });
      }
    }
  }

  return nodes;
}
