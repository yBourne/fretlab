import {
  buildProgressionBar,
  normalizePitchClass,
  type HarmonyFunctionType,
  type KeyMode,
  type PitchClass,
  type ProgressionBar,
} from '../theory';

export type DrumGrooveId = 'rock' | 'blues' | 'funk' | 'jazz' | 'metronome';

export interface ProgressionTemplate {
  id: string;
  nameZh: string;
  nameEn: string;
  styleTag: string;
  defaultKeyRoot: PitchClass;
  keyMode: KeyMode;
  defaultBpm: number;
  groove: DrumGrooveId;
  summaryZh: string;
  barsSpec: Array<{
    semitoneOffset: number;
    qualityId: string;
    roman: string;
    fn: HarmonyFunctionType;
    beats: number;
  }>;
}

export const PROGRESSION_TEMPLATES: readonly ProgressionTemplate[] = [
  {
    id: 'pop-axis',
    nameZh: '流行黄金四和弦',
    nameEn: 'Pop Axis (I - V - vi - IV)',
    styleTag: 'Pop / Indie',
    defaultKeyRoot: 0, // C
    keyMode: 'major',
    defaultBpm: 104,
    groove: 'rock',
    summaryZh: '最具传唱度的现代流行与独立摇滚循环，主-属-关系小调-下属丝滑推进。',
    barsSpec: [
      { semitoneOffset: 0, qualityId: 'major', roman: 'I', fn: 'tonic', beats: 4 },
      { semitoneOffset: 7, qualityId: 'major', roman: 'V', fn: 'dominant', beats: 4 },
      { semitoneOffset: 9, qualityId: 'minor', roman: 'vi', fn: 'tonic', beats: 4 },
      { semitoneOffset: 5, qualityId: 'major', roman: 'IV', fn: 'subdominant', beats: 4 },
    ],
  },
  {
    id: 'rock-mixolydian',
    nameZh: '经典摇滚降七级进行',
    nameEn: 'Classic Rock (I - bVII - IV - I)',
    styleTag: 'Classic / Hard Rock',
    defaultKeyRoot: 9, // A
    keyMode: 'major',
    defaultBpm: 118,
    groove: 'rock',
    summaryZh: 'Mixolydian 摇滚灵魂进行（《Sweet Child O’ Mine》式大开大合张力），适合大/小调五声混合即兴。',
    barsSpec: [
      { semitoneOffset: 0, qualityId: 'major', roman: 'I', fn: 'tonic', beats: 4 },
      { semitoneOffset: 10, qualityId: 'major', roman: 'bVII', fn: 'borrowed', beats: 4 },
      { semitoneOffset: 5, qualityId: 'major', roman: 'IV', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 0, qualityId: 'major', roman: 'I', fn: 'tonic', beats: 4 },
    ],
  },
  {
    id: 'blues-12bar',
    nameZh: '标准 12 小节布鲁斯',
    nameEn: '12-Bar Electric Blues',
    styleTag: 'Blues',
    defaultKeyRoot: 9, // A
    keyMode: 'major',
    defaultBpm: 96,
    groove: 'blues',
    summaryZh: '全属七和弦构建的电吉他布鲁斯圣经（I7 - IV7 - V7 Turnaround），练习大小调五声与蓝调音落音。',
    barsSpec: [
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 5, qualityId: '7', roman: 'IV7', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 5, qualityId: '7', roman: 'IV7', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 5, qualityId: '7', roman: 'IV7', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 7, qualityId: '7', roman: 'V7', fn: 'dominant', beats: 4 },
      { semitoneOffset: 5, qualityId: '7', roman: 'IV7', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 0, qualityId: '7', roman: 'I7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 7, qualityId: '7', roman: 'V7', fn: 'dominant', beats: 4 },
    ],
  },
  {
    id: 'metal-andalusian',
    nameZh: '重金属史诗小调进行',
    nameEn: 'Heavy Metal (i - bVI - bVII - V7)',
    styleTag: 'Heavy / Modern Metal',
    defaultKeyRoot: 4, // E
    keyMode: 'harmonic-minor',
    defaultBpm: 132,
    groove: 'rock',
    summaryZh: 'Iron Maiden / 新古典金属核心律动，第 4 小节引入和声小调 V7 导音制造强烈解决张力。',
    barsSpec: [
      { semitoneOffset: 0, qualityId: '5', roman: 'i5', fn: 'tonic', beats: 4 },
      { semitoneOffset: 8, qualityId: '5', roman: 'bVI5', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 10, qualityId: '5', roman: 'bVII5', fn: 'dominant', beats: 4 },
      { semitoneOffset: 7, qualityId: '7flat9', roman: 'V7b9', fn: 'dominant', beats: 4 },
    ],
  },
  {
    id: 'jazz-2516',
    nameZh: '爵士经典 ii-V-I-VI7 循环',
    nameEn: 'Jazz ii7 - V7 - Imaj7 - VI7',
    styleTag: 'Jazz / Fusion',
    defaultKeyRoot: 0, // C
    keyMode: 'major',
    defaultBpm: 112,
    groove: 'jazz',
    summaryZh: '现代爵士与融合乐最核心的声部解决骨架，第 4 小节 VI7 次属和弦自然回推至 ii7。',
    barsSpec: [
      { semitoneOffset: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant', beats: 4 },
      { semitoneOffset: 7, qualityId: '7', roman: 'V7', fn: 'dominant', beats: 4 },
      { semitoneOffset: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 9, qualityId: '7', roman: 'V7/ii', fn: 'secondary-dominant', beats: 4 },
    ],
  },
  {
    id: 'funk-dorian-vamp',
    nameZh: 'Funk 多利亚双和弦律动',
    nameEn: 'Funk Dorian Vamp (i7 - IV9)',
    styleTag: 'Funk / Neo-Soul',
    defaultKeyRoot: 9, // A
    keyMode: 'natural-minor',
    defaultBpm: 102,
    groove: 'funk',
    summaryZh: '大六度特征音（IV9 的大三度）定义多利亚高级律动，绝配十六分音符护弦切音与双音滑弦。',
    barsSpec: [
      { semitoneOffset: 0, qualityId: 'm7', roman: 'i7', fn: 'tonic', beats: 4 },
      { semitoneOffset: 0, qualityId: 'm9', roman: 'i9', fn: 'tonic', beats: 4 },
      { semitoneOffset: 5, qualityId: '9', roman: 'IV9', fn: 'borrowed', beats: 4 },
      { semitoneOffset: 5, qualityId: '7', roman: 'IV7', fn: 'borrowed', beats: 4 },
    ],
  },
];

export function instantiateProgressionTemplate(
  template: ProgressionTemplate,
  keyRoot: PitchClass = template.defaultKeyRoot,
): ProgressionBar[] {
  return template.barsSpec.map((spec, idx) =>
    buildProgressionBar(
      `${template.id}-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      normalizePitchClass(keyRoot + spec.semitoneOffset),
      spec.qualityId,
      spec.roman,
      spec.fn,
      spec.beats,
      keyRoot,
      template.keyMode,
    ),
  );
}

export function getProgressionTemplateById(id: string): ProgressionTemplate {
  return PROGRESSION_TEMPLATES.find((t) => t.id === id) ?? PROGRESSION_TEMPLATES[0];
}
