import type { IntervalInfo, IntervalRole, PitchClass } from './types';

export const INTERVAL_TABLE: readonly IntervalInfo[] = [
  {
    semitones: 0,
    label: 'R',
    nameZh: '纯一度（根音）',
    nameEn: 'Root / Unison',
    consonanceZh: '完全协和 · 核心锚点',
    defaultRole: 'root',
  },
  {
    semitones: 1,
    label: 'b2',
    nameZh: '小二度',
    nameEn: 'Minor 2nd',
    consonanceZh: '强张力 · 弗里吉亚/暗黑色彩',
    defaultRole: 'scale',
  },
  {
    semitones: 2,
    label: '2',
    nameZh: '大二度',
    nameEn: 'Major 2nd',
    consonanceZh: '开放过渡 · 九音色彩',
    defaultRole: 'scale',
  },
  {
    semitones: 3,
    label: 'b3',
    nameZh: '小三度',
    nameEn: 'Minor 3rd',
    consonanceZh: '柔和忧郁 · 小调核心',
    defaultRole: 'third',
  },
  {
    semitones: 4,
    label: '3',
    nameZh: '大三度',
    nameEn: 'Major 3rd',
    consonanceZh: '明亮温暖 · 大调核心',
    defaultRole: 'third',
  },
  {
    semitones: 5,
    label: '4',
    nameZh: '纯四度',
    nameEn: 'Perfect 4th',
    consonanceZh: '悬留张力 · 挂留和弦',
    defaultRole: 'scale',
  },
  {
    semitones: 6,
    label: 'b5',
    nameZh: '减五度 / 增四度（三全音）',
    nameEn: 'Tritone (b5 / #4)',
    consonanceZh: '最高张力 · 布鲁斯/利底亚/重型核心',
    defaultRole: 'fifth',
  },
  {
    semitones: 7,
    label: '5',
    nameZh: '纯五度',
    nameEn: 'Perfect 5th',
    consonanceZh: '完全协和 · 强力和弦骨架',
    defaultRole: 'fifth',
  },
  {
    semitones: 8,
    label: 'b6',
    nameZh: '小六度 / 增五度',
    nameEn: 'Minor 6th / Aug 5th',
    consonanceZh: '深沉史诗 · 自然小调/增和弦',
    defaultRole: 'scale',
  },
  {
    semitones: 9,
    label: '6',
    nameZh: '大六度',
    nameEn: 'Major 6th',
    consonanceZh: '明亮灵动 · 多利亚特征音',
    defaultRole: 'scale',
  },
  {
    semitones: 10,
    label: 'b7',
    nameZh: '小七度',
    nameEn: 'Minor 7th',
    consonanceZh: '属七推动 · 布鲁斯/摇滚/爵士',
    defaultRole: 'seventh',
  },
  {
    semitones: 11,
    label: '7',
    nameZh: '大七度',
    nameEn: 'Major 7th',
    consonanceZh: '梦幻导音 · 强烈倾向解决至根音',
    defaultRole: 'seventh',
  },
];

export function intervalBetween(rootPc: PitchClass, targetPc: PitchClass): number {
  return ((targetPc - rootPc) % 12 + 12) % 12;
}

export function getIntervalInfo(semitones: number): IntervalInfo {
  const idx = ((semitones % 12) + 12) % 12;
  return INTERVAL_TABLE[idx];
}

export function getIntervalLabel(semitones: number): string {
  return getIntervalInfo(semitones).label;
}

/**
 * Determine semantic color role per PRD §8.2:
 * - Root -> 'root'
 * - 3rd (b3, 3) -> 'third'
 * - 5th (b5, 5, #5 when spelled as 5th) -> 'fifth'
 * - 7th (bb7, b7, 7) -> 'seventh'
 * - Non-skeleton characteristic note (e.g. #4, b2, 6, b6) -> 'characteristic' (filled amber gold)
 * - Skeleton note that is ALSO characteristic -> keeps inner role ('third'/'fifth'/'seventh')
 *   while `isCharacteristic: true` renders the 2.5px amber gold outer ring!
 */
export function resolveIntervalRole(
  semitones: number,
  degreeLabel: string,
  isCharacteristic: boolean,
): IntervalRole {
  const semi = ((semitones % 12) + 12) % 12;
  if (semi === 0) return 'root';

  const genericMatch = degreeLabel.match(/(\d+)/);
  const genericNum = genericMatch ? parseInt(genericMatch[1], 10) : 0;

  if (genericNum === 3 || (!genericNum && (semi === 3 || semi === 4))) {
    return 'third';
  }
  if (genericNum === 5 || (!genericNum && semi === 7)) {
    return 'fifth';
  }
  if (genericNum === 7 || (!genericNum && (semi === 10 || semi === 11))) {
    return 'seventh';
  }

  if (isCharacteristic) {
    return 'characteristic';
  }

  return 'scale';
}

export function degreeToIntervalLabel(degreeLabel: string, semitones: number): string {
  if (semitones === 0) return 'R';
  return degreeLabel;
}
