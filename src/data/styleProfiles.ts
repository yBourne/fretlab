import type { StyleLick, StyleTonePreset } from './styleLicks';

export interface StyleProfile {
  id: StyleLick['styleId'];
  nameEn: string;
  nameZh: string;
  accentHex: string;
  summaryZh: string;
  recommendedTuningIds: string[];
  coreScaleIds: string[];
  typicalProgressions: Array<{ labelZh: string; numerals: string; templateId: string }>;
  signatureTechniquesZh: Array<{ nameZh: string; nameEn: string; tipZh: string }>;
  toneReference: { summaryZh: string; preset: StyleTonePreset };
  lickIds: string[];
  relatedAtlasNodeIds: string[];
}

export const STYLE_PROFILES: readonly StyleProfile[] = [
  {
    id: 'blues',
    nameEn: 'Blues',
    nameZh: '布鲁斯',
    accentHex: '#38BDF8',
    summaryZh: '现代电吉他即兴语汇之源：大小调五声与蓝调降五音（b5）无缝混合，借推弦与揉弦赋予琴弦人声般的呼吸感。',
    recommendedTuningIds: ['standard-e', 'eb-standard'],
    coreScaleIds: ['minor-blues', 'major-blues', 'minor-pentatonic', 'mixolydian'],
    typicalProgressions: [
      { labelZh: '标准 12 小节属七布鲁斯', numerals: 'I7 - IV7 - I7 - V7 - IV7 - I7', templateId: 'blues-12bar' },
    ],
    signatureTechniquesZh: [
      { nameZh: '微推弦 / 全音推弦', nameEn: 'Quarter & Full Bend', tipZh: '小三度微推向大三度制造经典蓝调“哭腔”张力' },
      { nameZh: '双音装饰', nameEn: 'Double-Stop', tipZh: '2/3 弦或 3/4 弦同步击滑，让单音 Solo 瞬间充满和声厚度' },
      { nameZh: '问答乐句', nameEn: 'Call & Response', tipZh: '留白与短动机对话，永远把强拍落点留给和弦三音与根音' },
    ],
    toneReference: {
      summaryZh: '微过载电子管暖音（Edge of Breakup），中等中频与适度弹簧混响，轻弹清脆、重拨微裂。',
      preset: { mode: 'overdrive', gain: 0.4, tone: 0.62, reverb: 0.3, delay: 0.1 },
    },
    lickIds: ['blues-bb-bend', 'blues-double-stop-turnaround'],
    relatedAtlasNodeIds: ['scale-pentatonic-blues', 'harmony-progression', 'style-blues-rock'],
  },
  {
    id: 'rock',
    nameEn: 'Classic / Hard Rock',
    nameZh: '经典与硬摇滚',
    accentHex: '#F43F5E',
    summaryZh: '以强力和弦（Power Chord）与开放低音弦 Riff 为骨架，融合小调五声、Mixolydian 与自然小调，爆发力与旋律记忆点并重。',
    recommendedTuningIds: ['standard-e', 'drop-d', 'eb-standard'],
    coreScaleIds: ['minor-pentatonic', 'mixolydian', 'aeolian', 'major-pentatonic'],
    typicalProgressions: [
      { labelZh: '经典摇滚降七级进行', numerals: 'I - bVII - IV - I', templateId: 'rock-mixolydian' },
      { labelZh: '流行摇滚四和弦', numerals: 'I - V - vi - IV', templateId: 'pop-axis' },
    ],
    signatureTechniquesZh: [
      { nameZh: '强力和弦推进', nameEn: 'Power Chord Chugging', tipZh: '去掉三音只留 1-5-8，高增益失真下依然浑厚不混浊' },
      { nameZh: '切分开放弦 Riff', nameEn: 'Open-String Syncopation', tipZh: '交替拨奏空弦低音与把位双音，强化律动冲击力' },
      { nameZh: '高把位连复推弦', nameEn: 'Unison & Full Bends', tipZh: '12 品以上全音推弦加宽揉弦，拉满副歌与 Solo 情绪' },
    ],
    toneReference: {
      summaryZh: '经典英伦电子管过载（Marshall 系），饱满中频咬合力配少量延迟，兼顾节奏紧致与主音延音。',
      preset: { mode: 'overdrive', gain: 0.68, tone: 0.68, reverb: 0.28, delay: 0.18 },
    },
    lickIds: ['rock-dropd-riff', 'rock-mixolydian-climb'],
    relatedAtlasNodeIds: ['chord-power-sus', 'scale-diatonic-modes', 'style-blues-rock'],
  },
  {
    id: 'metal',
    nameEn: 'Heavy / Modern Metal',
    nameZh: '重金属与现代金属',
    accentHex: '#F59E0B',
    summaryZh: '聚焦降调与 Drop 调弦、紧凑手掌闷音、Phrygian 半音压迫、和声小调增二度戏剧性以及 3NPS 精准速弹衔接。',
    recommendedTuningIds: ['drop-d', 'drop-c-sharp', 'drop-c', 'd-standard'],
    coreScaleIds: ['phrygian', 'phrygian-dominant', 'harmonic-minor', 'aeolian'],
    typicalProgressions: [
      { labelZh: '史诗金属小调进行', numerals: 'i5 - bVI5 - bVII5 - V7b9', templateId: 'metal-andalusian' },
    ],
    signatureTechniquesZh: [
      { nameZh: '手掌闷音踏板', nameEn: 'Palm-Mute Pedal Tone', tipZh: '右手掌缘轻贴琴桥，以 6 弦低音为节奏锚点切分交替' },
      { nameZh: '3NPS 精准交替拨弦', nameEn: '3NPS Alternate Picking', tipZh: '每弦固定三音，实现跨弦高速对称上/下行模进' },
      { nameZh: '三全音与增二度张力', nameEn: 'Tritone & Aug-2nd Riffing', tipZh: '善用 b2、b5 与导音 7 制造压迫感与新古典史诗感' },
    ],
    toneReference: {
      summaryZh: '高增益紧凑现代失真，收紧低频避免浑浊、突出清晰拨片瞬态，节奏干爽、Solo 加短延迟增宽。',
      preset: { mode: 'overdrive', gain: 0.88, tone: 0.76, reverb: 0.18, delay: 0.14 },
    },
    lickIds: ['metal-phrygian-pedal', 'metal-neoclassical-harmonic'],
    relatedAtlasNodeIds: ['scale-minor-variations', 'scale-exotic-heavy', 'fretboard-3nps', 'style-metal-fusion'],
  },
  {
    id: 'funk-neosoul',
    nameEn: 'Funk / R&B / Neo-Soul',
    nameZh: '放克与新灵魂乐',
    accentHex: '#10B981',
    summaryZh: '以十六分音符精密切分律动为核心，善用九和弦、多利亚大六度色彩、清脆双音滑弦与高把位短促扫弦。',
    recommendedTuningIds: ['standard-e'],
    coreScaleIds: ['dorian', 'mixolydian', 'minor-pentatonic', 'major-pentatonic'],
    typicalProgressions: [
      { labelZh: '多利亚双和弦 Funk Vamp', numerals: 'i7 - i9 - IV9 - IV7', templateId: 'funk-dorian-vamp' },
    ],
    signatureTechniquesZh: [
      { nameZh: '护弦切音', nameEn: '16th-Note Scratch Muting', tipZh: '右手恒定十六分摆动，左手轻浮消音制造打击乐般的律动' },
      { nameZh: 'Neo-Soul 双音装饰', nameEn: 'Double-Stop Hammer-on', tipZh: '在小七/大九和弦把位上用 3-4 音双音击勾弦编织流动伴奏' },
      { nameZh: '高把位九和弦点刺', nameEn: 'Upper-Structure 9th Stabs', tipZh: '避开低音弦给贝斯让出频段，专注 1–4 弦清爽和声' },
    ],
    toneReference: {
      summaryZh: '通透清脆的单线圈 Clean 音色（如琴颈+中拾音器二/四档），高频晶莹、动态紧实。',
      preset: { mode: 'clean', gain: 0.28, tone: 0.8, reverb: 0.22, delay: 0.08 },
    },
    lickIds: ['funk-dorian-chops', 'funk-9th-stabs'],
    relatedAtlasNodeIds: ['chord-extended', 'scale-diatonic-modes', 'style-funk-pop'],
  },
  {
    id: 'jazz-fusion',
    nameEn: 'Jazz / Fusion',
    nameZh: '爵士与融合',
    accentHex: '#A855F7',
    summaryZh: '和声与线条的高度艺术：围绕 ii-V-I 骨架运用 Shell / Drop-2 Voicing、导向音（3-7 声部解决）与旋律小调/比波普进阶音阶。',
    recommendedTuningIds: ['standard-e'],
    coreScaleIds: ['dorian', 'dominant-bebop', 'lydian-dominant', 'altered', 'melodic-minor'],
    typicalProgressions: [
      { labelZh: '爵士经典 ii-V-I-VI7', numerals: 'ii7 - V7 - Imaj7 - V7/ii', templateId: 'jazz-2516' },
    ],
    signatureTechniquesZh: [
      { nameZh: 'Shell 3-7 骨架伴奏', nameEn: 'Shell Voicing Comping', tipZh: '省去五音仅保留 R-3-7，让和声色彩极致清澈且换把极短' },
      { nameZh: '导向音半音解决', nameEn: 'Guide-Tone Voice Leading', tipZh: '让 V7 的小七音精准下行半音落入 Imaj7 的大三音' },
      { nameZh: 'Bebop 拍点对齐', nameEn: 'Bebop Passing Chromatics', tipZh: '借 8 音比波普经过音让所有和弦内音自然落在正拍上' },
    ],
    toneReference: {
      summaryZh: '温暖圆润的琴颈拾音器 Clean（适当滚降高频 Tone），Fusion Solo 可叠加丝滑低增益过载与空间延迟。',
      preset: { mode: 'clean', gain: 0.22, tone: 0.44, reverb: 0.34, delay: 0.14 },
    },
    lickIds: ['jazz-251-guide', 'jazz-lydian-dom-fusion'],
    relatedAtlasNodeIds: ['chord-sevenths', 'chord-shell-drop2', 'scale-symmetric-jazz', 'style-metal-fusion'],
  },
  {
    id: 'pop-indie',
    nameEn: 'Pop / Indie',
    nameZh: '流行与独立摇滚',
    accentHex: '#22D3EE',
    summaryZh: '强调节奏留白、晶莹清音与开放分解织体，善用 add9 / sus2 / Lydian 色彩搭配延迟混响打造现代空间氛围。',
    recommendedTuningIds: ['standard-e', 'open-d', 'dadgad'],
    coreScaleIds: ['ionian', 'lydian', 'major-pentatonic', 'aeolian'],
    typicalProgressions: [
      { labelZh: '流行黄金四和弦', numerals: 'I - V - vi - IV', templateId: 'pop-axis' },
    ],
    signatureTechniquesZh: [
      { nameZh: '开放弦加九分解', nameEn: 'Open add9 / sus2 Arpeggios', tipZh: '保留 1/2/3 弦空弦共鸣，让和弦转换如同钢琴踏板般连贯' },
      { nameZh: '空间延迟节奏叠加', nameEn: 'Rhythmic Ambient Delay', tipZh: '借 Delay 反射填补主歌空隙，少音符写出宏大空间感' },
      { nameZh: '高把位双音 Hook', nameEn: 'Melodic Upper-Register Hooks', tipZh: '避开人声中频区，在 12 品附近织入标志性短动机' },
    ],
    toneReference: {
      summaryZh: '晶莹清亮 Clean 配充沛空间混响（Reverb）与清晰延迟（Delay），呈现现代独立流行空气感。',
      preset: { mode: 'clean', gain: 0.26, tone: 0.76, reverb: 0.52, delay: 0.42 },
    },
    lickIds: ['pop-add9-arpeggio', 'pop-lydian-hook'],
    relatedAtlasNodeIds: ['chord-power-sus', 'harmony-diatonic', 'style-funk-pop'],
  },
];

export function getStyleProfileById(id: StyleLick['styleId']): StyleProfile {
  return STYLE_PROFILES.find((s) => s.id === id) ?? STYLE_PROFILES[0];
}
