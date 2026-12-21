import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Disc,
  Flame,
  Music2,
  Play,
  Repeat,
  Sliders,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { guitarSynth, lickPlayer, type PlayableFretNote } from '../../audio';
import { makeBookmarkId } from '../../core/storage/bookmarks';
import {
  getLicksByStyle,
  techniqueToTabSymbol,
  type StyleLick,
} from '../../data/styleLicks';
import { STYLE_PROFILES, getStyleProfileById } from '../../data/styleProfiles';
import {
  SCALE_FAMILIES,
  buildScaleContext,
  computeScaleFretNodes,
  createNote,
  getDiatonicBrightnessSpectrum,
  getScaleById,
  getScalesByFamily,
  getTuningById,
  normalizePitchClass,
  type FretNode,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { FretboardSVG } from '../fretboard/FretboardSVG';
import { TabNotationSVG, type NotationEntry } from '../notation/TabNotationSVG';

export const StylesAndScalesLab: React.FC = () => {
  const activeStyleId = useAppStore((s) => s.activeStyleId);
  const setActiveStyleId = useAppStore((s) => s.setActiveStyleId);
  const openDeepLink = useAppStore((s) => s.openDeepLink);
  const updateToneSettings = useAppStore((s) => s.updateToneSettings);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  const [section, setSection] = useState<'styles' | 'families'>('styles');
  const [activeLickIdx, setActiveLickIdx] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState<0.6 | 0.8 | 1>(1);
  const [loopLick, setLoopLick] = useState(false);
  const [isLickPlaying, setIsLickPlaying] = useState(false);
  const [activeEventIdx, setActiveEventIdx] = useState(-1);
  const [activeLickNote, setActiveLickNote] = useState<PlayableFretNote | null>(null);
  const [toneAppliedToast, setToneAppliedToast] = useState(false);

  const styleProfile = getStyleProfileById(activeStyleId);
  const styleLicks = useMemo(() => getLicksByStyle(activeStyleId), [activeStyleId]);
  const activeLick: StyleLick = styleLicks[Math.min(activeLickIdx, Math.max(0, styleLicks.length - 1))];

  useEffect(() => {
    setActiveLickIdx(0);
    lickPlayer.stop();
    setIsLickPlaying(false);
    setActiveEventIdx(-1);
    setActiveLickNote(null);
  }, [activeStyleId]);

  useEffect(() => {
    return () => {
      lickPlayer.stop();
    };
  }, []);

  // Build Fretboard & Technique-annotated TAB for active StyleLick
  const lickVisuals = useMemo(() => {
    const tuning = getTuningById(activeLick.tuningId);
    const scale = getScaleById(activeLick.scaleId);
    const scaleCtx = buildScaleContext(activeLick.keyRoot, scale);
    const bgScaleNodes = computeScaleFretNodes(tuning, 22, activeLick.keyRoot, scale);

    // Collect all fret coordinates used in this lick
    const lickCoordSet = new Set<string>();
    for (const ev of activeLick.events) {
      for (const n of ev.notes) lickCoordSet.add(`${n.stringIndex}-${n.fret}`);
    }

    // Merge scale nodes + lick notes so lick notes stand out as foreground targets
    const nodeMap = new Map<string, FretNode>();
    for (const n of bgScaleNodes) {
      const k = `${n.stringIndex}-${n.fret}`;
      nodeMap.set(k, {
        ...n,
        isChordTone: lickCoordSet.has(k),
      });
    }
    for (const ev of activeLick.events) {
      for (const ln of ev.notes) {
        const k = `${ln.stringIndex}-${ln.fret}`;
        if (!nodeMap.has(k)) {
          const midi = tuning.openStringMidi[ln.stringIndex] + ln.fret;
          const pc = normalizePitchClass(midi);
          nodeMap.set(k, {
            stringIndex: ln.stringIndex,
            fret: ln.fret,
            note: createNote(midi, scaleCtx.spellingMap.get(pc)),
            role: 'characteristic',
            isChordTone: true,
          });
        }
      }
    }

    const tabEntries: NotationEntry[] = activeLick.events.map((ev) => {
      const firstTech = ev.notes.find((n) => n.technique && n.technique !== 'pick')?.technique;
      return {
        technique: techniqueToTabSymbol(firstTech),
        annotation: ev.annotationZh,
        nodes: ev.notes.map((ln) => {
          const midi = tuning.openStringMidi[ln.stringIndex] + ln.fret;
          const pc = normalizePitchClass(midi);
          const scNote = scaleCtx.pcToScaleNote.get(pc);
          return {
            stringIndex: ln.stringIndex,
            fret: ln.fret,
            note: createNote(midi, scNote?.spelling),
            role: scNote?.role ?? 'characteristic',
            isChordTone: true,
          };
        }),
      };
    });

    const lickFrets = activeLick.events.flatMap((e) => e.notes.map((n) => n.fret));
    const minF = lickFrets.length ? Math.max(0, Math.min(...lickFrets) - 1) : 0;
    const maxF = lickFrets.length ? Math.min(22, Math.max(...lickFrets) + 2) : 12;

    return {
      tuning,
      scale,
      scaleCtx,
      nodes: Array.from(nodeMap.values()),
      tabEntries,
      focusRange: [minF, maxF] as [number, number],
    };
  }, [activeLick]);

  const handleToggleLickPlay = async () => {
    if (isLickPlaying) {
      lickPlayer.stop();
      setIsLickPlaying(false);
      setActiveEventIdx(-1);
      setActiveLickNote(null);
      return;
    }
    // Automatically match the lick's studio tone preset
    updateToneSettings(activeLick.tonePreset);
    setIsLickPlaying(true);
    await lickPlayer.play(
      activeLick,
      speedMultiplier,
      loopLick,
      (evIdx, note) => {
        setActiveEventIdx(evIdx);
        setActiveLickNote(note);
      },
      () => {
        setIsLickPlaying(false);
        setActiveEventIdx(-1);
        setActiveLickNote(null);
      },
    );
  };

  const handleApplyStyleTone = () => {
    updateToneSettings(styleProfile.toneReference.preset);
    setToneAppliedToast(true);
    window.setTimeout(() => setToneAppliedToast(false), 1800);
  };

  const isStyleBookmarked = bookmarks.some(
    (b) => b.id === makeBookmarkId('style', styleProfile.id),
  );

  const auditionScaleSample = (scaleId: string) => {
    const sc = getScaleById(scaleId);
    const baseMidi = 57; // A3
    const seq = [...sc.intervals, 12].map((semi) => ({
      midi: baseMidi + semi,
      stringIndex: 3,
      fret: 2,
    }));
    void guitarSynth.playSequence(seq, 132);
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode switcher: 6 Guitar Styles Lab vs 5 Scale Families */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-[#131A26] p-1 rounded-xl border border-slate-700/45">
          <button
            type="button"
            onClick={() => setSection('styles')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              section === 'styles'
                ? 'bg-sky-500/20 text-sky-100 border border-sky-400/45'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Disc className="w-4 h-4" /> 六大电吉他风格实战馆 (12 条示范乐句)
          </button>
          <button
            type="button"
            onClick={() => {
              lickPlayer.stop();
              setIsLickPlaying(false);
              setSection('families');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              section === 'families'
                ? 'bg-amber-500/20 text-amber-100 border border-amber-400/45'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Music2 className="w-4 h-4" /> 五大音阶家族区分化教学
          </button>
        </div>
      </div>

      {section === 'styles' ? (
        <div className="space-y-4">
          {/* 6 Electric Guitar Style Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {STYLE_PROFILES.map((st) => {
              const active = st.id === activeStyleId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStyleId(st.id)}
                  className={`rounded-xl p-3 text-left border transition cursor-pointer ${
                    active
                      ? 'bg-[#1A2436] text-white shadow-md'
                      : 'bg-[#131A26] border-slate-700/45 text-slate-300 hover:border-slate-500'
                  }`}
                  style={{
                    borderColor: active ? st.accentHex : undefined,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: st.accentHex }}
                    />
                    <span className="text-sm font-extrabold truncate">{st.nameZh}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate">{st.nameEn}</div>
                </button>
              );
            })}
          </div>

          {/* Interactive Demonstration Lick / Riff Player Stage */}
          <section className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border"
                    style={{
                      color: styleProfile.accentHex,
                      borderColor: `${styleProfile.accentHex}66`,
                      backgroundColor: `${styleProfile.accentHex}18`,
                    }}
                  >
                    示范乐句引擎 · Lick Player
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-white">
                    {activeLick.titleZh}
                  </h2>
                  <span className="text-xs text-slate-400 hidden sm:inline">
                    {activeLick.titleEn}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{activeLick.descriptionZh}</p>
              </div>

              {/* Lick switcher (Lick #1 / Lick #2) */}
              <div className="flex items-center gap-1.5">
                {styleLicks.map((lk, idx) => (
                  <button
                    key={lk.id}
                    type="button"
                    onClick={() => {
                      lickPlayer.stop();
                      setIsLickPlaying(false);
                      setActiveEventIdx(-1);
                      setActiveLickNote(null);
                      setActiveLickIdx(idx);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      idx === activeLickIdx
                        ? 'bg-sky-500/20 text-sky-100 border-sky-400/50'
                        : 'bg-[#0B0F17] text-slate-400 border-slate-700/60 hover:text-slate-200'
                    }`}
                  >
                    示范句 #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Playback & Speed Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#0B0F17] px-3.5 py-2.5 rounded-xl border border-slate-700/50">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleLickPlay}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    isLickPlaying
                      ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                      : 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50'
                  }`}
                >
                  {isLickPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" /> 停止示范句
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" /> 试听示范乐句 ({Math.round(activeLick.bpm * speedMultiplier)} BPM)
                    </>
                  )}
                </button>

                {/* Practice Speed (60% / 80% / 100%) */}
                <div className="flex items-center gap-1 bg-[#131A26] p-0.5 rounded-lg border border-slate-700/50 text-xs">
                  {([0.6, 0.8, 1] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeedMultiplier(sp)}
                      className={`px-2 py-1 rounded font-mono font-semibold cursor-pointer ${
                        speedMultiplier === sp
                          ? 'bg-sky-500/25 text-sky-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {Math.round(sp * 100)}%
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setLoopLick(!loopLick)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    loopLick
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45'
                      : 'bg-[#131A26] text-slate-400 border-slate-700/60'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" /> 循环跟练
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400">
                  调弦：<strong className="text-slate-200">{lickVisuals.tuning.name}</strong> · 音阶：
                  <strong className="text-amber-300">{lickVisuals.scale.nameZh}</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openDeepLink({
                      space: 'workbench',
                      subView: 'scales',
                      tuningId: activeLick.tuningId,
                      root: activeLick.keyRoot,
                      scaleId: activeLick.scaleId,
                      tonePreset: activeLick.tonePreset,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-100 border border-sky-400/45 cursor-pointer"
                >
                  载入工作台拆解 <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live Synchronized Fretboard */}
            <FretboardSVG
              tuning={lickVisuals.tuning}
              fretCount={22}
              labelMode="note"
              nodes={lickVisuals.nodes}
              spellingMap={lickVisuals.scaleCtx.spellingMap}
              focusRange={lickVisuals.focusRange}
              dualLayerMode
              activePlayingNote={activeLickNote}
              onNoteClick={(node) => {
                void guitarSynth.playNote(node.note.midi);
              }}
            />

            {/* Live Synchronized Technique-Annotated TAB */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span>
                  同步电吉他技法 TAB（b=全音推弦 · ½b=半音推弦 · h=击弦 · p=勾弦 · /=滑音 · PM=手掌闷音）
                </span>
                {activeEventIdx >= 0 && activeLick.events[activeEventIdx]?.annotationZh && (
                  <span className="text-emerald-300 font-semibold">
                    当前要点：{activeLick.events[activeEventIdx].annotationZh}
                  </span>
                )}
              </div>
              <TabNotationSVG
                tuning={lickVisuals.tuning}
                entries={lickVisuals.tabEntries}
                activeIndex={activeEventIdx}
                onEntryClick={(entry) => {
                  entry.nodes.forEach((n) => void guitarSynth.playNote(n.note.midi));
                }}
              />
            </div>
          </section>

          {/* Style Profile Knowledge Grid (Scales/Tunings + Techniques + Tone Reference) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 4 cols: Summary, Tunings, Scales & Progressions */}
            <div className="lg:col-span-4 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {styleProfile.nameZh} · {styleProfile.nameEn}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {styleProfile.summaryZh}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      kind: 'style',
                      targetId: styleProfile.id,
                      titleZh: `${styleProfile.nameZh}风格实战`,
                      subtitleEn: styleProfile.nameEn,
                      deepLink: { space: 'atlas', atlasTab: 'styles', focusItemId: styleProfile.id },
                    })
                  }
                  className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${
                    isStyleBookmarked
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                      : 'bg-[#0B0F17] text-slate-400 border-slate-700/60'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isStyleBookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">核心常用音阶（一键载入工作台）：</span>
                <div className="flex flex-wrap gap-1.5">
                  {styleProfile.coreScaleIds.map((sid) => {
                    const sc = getScaleById(sid);
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() =>
                          openDeepLink({
                            space: 'workbench',
                            subView: 'scales',
                            tuningId: styleProfile.recommendedTuningIds[0],
                            scaleId: sid,
                            tonePreset: styleProfile.toneReference.preset,
                          })
                        }
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0B0F17] hover:bg-sky-500/20 text-sky-200 border border-slate-700/60 cursor-pointer"
                      >
                        {sc.nameZh}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">典型和声进行（点击直接启动伴奏）：</span>
                {styleProfile.typicalProgressions.map((prog) => (
                  <button
                    key={prog.labelZh}
                    type="button"
                    onClick={() =>
                      openDeepLink({
                        space: 'workbench',
                        subView: 'progression',
                        progressionTemplateId: prog.templateId,
                        tonePreset: styleProfile.toneReference.preset,
                      })
                    }
                    className="w-full text-left px-3 py-2 rounded-lg bg-[#0B0F17] hover:bg-emerald-500/15 border border-slate-700/60 hover:border-emerald-400/45 transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-slate-100">{prog.labelZh}</div>
                    <div className="text-[11px] font-mono text-amber-300 mt-0.5">{prog.numerals}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Middle 4 cols: Signature Techniques */}
            <div className="lg:col-span-4 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-100">标志性电吉他技法与 Riff 语法</h3>
              <div className="space-y-2.5">
                {styleProfile.signatureTechniquesZh.map((tech) => (
                  <div
                    key={tech.nameEn}
                    className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100">{tech.nameZh}</span>
                      <span className="text-[10px] font-mono text-sky-300">{tech.nameEn}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{tech.tipZh}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 4 cols: Studio Tone Reference + One-Click Apply */}
            <div className="lg:col-span-4 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-slate-100">推荐音色与效果链参考</h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      styleProfile.toneReference.preset.mode === 'overdrive'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                        : 'bg-sky-500/20 text-sky-200 border-sky-400/40'
                    }`}
                  >
                    {styleProfile.toneReference.preset.mode === 'overdrive' ? (
                      <>
                        <Flame className="w-3 h-3" /> Overdrive
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" /> Clean
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {styleProfile.toneReference.summaryZh}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['Gain 增益', styleProfile.toneReference.preset.gain],
                      ['Tone 音色', styleProfile.toneReference.preset.tone],
                      ['Reverb 混响', styleProfile.toneReference.preset.reverb],
                      ['Delay 延迟', styleProfile.toneReference.preset.delay],
                    ] as const
                  ).map(([label, val]) => (
                    <div
                      key={label}
                      className="rounded-lg bg-[#0B0F17] border border-slate-700/50 px-3 py-2"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{label}</span>
                        <span className="font-mono text-slate-200">{Math.round(val * 100)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-sky-400"
                          style={{ width: `${Math.round(val * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleApplyStyleTone}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border border-amber-400/45 transition cursor-pointer"
              >
                {toneAppliedToast
                  ? '✓ 已同步应用至全局电吉他音箱引擎！'
                  : `一键应用 ${styleProfile.nameZh} 推荐音色预设`}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 5 Scale Families Differentiated Teaching View */
        <div className="space-y-4">
          {/* Diatonic Brightness Spectrum Banner */}
          <div className="rounded-xl border border-amber-400/30 bg-[#131A26] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-amber-200">
                七大教会调式明暗光谱快速平行对比（以 A 为主音试听）
              </h2>
              <span className="text-[11px] text-slate-400">Lydian (#4 最亮) → Locrian (b2/b5 最暗)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {getDiatonicBrightnessSpectrum().map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => auditionScaleSample(m.id)}
                  className="rounded-lg bg-[#0B0F17] hover:bg-amber-500/15 border border-slate-700/60 hover:border-amber-400/45 p-2.5 text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px] text-amber-300 font-mono">
                    <span>#{idx + 1}</span>
                    <Volume2 className="w-3 h-3" />
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{m.nameZh}</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                    {m.formulaText}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {SCALE_FAMILIES.map((fam) => {
            const members = getScalesByFamily(fam.id);
            return (
              <div
                key={fam.id}
                className="rounded-xl border border-slate-700/45 bg-[#131A26] p-4 space-y-3"
              >
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {fam.nameZh}{' '}
                    <span className="text-xs font-normal text-sky-300 ml-1">{fam.nameEn}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{fam.summaryZh}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  {members.map((sc) => (
                    <div
                      key={sc.id}
                      className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm font-bold text-slate-100">{sc.nameZh}</span>
                          <button
                            type="button"
                            onClick={() => auditionScaleSample(sc.id)}
                            className="p-1 rounded bg-[#131A26] text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                            title="试听音阶色彩"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] font-mono text-amber-300">{sc.formulaText}</div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{sc.moodZh}</p>
                        <div className="text-[10px] text-slate-400">
                          适用和弦：<span className="text-sky-300 font-mono">{sc.suitableChords.join(', ')}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openDeepLink({
                            space: 'workbench',
                            subView: 'scales',
                            scaleId: sc.id,
                          })
                        }
                        className="w-full py-1.5 rounded-lg text-[11px] font-semibold bg-[#131A26] hover:bg-sky-500/25 text-sky-200 border border-slate-700/60 cursor-pointer"
                      >
                        载入工作台演练 →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
