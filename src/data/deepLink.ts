import type { GuitarToneSettings } from '../audio';
import type { HarmonyFunctionType, LabelMode, PitchClass, PositionSystem } from '../theory';
import type { AppSpace, WorkbenchSubView } from '../store/useAppStore';

export type AtlasTab = 'graph' | 'reference' | 'styles' | 'encyclopedia';
export type LearningTab = 'path' | 'drills';

export interface DeepLinkBarSpec {
  root: PitchClass;
  qualityId: string;
  roman: string;
  fn: HarmonyFunctionType;
  beats?: number;
}

export interface DeepLinkPayload {
  space: AppSpace;
  subView?: WorkbenchSubView;
  atlasTab?: AtlasTab;
  learningTab?: LearningTab;
  focusItemId?: string;
  lessonId?: string;
  topicId?: string;
  tuningId?: string;
  root?: PitchClass;
  scaleId?: string;
  positionSystem?: PositionSystem;
  positionIndex?: number;
  chordQualityId?: string;
  overlayScale?: boolean;
  labelMode?: LabelMode;
  progressionTemplateId?: string;
  customBars?: DeepLinkBarSpec[];
  tonePreset?: Partial<GuitarToneSettings>;
}
