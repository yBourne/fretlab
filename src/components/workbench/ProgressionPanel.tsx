import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Drum,
  Guitar,
  Music,
  Play,
  Plus,
  Repeat,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { backingEngine, computeTapTempoBpm, guitarSynth } from '../../audio';
import {
  PROGRESSION_TEMPLATES,
  type DrumGrooveId,
} from '../../data/progressionTemplates';
import {
  ROOT_OPTIONS,
  deriveDiatonicChords,
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getScaleById,
  normalizePitchClass,
  recommendSoloScale,
  type HarmonyFunctionType,
  type KeyMode,
  type PitchClass,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

const FN_BADGE_STYLES: Record<HarmonyFunctionType, string> = {
  tonic: 'bg-sky-500/18 text-sky-200 border-sky-400/40',
  subdominant: 'bg-amber-500/18 text-amber-200 border-amber-400/40',
  dominant: 'bg-rose-500/18 text-rose-200 border-rose-400/40',
  borrowed: 'bg-purple-500/18 text-purple-200 border-purple-400/40',
  'secondary-dominant': 'bg-orange-500/18 text-orange-200 border-orange-400/40',
  'tritone-sub': 'bg-cyan-500/18 text-cyan-200 border-cyan-400/40',
};

const GROOVE_OPTIONS: ReadonlyArray<{ id: DrumGrooveId; label: string }> = [
  { id: 'rock', label: 'Rock 摇滚' },
  { id: 'blues', label: 'Blues 摇摆' },
  { id: 'funk', label: 'Funk 切分' },
  { id: 'jazz', label: 'Jazz 爵士' },
  { id: 'metronome', label: '仅节拍器' },
];

export const ProgressionPanel: React.FC = () => {
  const tuning = useAppStore((s) => s.tuning);
  const root = useAppStore((s) => s.root);
  const setRoot = useAppStore((s) => s.setRoot);
  const keyMode = useAppStore((s) => s.keyMode);
  const setKeyMode = useAppStore((s) => s.setKeyMode);
  const diatonicChordType = useAppStore((s) => s.diatonicChordType);
  const setDiatonicChordType = useAppStore((s) => s.setDiatonicChordType);

  const progressionTemplateId = useAppStore((s) => s.progressionTemplateId);
  const progressionBars = useAppStore((s) => s.progressionBars);
  const loadProgressionTemplate = useAppStore((s) => s.loadProgressionTemplate);
  const addProgressionBar = useAppStore((s) => s.addProgressionBar);
  const removeProgressionBar = useAppStore((s) => s.removeProgressionBar);
  const moveProgressionBar = useAppStore((s) => s.moveProgressionBar);
  const updateProgressionBar = useAppStore((s) => s.updateProgressionBar);

  const backingPlaying = useAppStore((s) => s.backingPlaying);
  const setBackingPlaying = useAppStore((s) => s.setBackingPlaying);
  const activeBarIndex = useAppStore((s) => s.activeBarIndex);
  const setActiveBarIndex = useAppStore((s) => s.setActiveBarIndex);
  const activeBeat = useAppStore((s) => s.activeBeat);
  const setBackingCursor = useAppStore((s) => s.setBackingCursor);
  const stopBacking = useAppStore((s) => s.stopBacking);

  const bpm = useAppStore((s) => s.bpm);
  const setBpm = useAppStore((s) => s.setBpm);
  const backingGroove = useAppStore((s) => s.backingGroove);
  const setBackingGroove = useAppStore((s) => s.setBackingGroove);
  const drumsEnabled = useAppStore((s) => s.drumsEnabled);
  const bassEnabled = useAppStore((s) => s.bassEnabled);
  const chordsEnabled = useAppStore((s) => s.chordsEnabled);
  const drumsVolume = useAppStore((s) => s.drumsVolume);
  const bassVolume = useAppStore((s) => s.bassVolume);
  const chordsVolume = useAppStore((s) => s.chordsVolume);
  const setBackingTrackToggle = useAppStore((s) => s.setBackingTrackToggle);
  const setBackingTrackVolume = useAppStore((s) => s.setBackingTrackVolume);
  const loopRange = useAppStore((s) => s.loopRange);
  const setLoopRange = useAppStore((s) => s.setLoopRange);

  const tapTimestamps = useRef<number[]>([]);
  const [editingBarIdx, setEditingBarIdx] = useState<number | null>(null);

  const diatonic = deriveDiatonicChords(root, keyMode);
  const activeBar = progressionBars[Math.min(activeBarIndex, Math.max(0, progressionBars.length - 1))];
  const soloTip = activeBar
    ? recommendSoloScale(activeBar.root, activeBar.qualityId, root, keyMode)
    : null;
  const activeSoloScale = activeBar ? getScaleById(activeBar.recommendedScaleId) : null;

  const auditionChord = (chordRoot: PitchClass, qualityId: string) => {
    const q = getChordQualityById(qualityId);
    const v = generateChordVoicings(tuning, chordRoot, q, { limit: 1 })[0];
    if (!v) return;
    const notes = v.frets
      .map((f, s) => (f === null ? null : { midi: tuning.openStringMidi[s] + f, stringIndex: s, fret: f }))
      .filter((x): x is NonNullable<typeof x> => x !== null);
    void guitarSynth.strumNotes(notes, 'down');
  };

  const handleToggleBacking = async () => {
    if (backingPlaying) {
      stopBacking();
      return;
    }
    setBackingPlaying(true);
    await backingEngine.start(
      progressionBars,
      tuning,
      {
        bpm,
        groove: backingGroove,
        drumsEnabled,
        bassEnabled,
        chordsEnabled,
        drumsVolume,
        bassVolume,
        chordsVolume,
        loopRange,
      },
      ({ barIndex, beatInBar }) => {
        setBackingCursor(barIndex, beatInBar);
      },
    );
  };

  const handleTapTempo = () => {
    const now = Date.now();
    const filtered = tapTimestamps.current.filter((t) => now - t < 2500);
    filtered.push(now);
    tapTimestamps.current = filtered;
    const calc = computeTapTempoBpm(filtered);
    if (calc !== null) setBpm(calc);
  };

  // Extra borrowed / secondary dominant quick choices for custom bar editing
  const colorChords: Array<{
    label: string;
    root: PitchClass;
    qualityId: string;
    roman: string;
    fn: HarmonyFunctionType;
  }> = [
    { label: 'bVII', root: normalizePitchClass(root + 10), qualityId: 'major', roman: 'bVII', fn: 'borrowed' },
    { label: 'iv', root: normalizePitchClass(root + 5), qualityId: 'minor', roman: 'iv', fn: 'borrowed' },
    { label: 'bVI', root: normalizePitchClass(root + 8), qualityId: 'major', roman: 'bVI', fn: 'borrowed' },
    { label: 'V7/V', root: normalizePitchClass(root + 2), qualityId: '7', roman: 'V7/V', fn: 'secondary-dominant' },
    { label: 'V7/ii', root: normalizePitchClass(root + 9), qualityId: '7', roman: 'V7/ii', fn: 'secondary-dominant' },
    { label: 'bII7 (三全音)', root: normalizePitchClass(root + 1), qualityId: '7', roman: 'bII7', fn: 'tritone-sub' },
  ];

  return (
    <div className="space-y-4">
      {/* Row 1: Backing Loop & Metronome Console + Live Solo Selection Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Backing Loop Mixer & Transport (7 cols) */}
        <div className="lg:col-span-7 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleBacking}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  backingPlaying
                    ? 'bg-rose-500/25 text-rose-100 border-rose-400/50 hover:bg-rose-500/35'
                    : 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50 hover:bg-emerald-500/35'
                }`}
              >
                {backingPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" /> 停止伴奏循环
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> 启动 Backing Loop 伴奏
                  </>
                )}
              </button>

              {/* Beat LEDs */}
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-700/60">
                {[0, 1, 2, 3].map((b) => {
                  const lit = backingPlaying && activeBeat === b;
                  return (
                    <span
                      key={b}
                      className={`w-2.5 h-2.5 rounded-full transition ${
                        lit
                          ? b === 0
                            ? 'bg-rose-400 shadow-[0_0_8px_#FB7185]'
                            : 'bg-emerald-400 shadow-[0_0_8px_#34D399]'
                          : 'bg-slate-700'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Tap Tempo + BPM */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTapTempo}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C2536] hover:bg-sky-500/20 text-sky-200 border border-slate-700/60 hover:border-sky-400/40 transition cursor-pointer"
              >
                Tap 测速
              </button>
              <label className="flex items-center gap-1.5 text-xs text-slate-300">
                <span className="text-slate-400">BPM</span>
                <input
                  type="number"
                  min={40}
                  max={240}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value) || 100)}
                  className="w-14 px-1.5 py-1 rounded bg-[#0B0F17] border border-slate-700/60 font-mono text-center text-xs text-slate-100"
                />
              </label>
            </div>
          </div>

          {/* Groove Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">鼓组律动：</span>
            {GROOVE_OPTIONS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setBackingGroove(g.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${
                  backingGroove === g.id
                    ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                    : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-200'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* 3-Track Mixer: Drums / Bass / Chords */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {(
              [
                { key: 'drums', label: '鼓组 / 节拍', enabled: drumsEnabled, vol: drumsVolume, icon: <Drum className="w-3.5 h-3.5" /> },
                { key: 'bass', label: '电贝斯根音', enabled: bassEnabled, vol: bassVolume, icon: <Music className="w-3.5 h-3.5" /> },
                { key: 'chords', label: '电吉他伴奏', enabled: chordsEnabled, vol: chordsVolume, icon: <Guitar className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tr) => (
              <div
                key={tr.key}
                className="rounded-lg bg-[#0B0F17] border border-slate-700/50 px-2.5 py-2 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => setBackingTrackToggle(tr.key, !tr.enabled)}
                  className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                    tr.enabled ? 'text-emerald-300' : 'text-slate-500 line-through'
                  }`}
                >
                  {tr.icon}
                  <span>{tr.label}</span>
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!tr.enabled}
                  value={Math.round(tr.vol * 100)}
                  onChange={(e) => setBackingTrackVolume(tr.key, Number(e.target.value) / 100)}
                  className="fl-slider w-16 disabled:opacity-40"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Live Solo Selection Card synced to active bar (5 cols) */}
        <div className="lg:col-span-5 min-w-0 rounded-xl border border-emerald-400/30 bg-gradient-to-br from-[#131A26] to-[#11202B] p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                实时 Solo 选音联动 · 第 {activeBarIndex + 1} 小节
              </span>
              <h2 className="text-xl font-extrabold text-white mt-0.5 font-mono">
                {activeBar ? formatUnicodeAccidental(activeBar.chordSymbol) : '—'}{' '}
                <span className="text-sm font-semibold text-sky-300">
                  ({activeBar?.romanNumeral})
                </span>
              </h2>
            </div>
            {activeSoloScale && (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0B0F17] text-amber-300 border border-amber-400/35 font-semibold shrink-0">
                推荐：{activeSoloScale.nameZh}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {soloTip?.tipZh ?? '点击任意小节或启动伴奏，上方指板将自动高亮当前和弦内音（前景大圆）与推荐 Solo 背景音阶。'}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/40 text-[11px] text-slate-400">
            <span>Lookahead 高精度调度（25ms 前瞻 / 零漂移）</span>
            <div className="flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-sky-400" />
              {loopRange ? (
                <button
                  type="button"
                  onClick={() => setLoopRange(null)}
                  className="text-sky-300 hover:underline cursor-pointer"
                >
                  循环第 {loopRange[0] + 1}–{loopRange[1] + 1} 小节（点击恢复全部）
                </button>
              ) : (
                <span>循环全部 {progressionBars.length} 小节</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Progression Templates + Custom Bar Sequencer */}
      <div className="rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-200 mr-1">经典和声模板：</span>
            {PROGRESSION_TEMPLATES.map((tpl) => {
              const active = tpl.id === progressionTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => loadProgressionTemplate(tpl.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-sky-100 border-sky-400/50'
                      : 'bg-[#0B0F17] text-slate-300 border-slate-700/60 hover:border-slate-500'
                  }`}
                >
                  {tpl.nameZh}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const first = diatonic[0];
              if (first) {
                const qId = diatonicChordType === 'seventh' ? first.seventhQualityId : first.triadQualityId;
                const rom = diatonicChordType === 'seventh' ? first.romanSeventh : first.romanTriad;
                addProgressionBar(first.root, qId, rom, first.functionType, 4);
              }
            }}
            disabled={progressionBars.length >= 16}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 disabled:opacity-40 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 新增小节 ({progressionBars.length}/16)
          </button>
        </div>

        {/* DAW Bar Sequencer Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-4 gap-2.5">
          {progressionBars.map((bar, idx) => {
            const isCurrent = idx === activeBarIndex;
            const inLoop =
              !loopRange || (idx >= loopRange[0] && idx <= loopRange[1]);
            const scaleMeta = getScaleById(bar.recommendedScaleId);

            return (
              <div
                key={bar.id}
                onClick={() => {
                  setActiveBarIndex(idx);
                  auditionChord(bar.root, bar.qualityId);
                }}
                className={`rounded-xl p-3 border transition cursor-pointer space-y-2 ${
                  isCurrent
                    ? 'bg-emerald-500/12 border-emerald-400/65 shadow-md shadow-emerald-500/10'
                    : 'bg-[#0B0F17] border-slate-700/60 hover:border-slate-500'
                } ${inLoop ? '' : 'opacity-45'}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-slate-400">小节 #{idx + 1}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${
                      FN_BADGE_STYLES[bar.functionType]
                    }`}
                  >
                    {bar.romanNumeral}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-extrabold font-mono text-slate-50">
                    {formatUnicodeAccidental(bar.chordSymbol)}
                  </span>
                  <span className="text-[10px] text-amber-300/90 truncate">
                    {scaleMeta.nameZh}
                  </span>
                </div>

                {/* Bar mini actions */}
                <div
                  className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="左移小节"
                      disabled={idx === 0}
                      onClick={() => moveProgressionBar(idx, idx - 1)}
                      className="p-1 rounded bg-[#131A26] text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="右移小节"
                      disabled={idx === progressionBars.length - 1}
                      onClick={() => moveProgressionBar(idx, idx + 1)}
                      className="p-1 rounded bg-[#131A26] text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBarIdx(editingBarIdx === idx ? null : idx)}
                      className="px-1.5 py-0.5 rounded bg-[#131A26] text-[10px] text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                    >
                      {editingBarIdx === idx ? '完成' : '换和弦'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="设为此小节起循环 2 小节"
                      onClick={() =>
                        setLoopRange([idx, Math.min(progressionBars.length - 1, idx + 1)])
                      }
                      className="px-1.5 py-0.5 rounded bg-[#131A26] text-[10px] text-slate-400 hover:text-emerald-300 cursor-pointer"
                    >
                      循环
                    </button>
                    <button
                      type="button"
                      title="删除小节"
                      disabled={progressionBars.length <= 1}
                      onClick={() => removeProgressionBar(idx)}
                      className="p-1 rounded bg-[#131A26] text-slate-400 hover:text-rose-300 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline Chord Editor for selected bar */}
        {editingBarIdx !== null && editingBarIdx < progressionBars.length && (
          <div className="rounded-lg bg-[#0B0F17] border border-sky-400/35 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-sky-300">
                为第 {editingBarIdx + 1} 小节替换和弦（顺阶或常用借用/次属和弦）：
              </span>
              <button
                type="button"
                onClick={() => setEditingBarIdx(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                关闭
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {diatonic.map((d) => {
                const qId = diatonicChordType === 'seventh' ? d.seventhQualityId : d.triadQualityId;
                const sym = diatonicChordType === 'seventh' ? d.seventhSymbol : d.triadSymbol;
                const rom = diatonicChordType === 'seventh' ? d.romanSeventh : d.romanTriad;
                return (
                  <button
                    key={d.degree}
                    type="button"
                    onClick={() => {
                      updateProgressionBar(editingBarIdx, d.root, qId, rom, d.functionType);
                      auditionChord(d.root, qId);
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#131A26] hover:bg-sky-500/20 text-slate-100 border border-slate-700/60 cursor-pointer"
                  >
                    {rom} · {formatUnicodeAccidental(sym)}
                  </button>
                );
              })}
              {colorChords.map((cc) => (
                <button
                  key={cc.label}
                  type="button"
                  onClick={() => {
                    updateProgressionBar(editingBarIdx, cc.root, cc.qualityId, cc.roman, cc.fn);
                    auditionChord(cc.root, cc.qualityId);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-500/15 hover:bg-purple-500/30 text-purple-200 border border-purple-400/35 cursor-pointer"
                >
                  {cc.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Row 3: Diatonic Chords & Harmony Functions Derivation Table */}
      <div className="rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-200">顺阶和弦自动推导：</span>
            <select
              aria-label="顺阶主调根音"
              value={root}
              onChange={(e) => setRoot(Number(e.target.value) as PitchClass)}
              className="bg-[#0B0F17] text-slate-100 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-700/60 cursor-pointer"
            >
              {ROOT_OPTIONS.map((r) => (
                <option key={r.pc} value={r.pc}>
                  {r.label} 调
                </option>
              ))}
            </select>

            <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50 text-xs">
              {(
                [
                  { id: 'major', label: '大调 Major' },
                  { id: 'natural-minor', label: '自然小调 Minor' },
                  { id: 'harmonic-minor', label: '和声小调 Harm.' },
                ] as Array<{ id: KeyMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setKeyMode(m.id)}
                  className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                    keyMode === m.id ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50 text-xs">
            <button
              type="button"
              onClick={() => setDiatonicChordType('triad')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                diatonicChordType === 'triad' ? 'bg-purple-500/25 text-purple-200' : 'text-slate-400'
              }`}
            >
              顺阶三和弦
            </button>
            <button
              type="button"
              onClick={() => setDiatonicChordType('seventh')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                diatonicChordType === 'seventh' ? 'bg-purple-500/25 text-purple-200' : 'text-slate-400'
              }`}
            >
              顺阶七和弦
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {diatonic.map((d) => {
            const qId = diatonicChordType === 'seventh' ? d.seventhQualityId : d.triadQualityId;
            const sym = diatonicChordType === 'seventh' ? d.seventhSymbol : d.triadSymbol;
            const rom = diatonicChordType === 'seventh' ? d.romanSeventh : d.romanTriad;

            return (
              <div
                key={d.degree}
                className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-2.5 flex flex-col justify-between gap-2 hover:border-sky-400/45 transition"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-mono font-bold text-slate-300">{rom}</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded border ${
                      FN_BADGE_STYLES[d.functionType]
                    }`}
                  >
                    {d.functionType === 'tonic'
                      ? '主 T'
                      : d.functionType === 'subdominant'
                        ? '下属 S'
                        : '属 D'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => auditionChord(d.root, qId)}
                  className="text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold font-mono text-white group-hover:text-sky-300 transition">
                      {formatUnicodeAccidental(sym)}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    addProgressionBar(d.root, qId, rom, d.functionType, 4);
                    auditionChord(d.root, qId);
                  }}
                  className="w-full py-1 rounded-md text-[11px] font-medium bg-[#131A26] hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-200 border border-slate-700/50 transition cursor-pointer"
                >
                  + 加入进行
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
