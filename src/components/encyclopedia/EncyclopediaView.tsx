import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  Layers,
  Play,
  Sliders,
  Sparkles,
  Square,
} from 'lucide-react';
import { guitarSynth } from '../../audio';
import { makeBookmarkId } from '../../core/storage/bookmarks';
import {
  getTopicById,
  getTopicsBySection,
  type ComparisonBar,
} from '../../data/advancedTopics';
import { ATLAS_NODES } from '../../data/atlasGraph';
import { getLessonById } from '../../data/lessons';
import {
  computeArpeggioNodes,
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getTuningById,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { FretboardSVG } from '../fretboard/FretboardSVG';
import { TopicVisualDiagrams } from './TopicVisualDiagrams';

export const EncyclopediaView: React.FC = () => {
  const activeTopicId = useAppStore((s) => s.activeTopicId);
  const setActiveTopicId = useAppStore((s) => s.setActiveTopicId);
  const openDeepLink = useAppStore((s) => s.openDeepLink);
  const updateToneSettings = useAppStore((s) => s.updateToneSettings);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  const advancedList = useMemo(() => getTopicsBySection('advanced-theory'), []);
  const arrangementList = useMemo(() => getTopicsBySection('arrangement'), []);
  const topic = useMemo(() => getTopicById(activeTopicId), [activeTopicId]);

  const [playingVariant, setPlayingVariant] = useState<'A' | 'B' | 'AB' | null>(null);
  const [activePreviewVariant, setActivePreviewVariant] = useState<'A' | 'B'>('B');
  const [activeBarIdx, setActiveBarIdx] = useState(0);
  const timersRef = useRef<number[]>([]);

  const stopABPlayback = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    guitarSynth.stopAll();
    setPlayingVariant(null);
  };

  useEffect(() => {
    stopABPlayback();
    setActivePreviewVariant('B');
    setActiveBarIdx(0);
    return () => stopABPlayback();
  }, [activeTopicId]);

  const stdTuning = useMemo(() => getTuningById('standard-e'), []);

  const strumBar = (bar: ComparisonBar, toneMode?: 'clean' | 'overdrive') => {
    if (toneMode) {
      updateToneSettings(
        toneMode === 'overdrive'
          ? { mode: 'overdrive', gain: 0.65, tone: 0.68, reverb: 0.24, delay: 0.14 }
          : { mode: 'clean', gain: 0.28, tone: 0.74, reverb: 0.36, delay: 0.18 },
      );
    }
    const q = getChordQualityById(bar.qualityId);
    const v = generateChordVoicings(stdTuning, bar.root, q, { limit: 1 })[0];
    if (!v) return;
    const notes = v.frets
      .map((f, s) =>
        f === null ? null : { midi: stdTuning.openStringMidi[s] + f, stringIndex: s, fret: f },
      )
      .filter((x): x is NonNullable<typeof x> => x !== null);
    void guitarSynth.strumNotes(notes, 'down');
  };

  const playVariant = (mode: 'A' | 'B' | 'AB') => {
    if (playingVariant === mode) {
      stopABPlayback();
      return;
    }
    stopABPlayback();
    setPlayingVariant(mode);

    const barMs = Math.round((60000 / topic.comparison.bpm) * 2.2); // brisk musical demo bar length
    const schedule: Array<{ variant: 'A' | 'B'; idx: number; bar: ComparisonBar; toneMode?: 'clean' | 'overdrive' }> = [];

    if (mode === 'A' || mode === 'AB') {
      topic.comparison.variantA.bars.forEach((bar, idx) =>
        schedule.push({ variant: 'A', idx, bar, toneMode: topic.comparison.variantA.toneMode }),
      );
    }
    if (mode === 'B' || mode === 'AB') {
      topic.comparison.variantB.bars.forEach((bar, idx) =>
        schedule.push({ variant: 'B', idx, bar, toneMode: topic.comparison.variantB.toneMode }),
      );
    }

    schedule.forEach((step, stepIdx) => {
      const tid = window.setTimeout(() => {
        setActivePreviewVariant(step.variant);
        setActiveBarIdx(step.idx);
        strumBar(step.bar, step.toneMode);
      }, stepIdx * barMs);
      timersRef.current.push(tid);
    });

    const endId = window.setTimeout(() => {
      setPlayingVariant(null);
    }, schedule.length * barMs + 250);
    timersRef.current.push(endId);
  };

  // Synchronized Demo Fretboard for currently active A/B bar
  const previewBoard = useMemo(() => {
    const bars =
      activePreviewVariant === 'A'
        ? topic.comparison.variantA.bars
        : topic.comparison.variantB.bars;
    const bar = bars[Math.min(activeBarIdx, Math.max(0, bars.length - 1))];
    const q = getChordQualityById(bar.qualityId);
    const voicing = generateChordVoicings(stdTuning, bar.root, q, { limit: 1 })[0] ?? null;
    const nodes = computeArpeggioNodes(stdTuning, 22, bar.root, q, undefined, voicing);
    return { bar, voicing, nodes };
  }, [topic, activePreviewVariant, activeBarIdx, stdTuning]);

  const isBookmarked = bookmarks.some((b) => b.id === makeBookmarkId('topic', topic.id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 3 cols: Categorized 11 Topics Navigator */}
      <aside className="lg:col-span-3 min-w-0 space-y-3">
        {/* 7 Advanced Theory Topics */}
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] p-3 space-y-2">
          <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-purple-300">
            <Layers className="w-3.5 h-3.5" />
            <span>七大进阶乐理专题 (7)</span>
          </div>
          <div className="space-y-1">
            {advancedList.map((item, idx) => {
              const active = item.id === topic.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTopicId(item.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition cursor-pointer border ${
                    active
                      ? 'bg-purple-500/20 text-white border-purple-400/50 font-bold'
                      : 'bg-[#0B0F17]/70 text-slate-300 border-transparent hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <div className="truncate">
                    {idx + 1}. {item.titleZh}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{item.titleEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Electric Guitar Arrangement Topics */}
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] p-3 space-y-2">
          <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-sky-300">
            <Sliders className="w-3.5 h-3.5" />
            <span>四大电吉他编曲专题 (4)</span>
          </div>
          <div className="space-y-1">
            {arrangementList.map((item, idx) => {
              const active = item.id === topic.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTopicId(item.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition cursor-pointer border ${
                    active
                      ? 'bg-sky-500/20 text-white border-sky-400/50 font-bold'
                      : 'bg-[#0B0F17]/70 text-slate-300 border-transparent hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <div className="truncate">
                    {idx + 1}. {item.titleZh}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{item.titleEn}</div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right 9 cols: Interactive Article + Visual Diagram + Live A/B Audio Comparison Studio */}
      <article className="lg:col-span-9 min-w-0 space-y-4">
        {/* Header & Key Takeaways */}
        <div className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                    topic.section === 'arrangement'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/35'
                      : 'bg-purple-500/15 text-purple-300 border-purple-400/35'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {topic.section === 'arrangement' ? '电吉他编曲实战' : '进阶和声乐理'}
                </span>
                <span className="text-xs text-slate-400 font-medium">{topic.titleEn}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">{topic.titleZh}</h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{topic.taglineZh}</p>
            </div>

            <button
              type="button"
              title={isBookmarked ? '取消书签收藏' : '收藏此专题'}
              onClick={() =>
                toggleBookmark({
                  kind: 'topic',
                  targetId: topic.id,
                  titleZh: topic.titleZh,
                  subtitleEn: topic.titleEn,
                  deepLink: { space: 'atlas', atlasTab: 'encyclopedia', topicId: topic.id },
                })
              }
              className={`p-2 rounded-xl border transition cursor-pointer shrink-0 ${
                isBookmarked
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  : 'bg-[#0B0F17] text-slate-400 border-slate-700/60 hover:text-amber-300'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Key Takeaways */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {topic.keyTakeawaysZh.map((take, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-3 text-xs text-slate-200 leading-relaxed"
              >
                <span className="text-[10px] font-mono font-bold text-sky-400 block mb-1">
                  KEY POINT 0{idx + 1}
                </span>
                {take}
              </div>
            ))}
          </div>

          {/* Topic-specific Studio Visual Diagram */}
          <TopicVisualDiagrams topic={topic} />
        </div>

        {/* Interactive A/B Audio Comparison Studio */}
        <section className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-[#131A26] to-[#101C28] p-5 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                A/B 实时音频对比工作台 · Interactive A/B Comparison
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                {topic.comparison.labelZh}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{topic.comparison.descriptionZh}</p>
            </div>

            <button
              type="button"
              onClick={() => playVariant('AB')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                playingVariant === 'AB'
                  ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                  : 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50 hover:bg-emerald-500/35'
              }`}
            >
              {playingVariant === 'AB' ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" /> 停止对比播放
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" /> A → B 连播听觉对照
                </>
              )}
            </button>
          </div>

          {/* Variant A vs Variant B Side-by-Side Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(
              [
                { key: 'A' as const, data: topic.comparison.variantA, accent: 'slate' },
                { key: 'B' as const, data: topic.comparison.variantB, accent: 'sky' },
              ]
            ).map(({ key, data, accent }) => {
              const isPlayingThis = playingVariant === key || (playingVariant === 'AB' && activePreviewVariant === key);
              return (
                <div
                  key={key}
                  className={`rounded-xl p-3.5 border space-y-2.5 transition ${
                    activePreviewVariant === key
                      ? accent === 'sky'
                        ? 'bg-[#0E1828] border-sky-400/60'
                        : 'bg-[#0E1623] border-slate-400/55'
                      : 'bg-[#0B0F17] border-slate-700/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">{data.titleZh}</div>
                      <div className="text-[11px] text-slate-400 truncate">{data.noteZh}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playVariant(key)}
                      className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        isPlayingThis
                          ? 'bg-rose-500/25 text-rose-100 border-rose-400/50'
                          : key === 'B'
                            ? 'bg-sky-500/20 text-sky-100 border-sky-400/45 hover:bg-sky-500/30'
                            : 'bg-slate-800 text-slate-200 border-slate-600 hover:bg-slate-700'
                      }`}
                    >
                      {isPlayingThis ? (
                        <>
                          <Square className="w-3 h-3 fill-current" /> 停止
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" /> 试听 {key} 版
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {data.bars.map((bar, bIdx) => {
                      const active = activePreviewVariant === key && activeBarIdx === bIdx;
                      return (
                        <button
                          key={bIdx}
                          type="button"
                          onClick={() => {
                            setActivePreviewVariant(key);
                            setActiveBarIdx(bIdx);
                            strumBar(bar, data.toneMode);
                          }}
                          className={`rounded-lg p-2 text-center border transition cursor-pointer ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400/65 text-white'
                              : 'bg-[#131A26] border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-slate-400">{bar.roman}</div>
                          <div className="text-xs font-extrabold font-mono mt-0.5">
                            {formatUnicodeAccidental(bar.chordSymbol)}
                          </div>
                          {bar.highlightZh && (
                            <div className="text-[9px] text-amber-300 truncate mt-0.5">
                              {bar.highlightZh}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Synchronized Demonstration Fretboard for Active A/B Bar */}
          <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
              <span className="text-slate-300">
                实时指板联动：当前 <strong className="text-sky-300">{activePreviewVariant} 版</strong> 第{' '}
                {activeBarIdx + 1} 小节{' '}
                <strong className="font-mono text-white">
                  {formatUnicodeAccidental(previewBoard.bar.chordSymbol)}
                </strong>{' '}
                ({previewBoard.bar.roman}) — 点击任意品位可直接发声
              </span>
              {previewBoard.voicing && (
                <span className="font-mono text-[11px] text-emerald-300">
                  推荐指型：{previewBoard.voicing.frets.map((f) => (f === null ? 'x' : f)).join('-')}
                </span>
              )}
            </div>
            <FretboardSVG
              tuning={stdTuning}
              fretCount={22}
              labelMode="note"
              nodes={previewBoard.nodes}
              activeVoicing={previewBoard.voicing}
              onNoteClick={(node) => void guitarSynth.playNote(node.note.midi)}
            />
          </div>
        </section>

        {/* Detailed Explanation Blocks + Three-Way Deep Links Footer */}
        <div className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topic.explanationBlocks.map((blk) => (
              <div key={blk.headingZh} className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-100">{blk.headingZh}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{blk.bodyZh}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-700/45 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">关联图谱与课程：</span>
              {topic.relatedAtlasNodeIds.map((nid) => {
                const node = ATLAS_NODES.find((n) => n.id === nid);
                if (!node) return null;
                return (
                  <button
                    key={nid}
                    type="button"
                    onClick={() =>
                      openDeepLink({ space: 'atlas', atlasTab: 'graph', focusItemId: nid })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B0F17] hover:bg-sky-500/20 text-sky-300 border border-slate-700/60 cursor-pointer"
                  >
                    <Compass className="w-3 h-3" /> {node.titleZh}
                  </button>
                );
              })}
              {topic.relatedLessonIds.map((lid) => {
                const lesson = getLessonById(lid);
                return (
                  <button
                    key={lid}
                    type="button"
                    onClick={() =>
                      openDeepLink({ space: 'learning', learningTab: 'path', lessonId: lid })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B0F17] hover:bg-purple-500/20 text-purple-300 border border-slate-700/60 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" /> {lesson.level} · {lesson.titleZh}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => openDeepLink(topic.workbenchLink)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              <span>在乐理工作台载入此专题演练</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};
