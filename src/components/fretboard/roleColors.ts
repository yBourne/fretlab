import type { IntervalRole } from '../../theory';

export interface RoleVisualStyle {
  fill: string;
  text: string;
  stroke: string;
  labelZh: string;
  labelEn: string;
}

export const ROLE_STYLES: Record<IntervalRole, RoleVisualStyle> = {
  root: {
    fill: '#F43F5E',
    text: '#FFFFFF',
    stroke: '#FDA4AF',
    labelZh: '根音',
    labelEn: 'Root',
  },
  third: {
    fill: '#38BDF8',
    text: '#082F49',
    stroke: '#7DD3FC',
    labelZh: '三音',
    labelEn: '3rd',
  },
  fifth: {
    fill: '#10B981',
    text: '#022C22',
    stroke: '#6EE7B7',
    labelZh: '五音',
    labelEn: '5th',
  },
  seventh: {
    fill: '#A855F7',
    text: '#FFFFFF',
    stroke: '#D8B4FE',
    labelZh: '七音',
    labelEn: '7th',
  },
  characteristic: {
    fill: '#F59E0B',
    text: '#1C1917',
    stroke: '#FDE68A',
    labelZh: '调式特征音',
    labelEn: 'Characteristic',
  },
  scale: {
    fill: '#475569',
    text: '#E2E8F0',
    stroke: '#94A3B8',
    labelZh: '音阶经过音',
    labelEn: 'Scale Tone',
  },
  spotlight: {
    fill: '#22D3EE',
    text: '#083344',
    stroke: '#A5F3FC',
    labelZh: '讲师标注',
    labelEn: 'Spotlight',
  },
  detected: {
    fill: '#34D399',
    text: '#022C22',
    stroke: '#A7F3D0',
    labelZh: '当前发声',
    labelEn: 'Active',
  },
};

export const LEGEND_ITEMS: ReadonlyArray<{
  role: IntervalRole;
  desc: string;
}> = [
  { role: 'root', desc: 'R / 1' },
  { role: 'third', desc: 'b3 / 3' },
  { role: 'fifth', desc: 'b5 / 5 / #5' },
  { role: 'seventh', desc: 'b7 / 7' },
  { role: 'characteristic', desc: '特征音 / 外环' },
  { role: 'scale', desc: '音阶经过音' },
];
