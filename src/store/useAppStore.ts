import { create } from 'zustand';
import {
  backingEngine,
  guitarSynth,
  lickPlayer,
  type GuitarToneSettings,
  type PlayableFretNote,
  type SampleEngineStatus,
} from '../audio';
import {
  loadBookmarks,
  makeBookmarkId,
  saveBookmarks,
  type BookmarkItem,
  type BookmarkKind,
} from '../core/storage/bookmarks';
import {
  loadLearningProgress,
  saveLearningProgress,
  type LearningProgressState,
} from '../core/storage/learningProgress';
import {
  createEmptyPracticeStats,
  loadPracticeStats,
  recordDrillOutcome,
  savePracticeStats,
  type PracticeStatsState,
} from '../core/storage/practiceStats';
import {
  loadUserPresets,
  saveUserPresets,
  type FullBackupBundle,
  type SavedProgressionPreset,
  type SavedTonePreset,
  type SavedTuningPreset,
  type UserPresetsState,
} from '../core/storage/presetsStorage';
import type { ShareableWorkbenchState } from '../core/share/urlCodec';
import type { DrillType } from '../core/drills/drillEngine';
import type { AtlasTab, DeepLinkPayload, LearningTab } from '../data/deepLink';
import {
  PROGRESSION_TEMPLATES,
  getProgressionTemplateById,
  instantiateProgressionTemplate,
  type DrumGrooveId,
} from '../data/progressionTemplates';
import type { StyleLick } from '../data/styleLicks';
import {
  PRESET_TUNINGS,
  adjustStringTuning,
  buildProgressionBar,
  createCustomTuning,
  getTuningById,
  type AccidentalPreference,
  type FretCoordinate,
  type FretNode,
  type HarmonyFunctionType,
  type KeyMode,
  type LabelMode,
  type PitchClass,
  type PositionSystem,
  type ProgressionBar,
  type TuningConfig,
  type VoicingCategory,
} from '../theory';

export type AppSpace = 'workbench' | 'learning' | 'atlas';
export type WorkbenchSubView = 'explorer' | 'scales' | 'chords' | 'progression' | 'circle';
export type ChordDisplayMode = 'voicing' | 'arpeggio';
export type ScalePlayDirection = 'asc' | 'desc' | 'up-down';

export interface AppState {
  // Navigation & UI
  activeSpace: AppSpace;
  workbenchSubView: WorkbenchSubView;
  presentationMode: boolean;
  notationVisible: boolean;
  spotlightPins: FretCoordinate[];
  lastInspectedNode: FretNode | null;
  octaveHighlightPc: PitchClass | null;
  octaveFinderEnabled: boolean;
  searchModalOpen: boolean;
  bookmarksDrawerOpen: boolean;
  tunerModalOpen: boolean;
  presetsModalOpen: boolean;

  // Guitar physical configuration (shared across all sub-views)
  tuning: TuningConfig;
  fretCount: 22 | 24;
  leftHanded: boolean;
  fretRange: [number, number];
  labelMode: LabelMode;
  accidentalPref: AccidentalPreference;

  // Shared musical root & scales state
  root: PitchClass;
  scaleId: string;
  positionSystem: PositionSystem;
  positionIndex: number;
  chainAdjacent: boolean;
  scalePlayDirection: ScalePlayDirection;

  // Chords & Arpeggios state
  chordQualityId: string;
  voicingCategory: VoicingCategory;
  voicingIndex: number;
  chordDisplayMode: ChordDisplayMode;
  overlayScale: boolean;

  // Explorer free pins (feeds Chord Finder)
  customPins: FretCoordinate[];
  freePinMode: boolean;

  // M2: Harmony, Progressions & Backing Loop state
  keyMode: KeyMode;
  diatonicChordType: 'triad' | 'seventh';
  progressionTemplateId: string;
  progressionBars: ProgressionBar[];
  backingPlaying: boolean;
  activeBarIndex: number;
  activeBeat: number;
  backingGroove: DrumGrooveId;
  drumsEnabled: boolean;
  bassEnabled: boolean;
  chordsEnabled: boolean;
  drumsVolume: number;
  bassVolume: number;
  chordsVolume: number;
  loopRange: [number, number] | null;

  // M2/M3: Atlas, Style Lab, Encyclopedia, Learning & Bookmarks state
  atlasTab: AtlasTab;
  selectedAtlasNodeId: string | null;
  activeStyleId: StyleLick['styleId'];
  activeTopicId: string;
  learningTab: LearningTab;
  activeLessonId: string;
  learningProgress: LearningProgressState;
  practiceStats: PracticeStatsState;
  userPresets: UserPresetsState;
  bookmarks: BookmarkItem[];

  // Audio & DSP state
  toneSettings: GuitarToneSettings;
  bpm: number;
  isPlaying: boolean;
  activePlayingNote: PlayableFretNote | null;
  activePlayingIndex: number;
  sampleStatus: SampleEngineStatus;
  forcePhysicalFallback: boolean;

  // Actions
  setActiveSpace: (space: AppSpace) => void;
  setWorkbenchSubView: (subView: WorkbenchSubView) => void;
  setPresentationMode: (enabled: boolean) => void;
  togglePresentationMode: () => void;
  setNotationVisible: (visible: boolean) => void;
  toggleSpotlightPin: (coord: FretCoordinate) => void;
  clearSpotlightPins: () => void;
  setLastInspectedNode: (node: FretNode | null) => void;
  setOctaveHighlightPc: (pc: PitchClass | null) => void;
  setOctaveFinderEnabled: (enabled: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  setBookmarksDrawerOpen: (open: boolean) => void;
  setTunerModalOpen: (open: boolean) => void;
  setPresetsModalOpen: (open: boolean) => void;

  // Guitar actions
  setPresetTuning: (tuningId: string) => void;
  adjustCustomString: (stringIndex: number, delta: number) => void;
  setFretCount: (count: 22 | 24) => void;
  setLeftHanded: (leftHanded: boolean) => void;
  setFretRange: (range: [number, number]) => void;
  setLabelMode: (mode: LabelMode) => void;
  setAccidentalPref: (pref: AccidentalPreference) => void;

  // Theory actions
  setRoot: (root: PitchClass) => void;
  setScaleId: (scaleId: string) => void;
  setPositionSystem: (sys: PositionSystem) => void;
  setPositionIndex: (idx: number) => void;
  setChainAdjacent: (chain: boolean) => void;
  setScalePlayDirection: (dir: ScalePlayDirection) => void;

  setChordQualityId: (qualityId: string) => void;
  setVoicingCategory: (cat: VoicingCategory) => void;
  setVoicingIndex: (idx: number) => void;
  setChordDisplayMode: (mode: ChordDisplayMode) => void;
  setOverlayScale: (overlay: boolean) => void;

  toggleCustomPin: (coord: FretCoordinate) => void;
  clearCustomPins: () => void;
  setCustomPins: (pins: FretCoordinate[]) => void;
  setFreePinMode: (enabled: boolean) => void;

  // M2 Harmony & Backing actions
  setKeyMode: (mode: KeyMode) => void;
  setDiatonicChordType: (type: 'triad' | 'seventh') => void;
  loadProgressionTemplate: (templateId: string, overrideRoot?: PitchClass) => void;
  addProgressionBar: (
    root: PitchClass,
    qualityId: string,
    roman: string,
    fn: HarmonyFunctionType,
    beats?: number,
  ) => void;
  removeProgressionBar: (index: number) => void;
  moveProgressionBar: (fromIdx: number, toIdx: number) => void;
  updateProgressionBar: (
    index: number,
    root: PitchClass,
    qualityId: string,
    roman: string,
    fn: HarmonyFunctionType,
  ) => void;
  setActiveBarIndex: (index: number) => void;
  setBackingCursor: (barIndex: number, beat: number) => void;
  setBackingPlaying: (playing: boolean) => void;
  setBackingGroove: (groove: DrumGrooveId) => void;
  setBackingTrackToggle: (track: 'drums' | 'bass' | 'chords', enabled: boolean) => void;
  setBackingTrackVolume: (track: 'drums' | 'bass' | 'chords', vol: number) => void;
  setLoopRange: (range: [number, number] | null) => void;
  stopBacking: () => void;

  // M2/M3 Atlas, Learning & Bookmarks actions
  setAtlasTab: (tab: AtlasTab) => void;
  setSelectedAtlasNodeId: (id: string | null) => void;
  setActiveStyleId: (id: StyleLick['styleId']) => void;
  setActiveTopicId: (id: string) => void;
  setLearningTab: (tab: LearningTab) => void;
  setActiveLessonId: (id: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  recordLessonQuizScore: (lessonId: string, correct: number, total: number) => void;
  // M4 Practice stats, Presets, Backup & URL Share actions
  recordPracticeResult: (
    drillType: DrillType,
    isCorrect: boolean,
    weakSpotKey: string,
    weakSpotLabelZh: string,
  ) => void;
  resetPracticeStats: () => void;
  saveCurrentTuningPreset: (name: string) => void;
  saveCurrentProgressionPreset: (name: string) => void;
  saveCurrentTonePreset: (name: string) => void;
  renameUserPreset: (kind: 'tunings' | 'progressions' | 'tones', id: string, newName: string) => void;
  deleteUserPreset: (kind: 'tunings' | 'progressions' | 'tones', id: string) => void;
  loadSavedTuningPreset: (preset: SavedTuningPreset) => void;
  loadSavedProgressionPreset: (preset: SavedProgressionPreset) => void;
  loadSavedTonePreset: (preset: SavedTonePreset) => void;
  importBackupBundle: (bundle: FullBackupBundle, mode: 'merge' | 'overwrite') => void;
  getShareableState: () => ShareableWorkbenchState;
  applyShareState: (share: ShareableWorkbenchState) => void;
  toggleBookmark: (item: {
    kind: BookmarkKind;
    targetId: string;
    titleZh: string;
    subtitleEn: string;
    deepLink: DeepLinkPayload;
  }) => void;
  openDeepLink: (payload: DeepLinkPayload) => void;

  // Audio actions
  updateToneSettings: (partial: Partial<GuitarToneSettings>) => void;
  setBpm: (bpm: number) => void;
  setPlaybackState: (
    isPlaying: boolean,
    note?: PlayableFretNote | null,
    index?: number,
  ) => void;
  setSampleStatus: (status: SampleEngineStatus) => void;
  setForcePhysicalFallback: (enabled: boolean) => void;
  stopPlayback: () => void;
}

const initialTemplate = PROGRESSION_TEMPLATES[4]; // Jazz ii-V-I-VI7 or Pop Axis

export const useAppStore = create<AppState>((set, get) => ({
  activeSpace: 'workbench',
  workbenchSubView: 'scales',
  presentationMode: false,
  notationVisible: true,
  spotlightPins: [],
  lastInspectedNode: null,
  octaveHighlightPc: null,
  octaveFinderEnabled: true,
  searchModalOpen: false,
  bookmarksDrawerOpen: false,
  tunerModalOpen: false,
  presetsModalOpen: false,

  tuning: PRESET_TUNINGS[0],
  fretCount: 24,
  leftHanded: false,
  fretRange: [0, 24],
  labelMode: 'note',
  accidentalPref: 'sharp',

  root: 9,
  scaleId: 'dorian',
  positionSystem: 'caged',
  positionIndex: 0,
  chainAdjacent: false,
  scalePlayDirection: 'asc',

  chordQualityId: 'm7',
  voicingCategory: 'all',
  voicingIndex: 0,
  chordDisplayMode: 'voicing',
  overlayScale: true,

  customPins: [
    { stringIndex: 1, fret: 3 },
    { stringIndex: 2, fret: 2 },
    { stringIndex: 3, fret: 0 },
    { stringIndex: 4, fret: 0 },
    { stringIndex: 5, fret: 0 },
  ],
  freePinMode: true,

  keyMode: 'major',
  diatonicChordType: 'seventh',
  progressionTemplateId: initialTemplate.id,
  progressionBars: instantiateProgressionTemplate(initialTemplate, initialTemplate.defaultKeyRoot),
  backingPlaying: false,
  activeBarIndex: 0,
  activeBeat: 0,
  backingGroove: initialTemplate.groove,
  drumsEnabled: true,
  bassEnabled: true,
  chordsEnabled: true,
  drumsVolume: 0.72,
  bassVolume: 0.7,
  chordsVolume: 0.62,
  loopRange: null,

  atlasTab: 'graph',
  selectedAtlasNodeId: 'harmony-progression',
  activeStyleId: 'blues',
  activeTopicId: 'secondary-dominants',
  learningTab: 'path',
  activeLessonId: 'l1-1',
  learningProgress: loadLearningProgress(),
  practiceStats: loadPracticeStats(),
  userPresets: loadUserPresets(),
  bookmarks: loadBookmarks(),

  toneSettings: guitarSynth.getToneSettings(),
  bpm: 108,
  isPlaying: false,
  activePlayingNote: null,
  activePlayingIndex: -1,
  sampleStatus: guitarSynth.getSampleStatus(),
  forcePhysicalFallback: false,

  setActiveSpace: (activeSpace) => {
    backingEngine.stop();
    lickPlayer.stop();
    guitarSynth.stopAll();
    set({
      activeSpace,
      backingPlaying: false,
      isPlaying: false,
      activePlayingNote: null,
      activePlayingIndex: -1,
    });
  },
  setWorkbenchSubView: (workbenchSubView) => {
    backingEngine.stop();
    guitarSynth.stopAll();
    set({
      workbenchSubView,
      backingPlaying: false,
      isPlaying: false,
      activePlayingNote: null,
      activePlayingIndex: -1,
    });
  },
  setPresentationMode: (presentationMode) => set({ presentationMode }),
  togglePresentationMode: () => set((s) => ({ presentationMode: !s.presentationMode })),
  setNotationVisible: (notationVisible) => set({ notationVisible }),
  toggleSpotlightPin: (coord) =>
    set((s) => {
      const exists = s.spotlightPins.some(
        (p) => p.stringIndex === coord.stringIndex && p.fret === coord.fret,
      );
      return {
        spotlightPins: exists
          ? s.spotlightPins.filter(
              (p) => !(p.stringIndex === coord.stringIndex && p.fret === coord.fret),
            )
          : [...s.spotlightPins, coord],
      };
    }),
  clearSpotlightPins: () => set({ spotlightPins: [] }),
  setLastInspectedNode: (lastInspectedNode) => set({ lastInspectedNode }),
  setOctaveHighlightPc: (octaveHighlightPc) => set({ octaveHighlightPc }),
  setOctaveFinderEnabled: (octaveFinderEnabled) =>
    set({ octaveFinderEnabled, octaveHighlightPc: null }),
  setSearchModalOpen: (searchModalOpen) => set({ searchModalOpen }),
  setBookmarksDrawerOpen: (bookmarksDrawerOpen) => set({ bookmarksDrawerOpen }),
  setTunerModalOpen: (tunerModalOpen) => set({ tunerModalOpen }),
  setPresetsModalOpen: (presetsModalOpen) => set({ presetsModalOpen }),

  setPresetTuning: (tuningId) =>
    set((s) => {
      const next = getTuningById(tuningId);
      backingEngine.updateBars(s.progressionBars, next);
      return { tuning: next, voicingIndex: 0 };
    }),
  adjustCustomString: (stringIndex, delta) =>
    set((s) => {
      const next = adjustStringTuning(s.tuning, stringIndex, delta);
      backingEngine.updateBars(s.progressionBars, next);
      return { tuning: next, voicingIndex: 0 };
    }),
  setFretCount: (fretCount) =>
    set((s) => ({
      fretCount,
      fretRange: [
        Math.min(s.fretRange[0], fretCount - 4),
        s.fretRange[1] >= s.fretCount ? fretCount : Math.min(s.fretRange[1], fretCount),
      ],
    })),
  setLeftHanded: (leftHanded) => set({ leftHanded }),
  setFretRange: (fretRange) => set({ fretRange }),
  setLabelMode: (labelMode) => set({ labelMode }),
  setAccidentalPref: (accidentalPref) => set({ accidentalPref }),

  setRoot: (root) => set({ root, voicingIndex: 0 }),
  setScaleId: (scaleId) => set({ scaleId, positionIndex: 0 }),
  setPositionSystem: (positionSystem) => set({ positionSystem, positionIndex: 0 }),
  setPositionIndex: (positionIndex) => set({ positionIndex }),
  setChainAdjacent: (chainAdjacent) => set({ chainAdjacent }),
  setScalePlayDirection: (scalePlayDirection) => set({ scalePlayDirection }),

  setChordQualityId: (chordQualityId) => set({ chordQualityId, voicingIndex: 0 }),
  setVoicingCategory: (voicingCategory) => set({ voicingCategory, voicingIndex: 0 }),
  setVoicingIndex: (voicingIndex) => set({ voicingIndex }),
  setChordDisplayMode: (chordDisplayMode) => set({ chordDisplayMode }),
  setOverlayScale: (overlayScale) => set({ overlayScale }),

  toggleCustomPin: (coord) =>
    set((s) => {
      const exactExists = s.customPins.some(
        (p) => p.stringIndex === coord.stringIndex && p.fret === coord.fret,
      );
      if (exactExists) {
        return {
          customPins: s.customPins.filter(
            (p) => !(p.stringIndex === coord.stringIndex && p.fret === coord.fret),
          ),
        };
      }
      const withoutSameString = s.customPins.filter((p) => p.stringIndex !== coord.stringIndex);
      return {
        customPins: [...withoutSameString, coord].sort((a, b) => a.stringIndex - b.stringIndex),
      };
    }),
  clearCustomPins: () => set({ customPins: [] }),
  setCustomPins: (customPins) => set({ customPins }),
  setFreePinMode: (freePinMode) => set({ freePinMode }),

  // M2 Harmony & Backing
  setKeyMode: (keyMode) => set({ keyMode }),
  setDiatonicChordType: (diatonicChordType) => set({ diatonicChordType }),
  loadProgressionTemplate: (templateId, overrideRoot) =>
    set((s) => {
      const tpl = getProgressionTemplateById(templateId);
      const targetRoot = overrideRoot !== undefined ? overrideRoot : tpl.defaultKeyRoot;
      const bars = instantiateProgressionTemplate(tpl, targetRoot);
      backingEngine.updateBars(bars, s.tuning);
      backingEngine.updateConfig({ bpm: tpl.defaultBpm, groove: tpl.groove, loopRange: null });
      return {
        root: targetRoot,
        keyMode: tpl.keyMode,
        progressionTemplateId: tpl.id,
        progressionBars: bars,
        bpm: tpl.defaultBpm,
        backingGroove: tpl.groove,
        activeBarIndex: 0,
        activeBeat: 0,
        loopRange: null,
      };
    }),
  addProgressionBar: (barRoot, qualityId, roman, fn, beats = 4) =>
    set((s) => {
      if (s.progressionBars.length >= 16) return s;
      const nextBar = buildProgressionBar(
        `bar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        barRoot,
        qualityId,
        roman,
        fn,
        beats,
        s.root,
        s.keyMode,
      );
      const bars = [...s.progressionBars, nextBar];
      backingEngine.updateBars(bars, s.tuning);
      return { progressionBars: bars, activeBarIndex: bars.length - 1 };
    }),
  removeProgressionBar: (index) =>
    set((s) => {
      if (s.progressionBars.length <= 1) return s;
      const bars = s.progressionBars.filter((_, i) => i !== index);
      const nextActive = Math.min(s.activeBarIndex, bars.length - 1);
      backingEngine.updateBars(bars, s.tuning);
      return { progressionBars: bars, activeBarIndex: nextActive, loopRange: null };
    }),
  moveProgressionBar: (fromIdx, toIdx) =>
    set((s) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= s.progressionBars.length ||
        toIdx >= s.progressionBars.length
      ) {
        return s;
      }
      const bars = [...s.progressionBars];
      const [moved] = bars.splice(fromIdx, 1);
      bars.splice(toIdx, 0, moved);
      backingEngine.updateBars(bars, s.tuning);
      return { progressionBars: bars, activeBarIndex: toIdx };
    }),
  updateProgressionBar: (index, barRoot, qualityId, roman, fn) =>
    set((s) => {
      if (index < 0 || index >= s.progressionBars.length) return s;
      const existing = s.progressionBars[index];
      const updated = buildProgressionBar(
        existing.id,
        barRoot,
        qualityId,
        roman,
        fn,
        existing.beats,
        s.root,
        s.keyMode,
      );
      const bars = s.progressionBars.map((b, i) => (i === index ? updated : b));
      backingEngine.updateBars(bars, s.tuning);
      return { progressionBars: bars };
    }),
  setActiveBarIndex: (activeBarIndex) => set({ activeBarIndex }),
  setBackingCursor: (activeBarIndex, activeBeat) => set({ activeBarIndex, activeBeat }),
  setBackingPlaying: (backingPlaying) => set({ backingPlaying }),
  setBackingGroove: (backingGroove) => {
    backingEngine.updateConfig({ groove: backingGroove });
    set({ backingGroove });
  },
  setBackingTrackToggle: (track, enabled) => {
    if (track === 'drums') {
      backingEngine.updateConfig({ drumsEnabled: enabled });
      set({ drumsEnabled: enabled });
    } else if (track === 'bass') {
      backingEngine.updateConfig({ bassEnabled: enabled });
      set({ bassEnabled: enabled });
    } else {
      backingEngine.updateConfig({ chordsEnabled: enabled });
      set({ chordsEnabled: enabled });
    }
  },
  setBackingTrackVolume: (track, vol) => {
    const v = Math.max(0, Math.min(1, vol));
    if (track === 'drums') {
      backingEngine.updateConfig({ drumsVolume: v });
      set({ drumsVolume: v });
    } else if (track === 'bass') {
      backingEngine.updateConfig({ bassVolume: v });
      set({ bassVolume: v });
    } else {
      backingEngine.updateConfig({ chordsVolume: v });
      set({ chordsVolume: v });
    }
  },
  setLoopRange: (loopRange) => {
    backingEngine.updateConfig({ loopRange });
    set({ loopRange });
  },
  stopBacking: () => {
    backingEngine.stop();
    set({ backingPlaying: false, activeBeat: 0 });
  },

  // M2/M3 Atlas, Learning & Bookmarks
  setAtlasTab: (atlasTab) => {
    lickPlayer.stop();
    set({ atlasTab });
  },
  setSelectedAtlasNodeId: (selectedAtlasNodeId) => set({ selectedAtlasNodeId }),
  setActiveStyleId: (activeStyleId) => {
    lickPlayer.stop();
    set({ activeStyleId });
  },
  setActiveTopicId: (activeTopicId) => {
    guitarSynth.stopAll();
    set({ activeTopicId });
  },
  setLearningTab: (learningTab) => set({ learningTab }),
  setActiveLessonId: (activeLessonId) => set({ activeLessonId }),
  toggleLessonCompleted: (lessonId) =>
    set((s) => {
      const done = s.learningProgress.completedLessonIds.includes(lessonId);
      const nextIds = done
        ? s.learningProgress.completedLessonIds.filter((id) => id !== lessonId)
        : [...s.learningProgress.completedLessonIds, lessonId];
      const nextState: LearningProgressState = {
        ...s.learningProgress,
        completedLessonIds: nextIds,
      };
      saveLearningProgress(nextState);
      return { learningProgress: nextState };
    }),
  recordLessonQuizScore: (lessonId, correct, total) =>
    set((s) => {
      const nextState: LearningProgressState = {
        ...s.learningProgress,
        quizRecords: {
          ...s.learningProgress.quizRecords,
          [lessonId]: { correct, total, updatedAt: Date.now() },
        },
      };
      saveLearningProgress(nextState);
      return { learningProgress: nextState };
    }),
  recordPracticeResult: (drillType, isCorrect, weakSpotKey, weakSpotLabelZh) =>
    set((s) => {
      const next = recordDrillOutcome(
        s.practiceStats,
        drillType,
        isCorrect,
        weakSpotKey,
        weakSpotLabelZh,
      );
      savePracticeStats(next);
      return { practiceStats: next };
    }),
  resetPracticeStats: () =>
    set(() => {
      const fresh = createEmptyPracticeStats();
      savePracticeStats(fresh);
      return { practiceStats: fresh };
    }),
  saveCurrentTuningPreset: (name) =>
    set((s) => {
      const item: SavedTuningPreset = {
        id: `tu-${Date.now()}`,
        name: name.trim() || s.tuning.name,
        openStringMidi: [...s.tuning.openStringMidi],
        createdAt: Date.now(),
      };
      const next: UserPresetsState = {
        ...s.userPresets,
        tunings: [item, ...s.userPresets.tunings],
      };
      saveUserPresets(next);
      return { userPresets: next };
    }),
  saveCurrentProgressionPreset: (name) =>
    set((s) => {
      const item: SavedProgressionPreset = {
        id: `pr-${Date.now()}`,
        name: name.trim() || `自定义进行 (${s.progressionBars.length}小节)`,
        keyRoot: s.root,
        bpm: s.bpm,
        groove: s.backingGroove,
        bars: s.progressionBars.map((b) => ({
          root: b.root,
          qualityId: b.qualityId,
          roman: b.romanNumeral,
          fn: b.functionType,
          beats: b.beats,
        })),
        createdAt: Date.now(),
      };
      const next: UserPresetsState = {
        ...s.userPresets,
        progressions: [item, ...s.userPresets.progressions],
      };
      saveUserPresets(next);
      return { userPresets: next };
    }),
  saveCurrentTonePreset: (name) =>
    set((s) => {
      const item: SavedTonePreset = {
        id: `tn-${Date.now()}`,
        name: name.trim() || `${s.toneSettings.mode.toUpperCase()} 音色`,
        settings: { ...s.toneSettings },
        createdAt: Date.now(),
      };
      const next: UserPresetsState = {
        ...s.userPresets,
        tones: [item, ...s.userPresets.tones],
      };
      saveUserPresets(next);
      return { userPresets: next };
    }),
  renameUserPreset: (kind, id, newName) =>
    set((s) => {
      const trimmed = newName.trim();
      if (!trimmed) return s;
      const next: UserPresetsState = {
        ...s.userPresets,
        [kind]: s.userPresets[kind].map((item) =>
          item.id === id ? { ...item, name: trimmed } : item,
        ),
      };
      saveUserPresets(next);
      return { userPresets: next };
    }),
  deleteUserPreset: (kind, id) =>
    set((s) => {
      const next: UserPresetsState = {
        ...s.userPresets,
        [kind]: s.userPresets[kind].filter((item) => item.id !== id),
      };
      saveUserPresets(next);
      return { userPresets: next };
    }),
  loadSavedTuningPreset: (preset) =>
    set((s) => {
      const nextTuning = createCustomTuning(preset.openStringMidi, preset.name);
      backingEngine.updateBars(s.progressionBars, nextTuning);
      return { tuning: nextTuning, voicingIndex: 0 };
    }),
  loadSavedProgressionPreset: (preset) =>
    set((s) => {
      const bars = preset.bars.map((b, idx) =>
        buildProgressionBar(
          `saved-${preset.id}-${idx}-${Date.now()}`,
          b.root,
          b.qualityId,
          b.roman,
          b.fn,
          b.beats,
          preset.keyRoot,
          s.keyMode,
        ),
      );
      backingEngine.updateBars(bars, s.tuning);
      backingEngine.updateConfig({ bpm: preset.bpm, groove: preset.groove, loopRange: null });
      return {
        activeSpace: 'workbench',
        workbenchSubView: 'progression',
        root: preset.keyRoot,
        bpm: preset.bpm,
        backingGroove: preset.groove,
        progressionBars: bars,
        activeBarIndex: 0,
        loopRange: null,
      };
    }),
  loadSavedTonePreset: (preset) => {
    guitarSynth.updateToneSettings(preset.settings);
    set({ toneSettings: guitarSynth.getToneSettings() });
  },
  importBackupBundle: (bundle, mode) =>
    set((s) => {
      const mergeById = <T extends { id: string }>(cur: readonly T[], incoming: readonly T[]): T[] => {
        const map = new Map<string, T>();
        for (const item of cur) map.set(item.id, item);
        for (const item of incoming) map.set(item.id, item);
        return Array.from(map.values());
      };

      const nextPresets: UserPresetsState =
        mode === 'overwrite'
          ? bundle.presets
          : {
              schemaVersion: 1,
              tunings: mergeById(s.userPresets.tunings, bundle.presets.tunings),
              progressions: mergeById(s.userPresets.progressions, bundle.presets.progressions),
              tones: mergeById(s.userPresets.tones, bundle.presets.tones),
            };

      const nextBookmarks =
        mode === 'overwrite'
          ? bundle.bookmarks
          : mergeById(s.bookmarks, bundle.bookmarks);

      const nextLearning: LearningProgressState =
        mode === 'overwrite'
          ? bundle.learningProgress
          : {
              schemaVersion: 1,
              completedLessonIds: Array.from(
                new Set([
                  ...s.learningProgress.completedLessonIds,
                  ...bundle.learningProgress.completedLessonIds,
                ]),
              ),
              quizRecords: {
                ...s.learningProgress.quizRecords,
                ...bundle.learningProgress.quizRecords,
              },
            };

      const nextStats: PracticeStatsState =
        mode === 'overwrite'
          ? bundle.practiceStats
          : {
              schemaVersion: 1,
              byDrill: {
                'fretboard-note': {
                  attempts:
                    s.practiceStats.byDrill['fretboard-note'].attempts +
                    bundle.practiceStats.byDrill['fretboard-note'].attempts,
                  correct:
                    s.practiceStats.byDrill['fretboard-note'].correct +
                    bundle.practiceStats.byDrill['fretboard-note'].correct,
                  currentStreak: Math.max(
                    s.practiceStats.byDrill['fretboard-note'].currentStreak,
                    bundle.practiceStats.byDrill['fretboard-note'].currentStreak,
                  ),
                  bestStreak: Math.max(
                    s.practiceStats.byDrill['fretboard-note'].bestStreak,
                    bundle.practiceStats.byDrill['fretboard-note'].bestStreak,
                  ),
                  highScore: Math.max(
                    s.practiceStats.byDrill['fretboard-note'].highScore,
                    bundle.practiceStats.byDrill['fretboard-note'].highScore,
                  ),
                },
                'interval-ear': {
                  attempts:
                    s.practiceStats.byDrill['interval-ear'].attempts +
                    bundle.practiceStats.byDrill['interval-ear'].attempts,
                  correct:
                    s.practiceStats.byDrill['interval-ear'].correct +
                    bundle.practiceStats.byDrill['interval-ear'].correct,
                  currentStreak: Math.max(
                    s.practiceStats.byDrill['interval-ear'].currentStreak,
                    bundle.practiceStats.byDrill['interval-ear'].currentStreak,
                  ),
                  bestStreak: Math.max(
                    s.practiceStats.byDrill['interval-ear'].bestStreak,
                    bundle.practiceStats.byDrill['interval-ear'].bestStreak,
                  ),
                  highScore: Math.max(
                    s.practiceStats.byDrill['interval-ear'].highScore,
                    bundle.practiceStats.byDrill['interval-ear'].highScore,
                  ),
                },
                'chord-ear': {
                  attempts:
                    s.practiceStats.byDrill['chord-ear'].attempts +
                    bundle.practiceStats.byDrill['chord-ear'].attempts,
                  correct:
                    s.practiceStats.byDrill['chord-ear'].correct +
                    bundle.practiceStats.byDrill['chord-ear'].correct,
                  currentStreak: Math.max(
                    s.practiceStats.byDrill['chord-ear'].currentStreak,
                    bundle.practiceStats.byDrill['chord-ear'].currentStreak,
                  ),
                  bestStreak: Math.max(
                    s.practiceStats.byDrill['chord-ear'].bestStreak,
                    bundle.practiceStats.byDrill['chord-ear'].bestStreak,
                  ),
                  highScore: Math.max(
                    s.practiceStats.byDrill['chord-ear'].highScore,
                    bundle.practiceStats.byDrill['chord-ear'].highScore,
                  ),
                },
                'scale-pitch': {
                  attempts:
                    s.practiceStats.byDrill['scale-pitch'].attempts +
                    bundle.practiceStats.byDrill['scale-pitch'].attempts,
                  correct:
                    s.practiceStats.byDrill['scale-pitch'].correct +
                    bundle.practiceStats.byDrill['scale-pitch'].correct,
                  currentStreak: Math.max(
                    s.practiceStats.byDrill['scale-pitch'].currentStreak,
                    bundle.practiceStats.byDrill['scale-pitch'].currentStreak,
                  ),
                  bestStreak: Math.max(
                    s.practiceStats.byDrill['scale-pitch'].bestStreak,
                    bundle.practiceStats.byDrill['scale-pitch'].bestStreak,
                  ),
                  highScore: Math.max(
                    s.practiceStats.byDrill['scale-pitch'].highScore,
                    bundle.practiceStats.byDrill['scale-pitch'].highScore,
                  ),
                },
              },
              weakSpots: {
                ...s.practiceStats.weakSpots,
                ...bundle.practiceStats.weakSpots,
              },
              totalSessions: s.practiceStats.totalSessions + bundle.practiceStats.totalSessions,
              lastPracticedAt: Date.now(),
            };

      saveUserPresets(nextPresets);
      saveBookmarks(nextBookmarks);
      saveLearningProgress(nextLearning);
      savePracticeStats(nextStats);

      return {
        userPresets: nextPresets,
        bookmarks: nextBookmarks,
        learningProgress: nextLearning,
        practiceStats: nextStats,
      };
    }),
  getShareableState: () => {
    const s = get();
    return {
      v: 1,
      space: s.activeSpace,
      subView: s.workbenchSubView,
      tuningIdOrMidi: s.tuning.isCustom ? [...s.tuning.openStringMidi] : s.tuning.id,
      fretCount: s.fretCount,
      leftHanded: s.leftHanded,
      labelMode: s.labelMode,
      root: s.root,
      scaleId: s.scaleId,
      positionSystem: s.positionSystem,
      positionIndex: s.positionIndex,
      chordQualityId: s.chordQualityId,
      voicingIndex: s.voicingIndex,
      overlayScale: s.overlayScale,
      bpm: s.bpm,
      groove: s.backingGroove,
      toneSettings: { ...s.toneSettings },
      bars: s.progressionBars.map((b) => ({
        root: b.root,
        qualityId: b.qualityId,
        roman: b.romanNumeral,
        fn: b.functionType,
        beats: b.beats,
      })),
      customPins: [...s.customPins],
    };
  },
  applyShareState: (share) =>
    set((s) => {
      const nextTuning =
        typeof share.tuningIdOrMidi === 'string'
          ? getTuningById(share.tuningIdOrMidi)
          : createCustomTuning(share.tuningIdOrMidi, 'Shared Tuning');
      guitarSynth.updateToneSettings(share.toneSettings);
      const nextBars =
        share.bars && share.bars.length > 0
          ? share.bars.map((b, idx) =>
              buildProgressionBar(
                `shared-bar-${idx}-${Date.now()}`,
                b.root,
                b.qualityId,
                b.roman,
                b.fn,
                b.beats,
                share.root,
                s.keyMode,
              ),
            )
          : s.progressionBars;
      backingEngine.updateBars(nextBars, nextTuning);
      backingEngine.updateConfig({ bpm: share.bpm, groove: share.groove, loopRange: null });

      return {
        activeSpace: share.space,
        workbenchSubView: share.subView,
        tuning: nextTuning,
        fretCount: share.fretCount,
        fretRange: [0, share.fretCount],
        leftHanded: share.leftHanded,
        labelMode: share.labelMode,
        root: share.root,
        scaleId: share.scaleId,
        positionSystem: share.positionSystem,
        positionIndex: share.positionIndex,
        chordQualityId: share.chordQualityId,
        voicingIndex: share.voicingIndex,
        overlayScale: share.overlayScale,
        bpm: share.bpm,
        backingGroove: share.groove,
        toneSettings: guitarSynth.getToneSettings(),
        progressionBars: nextBars,
        activeBarIndex: 0,
        customPins: share.customPins ?? s.customPins,
      };
    }),
  toggleBookmark: ({ kind, targetId, titleZh, subtitleEn, deepLink }) =>
    set((s) => {
      const id = makeBookmarkId(kind, targetId);
      const exists = s.bookmarks.some((b) => b.id === id);
      const next = exists
        ? s.bookmarks.filter((b) => b.id !== id)
        : [
            {
              id,
              kind,
              targetId,
              titleZh,
              subtitleEn,
              deepLink,
              createdAt: Date.now(),
            },
            ...s.bookmarks,
          ];
      saveBookmarks(next);
      return { bookmarks: next };
    }),
  openDeepLink: (payload) => {
    backingEngine.stop();
    lickPlayer.stop();
    guitarSynth.stopAll();
    const cur = get();

    const nextPartial: Partial<AppState> = {
      activeSpace: payload.space,
      searchModalOpen: false,
      bookmarksDrawerOpen: false,
      backingPlaying: false,
      isPlaying: false,
      activePlayingNote: null,
      activePlayingIndex: -1,
    };

    if (payload.subView) nextPartial.workbenchSubView = payload.subView;
    if (payload.atlasTab) nextPartial.atlasTab = payload.atlasTab;
    if (payload.learningTab) nextPartial.learningTab = payload.learningTab;
    if (payload.topicId) nextPartial.activeTopicId = payload.topicId;
    if (payload.lessonId) nextPartial.activeLessonId = payload.lessonId;
    if (payload.tuningId) nextPartial.tuning = getTuningById(payload.tuningId);
    if (payload.root !== undefined) nextPartial.root = payload.root;
    if (payload.scaleId) {
      nextPartial.scaleId = payload.scaleId;
      nextPartial.positionIndex = payload.positionIndex ?? 0;
    }
    if (payload.positionSystem) nextPartial.positionSystem = payload.positionSystem;
    if (payload.chordQualityId) {
      nextPartial.chordQualityId = payload.chordQualityId;
      nextPartial.voicingIndex = 0;
    }
    if (payload.overlayScale !== undefined) nextPartial.overlayScale = payload.overlayScale;
    if (payload.labelMode) nextPartial.labelMode = payload.labelMode;

    if (payload.tonePreset) {
      guitarSynth.updateToneSettings(payload.tonePreset);
      nextPartial.toneSettings = guitarSynth.getToneSettings();
    }

    if (payload.progressionTemplateId) {
      const tpl = getProgressionTemplateById(payload.progressionTemplateId);
      const targetRoot = payload.root !== undefined ? payload.root : tpl.defaultKeyRoot;
      const bars = instantiateProgressionTemplate(tpl, targetRoot);
      nextPartial.root = targetRoot;
      nextPartial.keyMode = tpl.keyMode;
      nextPartial.progressionTemplateId = tpl.id;
      nextPartial.progressionBars = bars;
      nextPartial.bpm = tpl.defaultBpm;
      nextPartial.backingGroove = tpl.groove;
      nextPartial.activeBarIndex = 0;
      nextPartial.loopRange = null;
      backingEngine.updateBars(bars, nextPartial.tuning ?? cur.tuning);
    }

    if (payload.customBars && payload.customBars.length > 0) {
      const targetRoot = payload.root !== undefined ? payload.root : cur.root;
      const bars = payload.customBars.map((spec, idx) =>
        buildProgressionBar(
          `dl-bar-${idx}-${Date.now()}`,
          spec.root,
          spec.qualityId,
          spec.roman,
          spec.fn,
          spec.beats ?? 4,
          targetRoot,
          cur.keyMode,
        ),
      );
      nextPartial.progressionBars = bars;
      nextPartial.activeBarIndex = 0;
      nextPartial.loopRange = null;
      backingEngine.updateBars(bars, nextPartial.tuning ?? cur.tuning);
    }

    if (payload.space === 'atlas' && payload.focusItemId) {
      if (payload.atlasTab === 'graph') {
        nextPartial.selectedAtlasNodeId = payload.focusItemId;
      } else if (payload.atlasTab === 'styles') {
        nextPartial.activeStyleId = payload.focusItemId as StyleLick['styleId'];
      } else if (payload.atlasTab === 'encyclopedia') {
        nextPartial.activeTopicId = payload.focusItemId;
      }
    }

    set(nextPartial);
  },

  updateToneSettings: (partial) => {
    guitarSynth.updateToneSettings(partial);
    set({ toneSettings: guitarSynth.getToneSettings() });
  },
  setBpm: (bpm) => {
    const clamped = Math.max(40, Math.min(240, Math.round(bpm)));
    backingEngine.updateConfig({ bpm: clamped });
    set({ bpm: clamped });
  },
  setPlaybackState: (isPlaying, note = null, index = -1) =>
    set({
      isPlaying,
      activePlayingNote: note,
      activePlayingIndex: index,
    }),
  setSampleStatus: (sampleStatus) => set({ sampleStatus }),
  setForcePhysicalFallback: (enabled) => {
    guitarSynth.setForcePhysicalFallback(enabled);
    set({ forcePhysicalFallback: enabled, sampleStatus: guitarSynth.getSampleStatus() });
  },
  stopPlayback: () => {
    backingEngine.stop();
    guitarSynth.stopAll();
    set({
      backingPlaying: false,
      isPlaying: false,
      activePlayingNote: null,
      activePlayingIndex: -1,
    });
  },
}));
