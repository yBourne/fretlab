import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Layers,
  Mic,
  Play,
  Target,
} from 'lucide-react';
import { guitarSynth } from '../../audio';
import { makeBookmarkId } from '../../core/storage/bookmarks';
import { computeLearningMastery } from '../../core/storage/learningProgress';
import { getTopicById } from '../../data/advancedTopics';
import { ATLAS_NODES } from '../../data/atlasGraph';
import {
  LESSONS,
  LESSON_LEVELS,
  getLessonById,
  getLessonsByLevel,
} from '../../data/lessons';
import {
  buildScaleContext,
  computeArpeggioNodes,
  computeChordScaleOverlay,
  computeScaleFretNodes,
  generateChordVoicings,
  getChordQualityById,
  getScaleById,
  getTuningById,
  type FretNode,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { FretboardSVG } from '../fretboard/FretboardSVG';
import { PracticeDrillsView } from './PracticeDrillsView';

export const LearningCenterSpace: React.FC = () => {
  const learningTab = useAppStore((s) => s.learningTab);
  const setLearningTab = useAppStore((s) => s.setLearningTab);
  const activeLessonId = useAppStore((s) => s.activeLessonId);
  const setActiveLessonId = useAppStore((s) => s.setActiveLessonId);
  const learningProgress = useAppStore((s) => s.learningProgress);
  const toggleLessonCompleted = useAppStore((s) => s.toggleLessonCompleted);
  const recordLessonQuizScore = useAppStore((s) => s.recordLessonQuizScore);
  const openDeepLink = useAppStore((s) => s.openDeepLink);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  const lesson = useMemo(() => getLessonById(activeLessonId), [activeLessonId]);
  const lessonIdx = useMemo(() => LESSONS.findIndex((l) => l.id === lesson.id), [lesson.id]);
  const mastery = useMemo(
    () => computeLearningMastery(learningProgress.completedLessonIds, LESSONS),
    [learningProgress.completedLessonIds],
  );

  // Per-lesson quiz selection state (reset when switching lessons)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  useEffect(() => {
    setSelectedAnswers({});
  }, [lesson.id]);

  // Embedded Interactive Demonstration Fretboard for current lesson
  const demoBoard = useMemo(() => {
    const cfg = lesson.demoFretboard;
    const tuning = getTuningById(cfg.tuningId);
    let nodes: FretNode[];
    let spellingMap = undefined;
    let voicing = null;

    if (cfg.mode === 'chord' && cfg.chordQualityId) {
      const q = getChordQualityById(cfg.chordQualityId);
      voicing = generateChordVoicings(tuning, cfg.root, q, { limit: 1 })[0] ?? null;
      if (cfg.overlayScale && cfg.scaleId) {
        const sc = getScaleById(cfg.scaleId);
        spellingMap = buildScaleContext(cfg.root, sc).spellingMap;
        nodes = computeChordScaleOverlay(tuning, 22, cfg.root, q, cfg.root, sc, voicing);
      } else {
        nodes = computeArpeggioNodes(tuning, 22, cfg.root, q, undefined, voicing);
      }
    } else {
      const sc = getScaleById(cfg.scaleId ?? 'ionian');
      spellingMap = buildScaleContext(cfg.root, sc).spellingMap;
      nodes = computeScaleFretNodes(tuning, 22, cfg.root, sc);
    }

    return { tuning, nodes, spellingMap, voicing, cfg };
  }, [lesson]);

  const handlePlayDemo = () => {
    const cfg = lesson.demoFretboard;
    if (cfg.mode === 'chord' && demoBoard.voicing) {
      const notes = demoBoard.voicing.frets
        .map((f, s) =>
          f === null ? null : { midi: demoBoard.tuning.openStringMidi[s] + f, stringIndex: s, fret: f },
        )
        .filter((x): x is NonNullable<typeof x> => x !== null);
      void guitarSynth.strumNotes(notes, 'down');
      return;
    }
    const seq = demoBoard.nodes
      .filter((n) => n.fret <= 9)
      .sort((a, b) => a.note.midi - b.note.midi)
      .filter((n, i, arr) => i === 0 || n.note.midi > arr[i - 1].note.midi)
      .slice(0, 10)
      .map((n) => ({ midi: n.note.midi, stringIndex: n.stringIndex, fret: n.fret }));
    void guitarSynth.playSequence(seq, 120);
  };

  const handleAnswerQuiz = (questionId: string, optionIdx: number) => {
    const next = { ...selectedAnswers, [questionId]: optionIdx };
    setSelectedAnswers(next);

    // Record mastery score once all questions in this lesson have been answered
    const answeredCount = lesson.quizzes.filter((q) => next[q.id] !== undefined).length;
    if (answeredCount === lesson.quizzes.length) {
      const correctCount = lesson.quizzes.filter((q) => next[q.id] === q.correctIndex).length;
      recordLessonQuizScore(lesson.id, correctCount, lesson.quizzes.length);
    }
  };

  const isCompleted = learningProgress.completedLessonIds.includes(lesson.id);
  const quizRecord = learningProgress.quizRecords[lesson.id];
  const isLessonBookmarked = bookmarks.some(
    (b) => b.id === makeBookmarkId('lesson', lesson.id),
  );

  return (
    <main className="max-w-[1520px] mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Space 2 Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLearningTab('path')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              learningTab === 'path'
                ? 'bg-sky-500/20 text-sky-100 border-sky-400/45 shadow-sm'
                : 'bg-[#131A26] text-slate-400 border-slate-700/40 hover:text-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>结构化学习路径 L1–L4 (16 课)</span>
          </button>

          <button
            type="button"
            onClick={() => setLearningTab('drills')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              learningTab === 'drills'
                ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45 shadow-sm'
                : 'bg-[#131A26] text-slate-400 border-slate-700/40 hover:text-slate-100'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>专项测验与实时收音判题</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
          <Award className="w-4 h-4 text-amber-400" />
          <span>学习进度自动持久化至本地浏览器 · 支持课程 / 图谱 / 工作台三向跳转</span>
        </div>
      </div>

      {learningTab === 'path' ? (
        <div className="space-y-4">
          {/* Mastery Overview Banner */}
          <section className="rounded-2xl border border-slate-700/45 bg-gradient-to-r from-[#131A26] via-[#152033] to-[#131A26] p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
            <div className="xl:col-span-4 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/35 flex flex-col items-center justify-center shrink-0">
                <span className="text-lg font-extrabold text-sky-300 font-mono">
                  {mastery.overallPercent}%
                </span>
              </div>
              <div>
                <h1 className="text-base font-extrabold text-white">
                  电吉他乐理四阶成长路径
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  已完成 <strong className="text-emerald-300">{mastery.totalCompleted}</strong> /{' '}
                  {mastery.totalLessons} 节课程 · 从零基础指板直达进阶和声与编曲
                </p>
              </div>
            </div>

            <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {mastery.byLevel.map((st) => {
                const meta = LESSON_LEVELS.find((m) => m.level === st.level)!;
                return (
                  <div
                    key={st.level}
                    className="rounded-xl bg-[#0B0F17]/90 border border-slate-700/60 px-3 py-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold" style={{ color: meta.accentHex }}>
                        {st.level}
                      </span>
                      <span className="font-mono text-[11px] text-slate-300">
                        {st.completed}/{st.total}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${st.percent}%`, backgroundColor: meta.accentHex }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Main Curriculum Split: Left L1-L4 Sidebar (4 cols) + Right Lesson Classroom (8 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 4 cols: L1-L4 Accordion / List */}
            <aside className="lg:col-span-4 min-w-0 space-y-3">
              {LESSON_LEVELS.map((lvlMeta) => {
                const stageLessons = getLessonsByLevel(lvlMeta.level);
                return (
                  <div
                    key={lvlMeta.level}
                    className="rounded-xl border border-slate-700/45 bg-[#131A26] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span
                        className="text-xs font-extrabold"
                        style={{ color: lvlMeta.accentHex }}
                      >
                        {lvlMeta.titleZh}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{lvlMeta.level}</span>
                    </div>
                    <div className="space-y-1">
                      {stageLessons.map((item) => {
                        const active = item.id === lesson.id;
                        const done = learningProgress.completedLessonIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveLessonId(item.id)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 border transition cursor-pointer ${
                              active
                                ? 'bg-sky-500/20 text-white border-sky-400/50 font-bold'
                                : 'bg-[#0B0F17]/75 text-slate-300 border-transparent hover:border-slate-700 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                              )}
                              <span className="truncate">
                                {item.order}. {item.titleZh}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 shrink-0">
                              {item.durationMin}m
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* Right 8 cols: Interactive Lesson Classroom */}
            <article className="lg:col-span-8 min-w-0 space-y-4">
              {/* Lesson Header + Objectives + Key Points */}
              <div className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/35">
                        {lesson.level} · 第 {lesson.order} 课 / 共 16 课
                      </span>
                      <span className="text-xs text-slate-400">{lesson.titleEn}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      {lesson.titleZh}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          kind: 'lesson',
                          targetId: lesson.id,
                          titleZh: `${lesson.level} ${lesson.titleZh}`,
                          subtitleEn: lesson.titleEn,
                          deepLink: { space: 'learning', learningTab: 'path', lessonId: lesson.id },
                        })
                      }
                      className={`p-2 rounded-xl border transition cursor-pointer ${
                        isLessonBookmarked
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                          : 'bg-[#0B0F17] text-slate-400 border-slate-700/60 hover:text-amber-300'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isLessonBookmarked ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLessonCompleted(lesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/55'
                          : 'bg-[#1C2536] hover:bg-emerald-500/20 text-slate-200 border-slate-700/60'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isCompleted ? '已完成打卡 ✓' : '打卡完成本课'}</span>
                    </button>
                  </div>
                </div>

                {/* Learning Objectives */}
                <div className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                    <Target className="w-3.5 h-3.5" /> 本课学习目标
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {lesson.objectivesZh.map((obj) => (
                      <span
                        key={obj}
                        className="text-xs px-2.5 py-1 rounded-lg bg-[#131A26] text-slate-200 border border-slate-700/60"
                      >
                        • {obj}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">{lesson.summaryZh}</p>

                <ul className="space-y-1.5 text-xs text-slate-300">
                  {lesson.keyPointsZh.map((kp) => (
                    <li key={kp} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{kp}</span>
                    </li>
                  ))}
                </ul>

                {/* Embedded Interactive Click-to-Play Fretboard */}
                <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <span className="text-xs font-semibold text-amber-300">
                      互动示范指板：{demoBoard.cfg.captionZh}
                    </span>
                    <button
                      type="button"
                      onClick={handlePlayDemo}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" /> 试听示范
                    </button>
                  </div>
                  <FretboardSVG
                    tuning={demoBoard.tuning}
                    fretCount={22}
                    labelMode={demoBoard.cfg.labelMode}
                    nodes={demoBoard.nodes}
                    spellingMap={demoBoard.spellingMap}
                    activeVoicing={demoBoard.voicing}
                    dualLayerMode={Boolean(demoBoard.cfg.overlayScale)}
                    onNoteClick={(node) => void guitarSynth.playNote(node.note.midi)}
                  />
                </div>
              </div>

              {/* Interactive In-Lesson Quiz */}
              <section className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-white">
                    随堂互动小测 · In-Lesson Check ({lesson.quizzes.length} 题)
                  </h3>
                  {quizRecord && (
                    <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                      历史最佳：{quizRecord.correct} / {quizRecord.total} 正确
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {lesson.quizzes.map((q, qIdx) => {
                    const picked = selectedAnswers[q.id];
                    const hasPicked = picked !== undefined;
                    const isRight = picked === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5"
                      >
                        <div className="text-xs sm:text-sm font-bold text-slate-100">
                          Q{qIdx + 1}. {q.questionZh}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = picked === optIdx;
                            const correct = optIdx === q.correctIndex;
                            let cls =
                              'bg-[#131A26] border-slate-700/60 text-slate-300 hover:border-sky-400/50 hover:text-white';
                            if (hasPicked) {
                              if (correct) {
                                cls = 'bg-emerald-500/20 border-emerald-400/65 text-emerald-100 font-bold';
                              } else if (selected) {
                                cls = 'bg-rose-500/20 border-rose-400/65 text-rose-100';
                              } else {
                                cls = 'bg-[#131A26]/60 border-slate-800 text-slate-500';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleAnswerQuiz(q.id, optIdx)}
                                className={`text-left px-3 py-2 rounded-lg text-xs border transition cursor-pointer ${cls}`}
                              >
                                <span className="font-mono opacity-70 mr-1.5">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {hasPicked && (
                          <div
                            className={`rounded-lg px-3 py-2 text-xs leading-relaxed border ${
                              isRight
                                ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-200'
                                : 'bg-rose-500/10 border-rose-400/35 text-rose-200'
                            }`}
                          >
                            <strong>{isRight ? '✓ 回答正确！' : '✕ 再巩固一下：'}</strong>
                            {q.explanationZh}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Three-Way Deep Links + Prev/Next Lesson Navigation */}
              <div className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openDeepLink(lesson.workbenchLink)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition cursor-pointer"
                  >
                    在乐理工作台实操本课 <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {lesson.relatedAtlasNodeIds.map((nid) => {
                    const node = ATLAS_NODES.find((n) => n.id === nid);
                    if (!node) return null;
                    return (
                      <button
                        key={nid}
                        type="button"
                        onClick={() =>
                          openDeepLink({ space: 'atlas', atlasTab: 'graph', focusItemId: nid })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#0B0F17] hover:bg-sky-500/20 text-sky-300 border border-slate-700/60 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5" /> 图谱：{node.titleZh}
                      </button>
                    );
                  })}

                  {lesson.relatedTopicIds.map((tid) => {
                    const topic = getTopicById(tid);
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() =>
                          openDeepLink({ space: 'atlas', atlasTab: 'encyclopedia', topicId: tid })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#0B0F17] hover:bg-purple-500/20 text-purple-300 border border-slate-700/60 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" /> 百科：{topic.titleZh}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={lessonIdx <= 0}
                    onClick={() => lessonIdx > 0 && setActiveLessonId(LESSONS[lessonIdx - 1].id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0B0F17] text-slate-300 hover:text-white border border-slate-700/60 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> 上一课
                  </button>
                  <button
                    type="button"
                    disabled={lessonIdx >= LESSONS.length - 1}
                    onClick={() =>
                      lessonIdx < LESSONS.length - 1 && setActiveLessonId(LESSONS[lessonIdx + 1].id)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0B0F17] text-slate-300 hover:text-white border border-slate-700/60 disabled:opacity-35 cursor-pointer"
                  >
                    下一课 <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      ) : (
        <PracticeDrillsView />
      )}
    </main>
  );
};
