import type { PitchClass } from '../theory';

export type GuitarTechnique =
  | 'pick'
  | 'bend-half'
  | 'bend-full'
  | 'slide'
  | 'hammer-on'
  | 'pull-off'
  | 'palm-mute'
  | 'vibrato'
  | 'double-stop';

export interface LickNote {
  stringIndex: number; // 0 = 6th string, 5 = 1st string
  fret: number;
  technique?: GuitarTechnique;
}

export interface LickEvent {
  beatOffset: number;
  durationBeats: number;
  notes: LickNote[];
  annotationZh?: string;
}

export interface StyleTonePreset {
  mode: 'clean' | 'overdrive';
  gain: number;
  tone: number;
  reverb: number;
  delay: number;
}

export interface StyleLick {
  id: string;
  styleId: 'blues' | 'rock' | 'metal' | 'funk-neosoul' | 'jazz-fusion' | 'pop-indie';
  titleZh: string;
  titleEn: string;
  tuningId: string;
  keyRoot: PitchClass;
  scaleId: string;
  bpm: number;
  timeSignature: '4/4' | '12/8';
  tonePreset: StyleTonePreset;
  descriptionZh: string;
  events: LickEvent[];
}

export function techniqueToTabSymbol(tech?: GuitarTechnique): string {
  switch (tech) {
    case 'bend-full':
      return 'b';
    case 'bend-half':
      return '½b';
    case 'hammer-on':
      return 'h';
    case 'pull-off':
      return 'p';
    case 'slide':
      return '/';
    case 'palm-mute':
      return 'PM';
    case 'vibrato':
      return '~';
    case 'double-stop':
      return 'DS';
    default:
      return '';
  }
}

export const STYLE_LICKS: readonly StyleLick[] = [
  // 1. Blues (2 licks)
  {
    id: 'blues-bb-bend',
    styleId: 'blues',
    titleZh: 'A 小调布鲁斯经典推弦乐句',
    titleEn: 'Classic A Minor Blues Box-1 Bend',
    tuningId: 'standard-e',
    keyRoot: 9,
    scaleId: 'minor-blues',
    bpm: 92,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.42, tone: 0.62, reverb: 0.32, delay: 0.12 },
    descriptionZh: '5 品五声第一把位起手，利用蓝调降五音（Eb）过渡并在 3 弦 7 品全音推弦至 E，落回根音 A 揉弦收尾。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 5, technique: 'pick' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 7, technique: 'hammer-on' }], annotationZh: '击弦进入根音 A' },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'pick' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'bend-full' }], annotationZh: '全音推弦 D→E' },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 5, technique: 'pick' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 8, technique: 'pull-off' }], annotationZh: '蓝调音 Eb 勾弦' },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'pull-off' }] },
      { beatOffset: 3.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'pick' }] },
      { beatOffset: 4.0, durationBeats: 1.5, notes: [{ stringIndex: 2, fret: 7, technique: 'vibrato' }], annotationZh: '稳定落回根音 A' },
    ],
  },
  {
    id: 'blues-double-stop-turnaround',
    styleId: 'blues',
    titleZh: '芝加哥双音滑弦收尾句',
    titleEn: 'Chicago Double-Stop Turnaround',
    tuningId: 'standard-e',
    keyRoot: 9,
    scaleId: 'major-blues',
    bpm: 96,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.36, tone: 0.65, reverb: 0.28, delay: 0.1 },
    descriptionZh: '混合小三度到大三度的经典双音滑弦（Double-Stop），展现浓烈芝加哥电布鲁斯对话感。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'double-stop' }, { stringIndex: 4, fret: 5, technique: 'double-stop' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 6, technique: 'slide' }, { stringIndex: 4, fret: 5, technique: 'pick' }], annotationZh: '小三度滑向大三度 C#!' },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 7, technique: 'pick' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'hammer-on' }] },
      { beatOffset: 2.0, durationBeats: 0.75, notes: [{ stringIndex: 4, fret: 8, technique: 'bend-half' }], annotationZh: '微推蓝调张力' },
      { beatOffset: 2.75, durationBeats: 0.75, notes: [{ stringIndex: 4, fret: 5, technique: 'pick' }] },
      { beatOffset: 3.5, durationBeats: 1.5, notes: [{ stringIndex: 2, fret: 7, technique: 'vibrato' }, { stringIndex: 3, fret: 6, technique: 'pick' }] },
    ],
  },

  // 2. Classic / Hard Rock (2 licks)
  {
    id: 'rock-dropd-riff',
    styleId: 'rock',
    titleZh: 'Drop D 经典硬摇滚开放弦 Riff',
    titleEn: 'Drop D Hard Rock Power Riff',
    tuningId: 'drop-d',
    keyRoot: 2,
    scaleId: 'minor-pentatonic',
    bpm: 122,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.68, tone: 0.66, reverb: 0.24, delay: 0.14 },
    descriptionZh: '利用 Drop D 一指强力和弦与低音空弦闷音（PM）交替，构建极具冲击力的硬摇滚主歌 Riff。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }, { stringIndex: 1, fret: 0, technique: 'palm-mute' }], annotationZh: '一指 D5 闷音' },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 3, technique: 'pick' }, { stringIndex: 1, fret: 3, technique: 'pick' }], annotationZh: 'F5 重音切分' },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 5, technique: 'slide' }, { stringIndex: 1, fret: 5, technique: 'slide' }], annotationZh: '滑至 G5' },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 3, technique: 'pull-off' }] },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 0, technique: 'pick' }] },
      { beatOffset: 3.5, durationBeats: 1.0, notes: [{ stringIndex: 0, fret: 0, technique: 'pick' }, { stringIndex: 1, fret: 0, technique: 'pick' }, { stringIndex: 2, fret: 0, technique: 'pick' }] },
    ],
  },
  {
    id: 'rock-mixolydian-climb',
    styleId: 'rock',
    titleZh: 'A 混合利底亚热力连复 Solo 句',
    titleEn: 'A Mixolydian Stadium Lead Lick',
    tuningId: 'standard-e',
    keyRoot: 9,
    scaleId: 'mixolydian',
    bpm: 124,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.72, tone: 0.72, reverb: 0.34, delay: 0.25 },
    descriptionZh: '高把位大三度 C# 与降七度 G 交织，连贯击勾弦后高音区全音推弦引爆经典体育场摇滚高潮。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 9, technique: 'slide' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 11, technique: 'hammer-on' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 10, technique: 'pick' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 12, technique: 'hammer-on' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 10, technique: 'pick' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 12, technique: 'hammer-on' }] },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 10, technique: 'pull-off' }] },
      { beatOffset: 3.5, durationBeats: 1.25, notes: [{ stringIndex: 4, fret: 12, technique: 'bend-full' }], annotationZh: '全音推弦 B→C#' },
    ],
  },

  // 3. Heavy / Modern Metal (2 licks)
  {
    id: 'metal-phrygian-pedal',
    styleId: 'metal',
    titleZh: 'E 弗里吉亚属低音踏板金属 Riff',
    titleEn: 'E Phrygian Dominant Pedal Riff',
    tuningId: 'standard-e',
    keyRoot: 4,
    scaleId: 'phrygian-dominant',
    bpm: 136,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.88, tone: 0.76, reverb: 0.18, delay: 0.1 },
    descriptionZh: '6 弦空弦 E 手掌闷音踏板（Pedal Tone）穿插 b2(F) 与 3(G#) 增二度跳跃，呈现紧凑凶狠的激流金属压迫感。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }], annotationZh: '低音闷音踏板' },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 1, technique: 'pick' }], annotationZh: 'b2 半音压迫' },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 4, technique: 'pick' }], annotationZh: '增二度跳跃至 G#' },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 5, technique: 'pick' }] },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 4, technique: 'pull-off' }] },
      { beatOffset: 3.5, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 1, technique: 'pull-off' }] },
      { beatOffset: 4.0, durationBeats: 1.0, notes: [{ stringIndex: 0, fret: 0, technique: 'palm-mute' }, { stringIndex: 1, fret: 2, technique: 'palm-mute' }] },
    ],
  },
  {
    id: 'metal-neoclassical-harmonic',
    styleId: 'metal',
    titleZh: '和声小调新古典下行速弹模进',
    titleEn: 'Neoclassical Harmonic Minor Run',
    tuningId: 'standard-e',
    keyRoot: 9,
    scaleId: 'harmonic-minor',
    bpm: 132,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.85, tone: 0.78, reverb: 0.28, delay: 0.24 },
    descriptionZh: '高音 1 弦至 2 弦以 3NPS 思路急速勾弦下行，突出导音 G# 到根音 A 的强烈古典戏剧张力。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 17, technique: 'pick' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 16, technique: 'pull-off' }], annotationZh: '和声小调导音 G#' },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 13, technique: 'pull-off' }], annotationZh: 'b6(F) 增二度落差' },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 12, technique: 'pull-off' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 15, technique: 'pick' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 13, technique: 'pull-off' }] },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 12, technique: 'pull-off' }] },
      { beatOffset: 3.5, durationBeats: 1.25, notes: [{ stringIndex: 3, fret: 14, technique: 'vibrato' }], annotationZh: '稳落根音 A' },
    ],
  },

  // 4. Funk / R&B / Neo-Soul (2 licks)
  {
    id: 'funk-dorian-chops',
    styleId: 'funk-neosoul',
    titleZh: 'A 多利亚清音双音滑弦律动',
    titleEn: 'A Dorian Neo-Soul Double-Stop Groove',
    tuningId: 'standard-e',
    keyRoot: 9,
    scaleId: 'dorian',
    bpm: 102,
    timeSignature: '4/4',
    tonePreset: { mode: 'clean', gain: 0.28, tone: 0.78, reverb: 0.26, delay: 0.1 },
    descriptionZh: '高音 2–4 弦透明清音叠加大六度（F#）与九音（B）双音击弦，经典 Neo-Soul 与 R&B 装饰语汇。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'double-stop' }, { stringIndex: 4, fret: 5, technique: 'double-stop' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'hammer-on' }, { stringIndex: 4, fret: 7, technique: 'hammer-on' }], annotationZh: '双音击弦凸显 F# 大六度' },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'pull-off' }, { stringIndex: 4, fret: 5, technique: 'pull-off' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 7, technique: 'pick' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 7, technique: 'slide' }, { stringIndex: 5, fret: 7, technique: 'slide' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 5, technique: 'pick' }, { stringIndex: 5, fret: 5, technique: 'pick' }] },
      { beatOffset: 3.0, durationBeats: 1.0, notes: [{ stringIndex: 2, fret: 7, technique: 'pick' }, { stringIndex: 3, fret: 5, technique: 'pick' }, { stringIndex: 4, fret: 5, technique: 'pick' }] },
    ],
  },
  {
    id: 'funk-9th-stabs',
    styleId: 'funk-neosoul',
    titleZh: 'E9 经典放克高把位切音扫击',
    titleEn: 'E9 Funk Syncopated Chord Stabs',
    tuningId: 'standard-e',
    keyRoot: 4,
    scaleId: 'mixolydian',
    bpm: 108,
    timeSignature: '4/4',
    tonePreset: { mode: 'clean', gain: 0.32, tone: 0.84, reverb: 0.16, delay: 0.08 },
    descriptionZh: '经典 James Brown 风格 E9 高把位短促扫弦与半音滑入切分，强调颗粒感与护弦律动。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 5, technique: 'slide' }, { stringIndex: 3, fret: 6, technique: 'slide' }, { stringIndex: 4, fret: 6, technique: 'slide' }], annotationZh: '半音滑入 E9' },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 6, technique: 'pick' }, { stringIndex: 3, fret: 7, technique: 'pick' }, { stringIndex: 4, fret: 7, technique: 'pick' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 6, technique: 'palm-mute' }, { stringIndex: 3, fret: 7, technique: 'palm-mute' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'pick' }, { stringIndex: 4, fret: 7, technique: 'pick' }, { stringIndex: 5, fret: 7, technique: 'pick' }] },
      { beatOffset: 2.75, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 9, technique: 'hammer-on' }], annotationZh: '13 音点缀' },
      { beatOffset: 3.5, durationBeats: 0.75, notes: [{ stringIndex: 2, fret: 6, technique: 'pick' }, { stringIndex: 3, fret: 7, technique: 'pick' }, { stringIndex: 4, fret: 7, technique: 'pick' }] },
    ],
  },

  // 5. Jazz / Fusion (2 licks)
  {
    id: 'jazz-251-guide',
    styleId: 'jazz-fusion',
    titleZh: 'C 大调 ii-V-I 导向音比波普线条',
    titleEn: 'C Major ii-V-I Bebop Guide-Tone Line',
    tuningId: 'standard-e',
    keyRoot: 0,
    scaleId: 'dominant-bebop',
    bpm: 112,
    timeSignature: '4/4',
    tonePreset: { mode: 'clean', gain: 0.22, tone: 0.42, reverb: 0.34, delay: 0.12 },
    descriptionZh: '经由 Dm7 琶音上行，借 G 属比波普经过音（F#→F）平滑半音解决至 Cmaj7 大三度（E），体现经典爵士声部导向。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 1, fret: 5, technique: 'pick' }], annotationZh: 'Dm7 根音 D' },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 3, technique: 'pick' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 7, technique: 'hammer-on' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 5, technique: 'pick' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'pick' }], annotationZh: '进入 G7 区域' },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 6, technique: 'pick' }], annotationZh: 'G7 小七音 F' },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 5, technique: 'slide' }], annotationZh: '半音解决至 Cmaj7 三音 E!' },
      { beatOffset: 3.5, durationBeats: 1.25, notes: [{ stringIndex: 3, fret: 4, technique: 'vibrato' }], annotationZh: 'Cmaj7 大七音 B 收束' },
    ],
  },
  {
    id: 'jazz-lydian-dom-fusion',
    styleId: 'jazz-fusion',
    titleZh: 'G 利底亚属现代融合跳跃句',
    titleEn: 'G Lydian Dominant Fusion Line',
    tuningId: 'standard-e',
    keyRoot: 7,
    scaleId: 'lydian-dominant',
    bpm: 118,
    timeSignature: '4/4',
    tonePreset: { mode: 'overdrive', gain: 0.45, tone: 0.58, reverb: 0.3, delay: 0.28 },
    descriptionZh: '温暖微过载 Fusion 音色，重点突出 #4(C#) 与 b7(F) 的宽音程连奏线条，展现现代爵士摇滚空间感。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 5, technique: 'pick' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 7, technique: 'hammer-on' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 6, technique: 'pick' }], annotationZh: '#4(C#) 利底亚色彩' },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 7, technique: 'hammer-on' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 6, technique: 'pick' }], annotationZh: 'b7(F) 属七张力' },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 8, technique: 'slide' }] },
      { beatOffset: 3.0, durationBeats: 1.25, notes: [{ stringIndex: 5, fret: 7, technique: 'vibrato' }] },
    ],
  },

  // 6. Pop / Indie (2 licks)
  {
    id: 'pop-add9-arpeggio',
    styleId: 'pop-indie',
    titleZh: 'Cadd9 晶莹延迟空间分解乐句',
    titleEn: 'Shimmering Cadd9 Indie Arpeggio',
    tuningId: 'standard-e',
    keyRoot: 0,
    scaleId: 'ionian',
    bpm: 104,
    timeSignature: '4/4',
    tonePreset: { mode: 'clean', gain: 0.24, tone: 0.76, reverb: 0.52, delay: 0.42 },
    descriptionZh: '结合延迟与宽阔混响，开放弦交错 9 音（D）与大七度（B），营造极具画面感的独立摇滚/流行前奏织体。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 1, fret: 3, technique: 'pick' }] },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 2, fret: 2, technique: 'pick' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 0, technique: 'pick' }] },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 3, technique: 'pick' }], annotationZh: '开放 Cadd9 九音 D' },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 0, technique: 'pick' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 3, technique: 'pull-off' }] },
      { beatOffset: 3.0, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 0, technique: 'pick' }], annotationZh: '大七度 B 泛音感' },
      { beatOffset: 3.5, durationBeats: 1.0, notes: [{ stringIndex: 3, fret: 0, technique: 'pick' }] },
    ],
  },
  {
    id: 'pop-lydian-hook',
    styleId: 'pop-indie',
    titleZh: 'D 开放调弦利底亚氛围主音 Hook',
    titleEn: 'Open D Lydian Ambient Hook',
    tuningId: 'open-d',
    keyRoot: 2,
    scaleId: 'lydian',
    bpm: 98,
    timeSignature: '4/4',
    tonePreset: { mode: 'clean', gain: 0.3, tone: 0.74, reverb: 0.56, delay: 0.45 },
    descriptionZh: '在 Open D 开放调弦下利用共鸣空弦与 #4（G#）高音滑弦，轻松写出电影配乐般清澈史诗的独立摇滚 Hook。',
    events: [
      { beatOffset: 0, durationBeats: 0.5, notes: [{ stringIndex: 0, fret: 0, technique: 'pick' }, { stringIndex: 2, fret: 0, technique: 'pick' }], annotationZh: 'Open D 共鸣低音' },
      { beatOffset: 0.5, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 0, technique: 'pick' }] },
      { beatOffset: 1.0, durationBeats: 0.5, notes: [{ stringIndex: 3, fret: 2, technique: 'hammer-on' }], annotationZh: '击入 #4(G#) 利底亚光晕' },
      { beatOffset: 1.5, durationBeats: 0.5, notes: [{ stringIndex: 4, fret: 0, technique: 'pick' }] },
      { beatOffset: 2.0, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 4, technique: 'slide' }] },
      { beatOffset: 2.5, durationBeats: 0.5, notes: [{ stringIndex: 5, fret: 2, technique: 'pull-off' }] },
      { beatOffset: 3.0, durationBeats: 1.25, notes: [{ stringIndex: 5, fret: 0, technique: 'vibrato' }] },
    ],
  },
];

export function getLickById(id: string): StyleLick {
  return STYLE_LICKS.find((l) => l.id === id) ?? STYLE_LICKS[0];
}

export function getLicksByStyle(styleId: StyleLick['styleId']): StyleLick[] {
  return STYLE_LICKS.filter((l) => l.styleId === styleId);
}
