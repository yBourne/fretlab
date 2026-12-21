import type { GuitarToneSettings } from '../../audio';
import type { DrumGrooveId } from '../../data/progressionTemplates';
import { MAX_STRING_MIDI, MIN_STRING_MIDI, type HarmonyFunctionType, type PitchClass } from '../../theory';
import type { BookmarkItem } from './bookmarks';
import { deserializeLearningProgress, type LearningProgressState } from './learningProgress';
import { deserializePracticeStats, type PracticeStatsState } from './practiceStats';

export interface SavedTuningPreset {
  id: string;
  name: string;
  openStringMidi: number[];
  createdAt: number;
}

export interface SavedProgressionPreset {
  id: string;
  name: string;
  keyRoot: PitchClass;
  bpm: number;
  groove: DrumGrooveId;
  bars: Array<{
    root: PitchClass;
    qualityId: string;
    roman: string;
    fn: HarmonyFunctionType;
    beats: number;
  }>;
  createdAt: number;
}

export interface SavedTonePreset {
  id: string;
  name: string;
  settings: GuitarToneSettings;
  createdAt: number;
}

export interface UserPresetsState {
  schemaVersion: 1;
  tunings: SavedTuningPreset[];
  progressions: SavedProgressionPreset[];
  tones: SavedTonePreset[];
}

export interface FullBackupBundle {
  app: 'FretLab';
  schemaVersion: 1;
  exportedAt: string;
  presets: UserPresetsState;
  bookmarks: BookmarkItem[];
  learningProgress: LearningProgressState;
  practiceStats: PracticeStatsState;
}

export type BackupImportValidation =
  | { ok: true; bundle: FullBackupBundle }
  | { ok: false; errorZh: string };

const PRESETS_KEY = 'fretlab:v1:presets';

export function createEmptyPresets(): UserPresetsState {
  return {
    schemaVersion: 1,
    tunings: [],
    progressions: [],
    tones: [],
  };
}

export function loadUserPresets(): UserPresetsState {
  if (typeof window === 'undefined' || !window.localStorage) return createEmptyPresets();
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    if (!raw) return createEmptyPresets();
    const parsed = JSON.parse(raw) as Partial<UserPresetsState>;
    return {
      schemaVersion: 1,
      tunings: Array.isArray(parsed.tunings) ? parsed.tunings : [],
      progressions: Array.isArray(parsed.progressions) ? parsed.progressions : [],
      tones: Array.isArray(parsed.tones) ? parsed.tones : [],
    };
  } catch {
    return createEmptyPresets();
  }
}

export function saveUserPresets(state: UserPresetsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function createFullBackupJson(data: {
  presets: UserPresetsState;
  bookmarks: BookmarkItem[];
  learningProgress: LearningProgressState;
  practiceStats: PracticeStatsState;
}): string {
  const bundle: FullBackupBundle = {
    app: 'FretLab',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };
  return JSON.stringify(bundle, null, 2);
}

/**
 * Strictly validate an imported JSON backup string with clear Chinese error messages.
 */
export function validateBackupJson(rawJson: string): BackupImportValidation {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, errorZh: '备份内容为空，请选择有效的 FretLab JSON 文件或粘贴 JSON 文本。' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errorZh: 'JSON 语法解析失败：文件内容不是合法的 JSON 格式，请检查文件是否完整。' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, errorZh: '备份结构无效：根节点必须是 JSON 对象。' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'FretLab') {
    return { ok: false, errorZh: '应用标识不匹配：该文件缺少 "app": "FretLab" 字段，并非 FretLab 备份文件。' };
  }
  if (obj.schemaVersion !== 1) {
    return {
      ok: false,
      errorZh: `不支持的备份 Schema 版本（检测到 ${String(obj.schemaVersion)}，当前仅支持 schemaVersion: 1）。`,
    };
  }

  // Validate presets object
  const rawPresets = obj.presets as Partial<UserPresetsState> | undefined;
  if (!rawPresets || typeof rawPresets !== 'object') {
    return { ok: false, errorZh: '备份文件缺少 presets 字段或格式损坏。' };
  }

  const tunings: SavedTuningPreset[] = [];
  if (Array.isArray(rawPresets.tunings)) {
    for (const t of rawPresets.tunings) {
      if (
        !t ||
        typeof t.name !== 'string' ||
        !Array.isArray(t.openStringMidi) ||
        t.openStringMidi.length !== 6 ||
        !t.openStringMidi.every(
          (m) => typeof m === 'number' && m >= MIN_STRING_MIDI && m <= MAX_STRING_MIDI,
        )
      ) {
        return {
          ok: false,
          errorZh: '自定义调弦预设校验失败：每条调弦必须包含 6 根弦且 MIDI 音高位于 C1(24)–G5(79) 安全音域内。',
        };
      }
      tunings.push({
        id: typeof t.id === 'string' ? t.id : `tu-${Date.now()}-${Math.random()}`,
        name: t.name.trim() || '未命名调弦',
        openStringMidi: t.openStringMidi,
        createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now(),
      });
    }
  }

  const progressions: SavedProgressionPreset[] = [];
  if (Array.isArray(rawPresets.progressions)) {
    for (const p of rawPresets.progressions) {
      if (!p || typeof p.name !== 'string' || !Array.isArray(p.bars) || p.bars.length === 0) {
        return { ok: false, errorZh: '自定义和声进行预设校验失败：缺少名称或有效小节数组。' };
      }
      progressions.push(p as SavedProgressionPreset);
    }
  }

  const tones: SavedTonePreset[] = [];
  if (Array.isArray(rawPresets.tones)) {
    for (const tn of rawPresets.tones) {
      if (
        !tn ||
        typeof tn.name !== 'string' ||
        !tn.settings ||
        (tn.settings.mode !== 'clean' && tn.settings.mode !== 'overdrive')
      ) {
        return { ok: false, errorZh: '自定义音色预设校验失败：音箱模式必须是 clean 或 overdrive。' };
      }
      tones.push(tn as SavedTonePreset);
    }
  }

  const bookmarks: BookmarkItem[] = Array.isArray(obj.bookmarks)
    ? (obj.bookmarks as BookmarkItem[]).filter(
        (b) => b && typeof b.id === 'string' && typeof b.titleZh === 'string' && Boolean(b.deepLink),
      )
    : [];

  const learningProgress = deserializeLearningProgress(
    obj.learningProgress ? JSON.stringify(obj.learningProgress) : null,
  );
  const practiceStats = deserializePracticeStats(
    obj.practiceStats ? JSON.stringify(obj.practiceStats) : null,
  );

  return {
    ok: true,
    bundle: {
      app: 'FretLab',
      schemaVersion: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      presets: { schemaVersion: 1, tunings, progressions, tones },
      bookmarks,
      learningProgress,
      practiceStats,
    },
  };
}
