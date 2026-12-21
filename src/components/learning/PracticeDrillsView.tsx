import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Cpu,
  Flame,
  Music,
  Play,
  RefreshCw,
  RotateCcw,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { guitarSynth } from '../../audio';
import {
  doesDetectedPitchMatch,
  fretRangePresetToBounds,
  generateChordEarQuestion,
  generateFretboardNoteQuestion,
  generateIntervalEarQuestion,
  generateScalePitchQuestion,
  type ChordEarQuestion,
  type DrillQuestion,
  type DrillType,
  type FretRangePreset,
  type FretboardNoteQuestion,
  type IntervalEarQuestion,
  type ScalePitchQuestion,
  type StringSubsetFilter,
} from '../../core/drills/drillEngine';
import { tunerService, type TunerSnapshot } from '../../core/pitch/tunerService';
import { getTopWeakSpots } from '../../core/storage/practiceStats';
import {
  ROOT_OPTIONS,
  computeArpeggioNodes,
  computeScaleFretNodes,
  createNote,
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getScaleById,
  normalizePitchClass,
  type FretNode,
  type PitchClass,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { ChromaticTunerPanel } from '../audio/ChromaticTunerPanel';
import { FretboardSVG } from '../fretboard/FretboardSVG';

const DRILL_TABS: ReadonlyArray<{ id: DrillType; labelZh: string; subtitleEn: string }> = [
  { id: 'fretboard-note', labelZh: '1. 指板音名速认', subtitleEn: 'Fretboard Note' },
  { id: 'interval-ear', labelZh: '2. 音程听辨与定位', subtitleEn: 'Interval & Ear' },
  { id: 'chord-ear', labelZh: '3. 和弦性质听辨', subtitleEn: 'Chord Quality' },
  { id: 'scale-pitch', labelZh: '4. 音阶特征音实弹', subtitleEn: 'Scale Pitch' },
];

export const PracticeDrillsView: React.FC = () => {
  const tuning = useAppStore((s) => s.tuning);
  const fretCount = useAppStore((s) => s.fretCount);
  const leftHanded = useAppStore((s) => s.leftHanded);
  const practiceStats = useAppStore((s) => s.practiceStats);
  const recordPracticeResult = useAppStore((s) => s.recordPracticeResult);
  const resetPracticeStats = useAppStore((s) => s.resetPracticeStats);

  const [viewMode, setViewMode] = useState<'drills' | 'stats'>('drills');
  const [drillType, setDrillType] = useState<DrillType>('fretboard-note');
  const [stringFilter, setStringFilter] = useState<StringSubsetFilter>('all');
  const [fretPreset, setFretPreset] = useState<FretRangePreset>('0-12');
  const [intervalPlayMode, setIntervalPlayMode] = useState<'melodic' | 'harmonic'>('melodic');

  const createQuestion = useCallback(
    (type: DrillType): DrillQuestion => {
      if (type === 'fretboard-note') {
        return generateFretboardNoteQuestion(tuning, fretCount, stringFilter, fretPreset);
      }
      if (type === 'interval-ear') {
        return generateIntervalEarQuestion(tuning);
      }
      if (type === 'chord-ear') {
        return generateChordEarQuestion();
      }
      return generateScalePitchQuestion();
    },
    [tuning, fretCount, stringFilter, fretPreset],
  );

  const [question, setQuestion] = useState<DrillQuestion>(() => createQuestion('fretboard-note'));
  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'correct' | 'wrong';
    messageZh: string;
    viaMic?: boolean;
  }>({ status: 'idle', messageZh: '' });
  const [scaleHits, setScaleHits] = useState<PitchClass[]>([]);
  const lastGradedQuestionId = useRef<string>('');

  const nextQuestion = useCallback(
    (typeOverride?: DrillType) => {
      const t = typeOverride ?? drillType;
      const q = createQuestion(t);
      setQuestion(q);
      setFeedback({ status: 'idle', messageZh: '' });
      setScaleHits([]);
      lastGradedQuestionId.current = '';
    },
    [drillType, createQuestion],
  );

  useEffect(() => {
    nextQuestion(drillType);
  }, [drillType, stringFilter, fretPreset]); // eslint-disable-line react-hooks/exhaustive-deps

  const playCurrentPromptAudio = useCallback(
    (q: DrillQuestion = question) => {
      if (q.type === 'fretboard-note') {
        void guitarSynth.playNote(q.targetMidi, 0.85, 1.5);
      } else if (q.type === 'interval-ear') {
        if (intervalPlayMode === 'harmonic') {
          void guitarSynth.playNote(q.rootMidi, 0.78, 1.6);
          void guitarSynth.playNote(q.targetMidi, 0.78, 1.6);
        } else {
          void guitarSynth.playNote(q.rootMidi, 0.82, 1.2);
          window.setTimeout(() => void guitarSynth.playNote(q.targetMidi, 0.82, 1.4), 380);
        }
      } else if (q.type === 'chord-ear') {
        const notes = q.midiNotes.map((m, idx) => ({ midi: m, stringIndex: idx, fret: 0 }));
        void guitarSynth.strumNotes(notes, 'down');
      } else if (q.type === 'scale-pitch') {
        const base = 48 + q.rootPc;
        void guitarSynth.playNote(base, 0.8, 1.4);
      }
    },
    [question, intervalPlayMode],
  );

  const submitAnswer = useCallback(
    (isCorrect: boolean, detailZh: string, viaMic = false) => {
      if (lastGradedQuestionId.current === question.id && feedback.status !== 'idle') return;
      lastGradedQuestionId.current = question.id;
      recordPracticeResult(question.type, isCorrect, question.weakSpotKey, question.weakSpotLabelZh);
      setFeedback({
        status: isCorrect ? 'correct' : 'wrong',
        messageZh: detailZh,
        viaMic,
      });
    },
    [question, feedback.status, recordPracticeResult],
  );

  // Real-time YIN Pitch Grading Pipeline (works identically for Real Mic & Simulated Guitar Input!)
  const handleLivePitch = useCallback(
    (snap: TunerSnapshot) => {
      if (viewMode !== 'drills') return;
      if (snap.status !== 'listening' && snap.status !== 'simulated') return;
      const p = snap.pitch;
      if (!p || p.stableFrames < 2 || p.confidence < 0.78) return;

      if (question.type === 'fretboard-note' && feedback.status === 'idle') {
        if (doesDetectedPitchMatch(p.nearestMidi, question.targetPc, question.targetMidi)) {
          submitAnswer(
            true,
            `收音命中 ${formatUnicodeAccidental(question.targetNoteDisplay)}（${p.frequencyHz.toFixed(1)} Hz，偏差 ${p.cents > 0 ? '+' : ''}${p.cents}¢）！`,
            true,
          );
        }
      } else if (question.type === 'interval-ear' && feedback.status === 'idle') {
        if (doesDetectedPitchMatch(p.nearestMidi, question.targetPc, question.targetMidi)) {
          submitAnswer(
            true,
            `实弹命中目标音程 ${question.intervalNameZh} (${question.intervalLabel})！`,
            true,
          );
        }
      } else if (question.type === 'scale-pitch' && feedback.status === 'idle') {
        const hitPc = normalizePitchClass(p.nearestMidi);
        const matchTarget = question.targets.find((t) => t.pc === hitPc);
        if (matchTarget && !scaleHits.includes(hitPc)) {
          const nextHits = [...scaleHits, hitPc];
          setScaleHits(nextHits);
          if (nextHits.length >= question.targets.length) {
            submitAnswer(
              true,
              `连续实弹命中 ${formatUnicodeAccidental(question.rootDisplay)} ${question.scaleNameZh} 全部 ${question.targets.length} 个核心/特征音！`,
              true,
            );
          }
        }
      }
    },
    [viewMode, question, feedback.status, scaleHits, submitAnswer],
  );

  // Build visual Fretboard nodes for the active drill question
  const drillBoard = useMemo((): {
    nodes: FretNode[];
    focusRange?: [number, number];
    activeVoicing?: ReturnType<typeof generateChordVoicings>[number] | null;
  } => {
    if (question.type === 'fretboard-note') {
      const q = question as FretboardNoteQuestion;
      const revealed = feedback.status !== 'idle';
      const note = createNote(q.targetMidi);
      const node: FretNode = {
        stringIndex: q.stringIndex,
        fret: q.fret,
        note: revealed
          ? note
          : { ...note, spelling: { ...note.spelling, display: '?' } },
        intervalLabel: revealed ? q.targetNoteDisplay : '?',
        degreeLabel: revealed ? q.targetNoteDisplay : '?',
        role: revealed ? (feedback.status === 'correct' ? 'detected' : 'root') : 'spotlight',
      };
      return {
        nodes: [node],
        focusRange: fretRangePresetToBounds(fretPreset, fretCount),
      };
    }

    if (question.type === 'interval-ear') {
      const q = question as IntervalEarQuestion;
      const rootNode: FretNode = {
        stringIndex: q.rootStringIndex,
        fret: q.rootFret,
        note: createNote(q.rootMidi),
        intervalLabel: 'R',
        role: 'root',
      };
      const nodes: FretNode[] = [rootNode];
      if (feedback.status !== 'idle') {
        // Show all matching target pitch class positions near root fret
        for (let s = 0; s < 6; s++) {
          const f = q.targetMidi - tuning.openStringMidi[s];
          if (f >= 0 && f <= 22 && Math.abs(f - q.rootFret) <= 5) {
            nodes.push({
              stringIndex: s,
              fret: f,
              note: createNote(q.targetMidi),
              intervalLabel: q.intervalLabel,
              role: 'detected',
            });
          }
        }
      }
      return { nodes, focusRange: [Math.max(0, q.rootFret - 2), Math.min(fretCount, q.rootFret + 7)] };
    }

    if (question.type === 'chord-ear') {
      const q = question as ChordEarQuestion;
      if (feedback.status === 'idle') {
        return { nodes: [] };
      }
      const cq = getChordQualityById(q.qualityId);
      const voicing = generateChordVoicings(tuning, q.rootPc, cq, { limit: 1 })[0] ?? null;
      const nodes = computeArpeggioNodes(tuning, 22, q.rootPc, cq, undefined, voicing);
      return { nodes, activeVoicing: voicing };
    }

    // scale-pitch
    const q = question as ScalePitchQuestion;
    const sc = getScaleById(q.scaleId);
    const allNodes = computeScaleFretNodes(tuning, 22, q.rootPc, sc).map((n) => {
      const isHit = scaleHits.includes(n.note.spelling.pitchClass);
      return {
        ...n,
        role: isHit ? ('detected' as const) : n.role,
      };
    });
    return { nodes: allNodes, focusRange: [0, 12] };
  }, [question, feedback.status, fretPreset, fretCount, tuning, scaleHits]);

  // Handle clicking the fretboard during a drill
  const handleDrillBoardClick = (node: FretNode) => {
    void guitarSynth.playNote(node.note.midi);
    if (feedback.status !== 'idle') return;

    if (question.type === 'interval-ear') {
      const ok = normalizePitchClass(node.note.midi) === question.targetPc;
      submitAnswer(
        ok,
        ok
          ? `指板定位精准！正确答案：${question.intervalNameZh} (${question.intervalLabel})。`
          : `所选音高不符。正确答案是 ${question.intervalNameZh} (${question.intervalLabel})。`,
      );
    } else if (question.type === 'scale-pitch') {
      const pc = node.note.spelling.pitchClass;
      const target = question.targets.find((t) => t.pc === pc);
      if (target) {
        if (!scaleHits.includes(pc)) {
          const next = [...scaleHits, pc];
          setScaleHits(next);
          if (next.length >= question.targets.length) {
            submitAnswer(
              true,
              `全部命中 ${formatUnicodeAccidental(question.rootDisplay)} ${question.scaleNameZh} 目标特征音！`,
            );
          }
        }
      } else {
        submitAnswer(
          false,
          `点击的 ${formatUnicodeAccidental(node.note.spelling.display)} 不是本题要求的核心目标音（目标：${question.targets.map((t) => t.noteDisplay).join(' / ')}）。`,
        );
      }
    }
  };

  // Helper: trigger Simulated Guitar Input right onto current question's target pitch!
  const handleSimulateTargetPluck = () => {
    let targetMidi = 69;
    if (question.type === 'fretboard-note') targetMidi = question.targetMidi;
    else if (question.type === 'interval-ear') targetMidi = question.targetMidi;
    else if (question.type === 'scale-pitch') {
      const nextTarget = question.targets.find((t) => !scaleHits.includes(t.pc)) ?? question.targets[0];
      targetMidi = 57 + ((nextTarget.pc - 9 + 12) % 12); // A3..G#4
    } else if (question.type === 'chord-ear') {
      targetMidi = question.midiNotes[0] ?? 57;
    }
    void guitarSynth.playNote(targetMidi, 0.8, 1.2);
    tunerService.setSimulatedMidi(targetMidi, 0);
  };

  // Compute aggregate stats for HUD & Dashboard
  const totals = useMemo(() => {
    const entries = Object.values(practiceStats.byDrill);
    const attempts = entries.reduce((a, b) => a + b.attempts, 0);
    const correct = entries.reduce((a, b) => a + b.correct, 0);
    const bestStreak = Math.max(0, ...entries.map((e) => e.bestStreak));
    const totalHighScore = entries.reduce((a, b) => a + b.highScore, 0);
    const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
    return { attempts, correct, bestStreak, totalHighScore, accuracy };
  }, [practiceStats]);

  const currentStats = practiceStats.byDrill[drillType];
  const weakSpots = useMemo(() => getTopWeakSpots(practiceStats, 6), [practiceStats]);

  return (
    <div className="space-y-4">
      {/* Top Mode Toggle: 4 Interactive Drills vs Mastery Stats Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 bg-[#131A26] p-1 rounded-xl border border-slate-700/45">
          <button
            type="button"
            onClick={() => setViewMode('drills')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              viewMode === 'drills'
                ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            <Target className="w-4 h-4" /> 四大专项闯关训练
          </button>
          <button
            type="button"
            onClick={() => setViewMode('stats')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              viewMode === 'stats'
                ? 'bg-purple-500/20 text-purple-100 border-purple-400/45'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> 掌握度与薄弱项统计看板
          </button>
        </div>

        {/* Live Session Stats Pill */}
        <div className="flex flex-wrap items-center gap-2 text-xs bg-[#131A26] px-3.5 py-1.5 rounded-xl border border-slate-700/45">
          <span className="text-slate-400">
            累计答题 <strong className="text-white font-mono">{totals.attempts}</strong>
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">
            总正确率 <strong className="text-emerald-300 font-mono">{totals.accuracy}%</strong>
          </span>
          <span className="text-slate-600">·</span>
          <span className="inline-flex items-center gap-1 text-amber-300 font-bold font-mono">
            <Flame className="w-3.5 h-3.5" /> 连胜 {currentStats.currentStreak} (最高 {totals.bestStreak})
          </span>
        </div>
      </div>

      {viewMode === 'drills' ? (
        <div className="space-y-4">
          {/* 4 Drill Mode Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {DRILL_TABS.map((t) => {
              const active = t.id === drillType;
              const st = practiceStats.byDrill[t.id];
              const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrillType(t.id)}
                  className={`rounded-xl p-3 text-left border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/18 border-sky-400/55 text-white shadow-sm'
                      : 'bg-[#131A26] border-slate-700/45 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs sm:text-sm font-extrabold">{t.labelZh}</span>
                    <span className="text-[10px] font-mono text-emerald-300">{acc}%</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 flex items-center justify-between">
                    <span>{t.subtitleEn}</span>
                    <span className="font-mono">{st.attempts} 题</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Docked Real-Time Studio Chromatic Tuner & YIN Pitch Input Bar */}
          <ChromaticTunerPanel tuning={tuning} compact onPitchDetected={handleLivePitch} />

          {/* Main Interactive Drill Stage */}
          <section className="rounded-2xl border border-slate-700/50 bg-[#131A26] p-5 space-y-4 shadow-xl">
            {/* Prompt Header + Filters + Audio Replay */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                {question.type === 'fretboard-note' && (
                  <>
                    <h2 className="text-lg font-extrabold text-white">
                      请识别或弹响：第{' '}
                      <span className="text-sky-300 font-mono">{6 - question.stringIndex} 弦</span>{' '}
                      第 <span className="text-amber-300 font-mono">{question.fret} 品</span> 的音名
                    </h2>
                    <p className="text-xs text-slate-400">
                      支持下方 12 音按钮作答，或开启上方麦克风/模拟输入直接用真实电吉他弹响判题
                    </p>
                  </>
                )}

                {question.type === 'interval-ear' && (
                  <>
                    <h2 className="text-lg font-extrabold text-white">
                      听音辨程：聆听双音并选出音程，或在指板定位 / 电吉他实弹目标音
                    </h2>
                    <p className="text-xs text-slate-400">
                      根音已用红色 R 标出（{6 - question.rootStringIndex}弦 {question.rootFret}品），可切换旋律/和声播放
                    </p>
                  </>
                )}

                {question.type === 'chord-ear' && (
                  <>
                    <h2 className="text-lg font-extrabold text-white">
                      和弦听辨：以{' '}
                      <span className="text-rose-300 font-mono">
                        {formatUnicodeAccidental(question.rootDisplay)}
                      </span>{' '}
                      为根音，请听辨该和弦性质
                    </h2>
                    <p className="text-xs text-slate-400">
                      作答后将在下方指板完整展示该和弦的构成音与推荐 Voicing
                    </p>
                  </>
                )}

                {question.type === 'scale-pitch' && (
                  <>
                    <h2 className="text-lg font-extrabold text-white">
                      调式特征音实弹闯关：请依次命中{' '}
                      <span className="text-amber-300">
                        {formatUnicodeAccidental(question.rootDisplay)} {question.scaleNameZh}
                      </span>{' '}
                      的 3 个核心音
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {question.targets.map((t) => {
                        const hit = scaleHits.includes(t.pc);
                        return (
                          <span
                            key={t.pc}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                              hit
                                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60'
                                : t.isCharacteristic
                                  ? 'bg-amber-500/15 text-amber-200 border-amber-400/45'
                                  : 'bg-[#0B0F17] text-slate-200 border-slate-700/60'
                            }`}
                          >
                            {hit && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                            <span>{formatUnicodeAccidental(t.noteDisplay)}</span>
                            <span className="font-mono opacity-75">({t.intervalLabel})</span>
                            {t.isCharacteristic && <span className="text-[10px]">★特征音</span>}
                          </span>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Right Controls: Replay / Filters / Simulated Target Pluck / Next */}
              <div className="flex flex-wrap items-center gap-2">
                {question.type === 'fretboard-note' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <select
                      aria-label="弦位筛选"
                      value={stringFilter}
                      onChange={(e) => setStringFilter(e.target.value as StringSubsetFilter)}
                      className="bg-[#0B0F17] text-slate-200 px-2 py-1.5 rounded-lg border border-slate-700/60 cursor-pointer"
                    >
                      <option value="all">全部 6 弦</option>
                      <option value="low-3">低音 6–4 弦</option>
                      <option value="high-3">高音 3–1 弦</option>
                    </select>
                    <select
                      aria-label="品格范围筛选"
                      value={fretPreset}
                      onChange={(e) => setFretPreset(e.target.value as FretRangePreset)}
                      className="bg-[#0B0F17] text-slate-200 px-2 py-1.5 rounded-lg border border-slate-700/60 cursor-pointer"
                    >
                      <option value="0-5">0–5 品</option>
                      <option value="0-12">0–12 品</option>
                      <option value="5-17">5–17 品</option>
                      <option value="all">全指板</option>
                    </select>
                  </div>
                )}

                {question.type === 'interval-ear' && (
                  <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/60 text-xs">
                    <button
                      type="button"
                      onClick={() => setIntervalPlayMode('melodic')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        intervalPlayMode === 'melodic' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
                      }`}
                    >
                      旋律先后
                    </button>
                    <button
                      type="button"
                      onClick={() => setIntervalPlayMode('harmonic')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        intervalPlayMode === 'harmonic' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
                      }`}
                    >
                      和声同时
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => playCurrentPromptAudio()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-100 border border-sky-400/45 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 播放题目音频
                </button>

                {question.type !== 'chord-ear' && (
                  <button
                    type="button"
                    onClick={handleSimulateTargetPluck}
                    title="发送合成目标电吉他谐波至 YIN 实时管道，直接验证自动收音判题"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/18 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 cursor-pointer"
                  >
                    <Cpu className="w-3.5 h-3.5" /> 模拟弹响目标音
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => nextQuestion()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> 下一题
                </button>
              </div>
            </div>

            {/* Interactive Fretboard */}
            <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3">
              <FretboardSVG
                tuning={tuning}
                fretCount={fretCount}
                leftHanded={leftHanded}
                labelMode={question.type === 'interval-ear' ? 'interval' : 'note'}
                nodes={drillBoard.nodes}
                focusRange={drillBoard.focusRange}
                activeVoicing={drillBoard.activeVoicing}
                onNoteClick={handleDrillBoardClick}
              />
            </div>

            {/* UI Answer Pads */}
            {question.type === 'fretboard-note' && (
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                {ROOT_OPTIONS.map((opt) => (
                  <button
                    key={opt.pc}
                    type="button"
                    disabled={feedback.status !== 'idle'}
                    onClick={() => {
                      const ok = opt.pc === question.targetPc;
                      submitAnswer(
                        ok,
                        ok
                          ? `回答正确！${6 - question.stringIndex}弦 ${question.fret}品正是 ${formatUnicodeAccidental(question.targetNoteDisplay)}。`
                          : `再巩固一下：${6 - question.stringIndex}弦 ${question.fret}品正确答案是 ${formatUnicodeAccidental(question.targetNoteDisplay)}。`,
                      );
                    }}
                    className="py-2 rounded-lg text-xs font-extrabold bg-[#0B0F17] hover:bg-sky-500/20 text-slate-100 border border-slate-700/60 hover:border-sky-400/50 disabled:opacity-50 transition cursor-pointer"
                  >
                    {opt.altLabel ?? opt.label}
                  </button>
                ))}
              </div>
            )}

            {question.type === 'interval-ear' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {question.options.map((opt) => (
                  <button
                    key={opt.semitones}
                    type="button"
                    disabled={feedback.status !== 'idle'}
                    onClick={() => {
                      const ok = opt.semitones === question.semitones;
                      submitAnswer(
                        ok,
                        ok
                          ? `听辨准确！正确答案：${question.intervalNameZh} (${question.intervalLabel}，${question.semitones} 半音)。`
                          : `答错了：本题是 ${question.intervalNameZh} (${question.intervalLabel}，${question.semitones} 半音)。`,
                      );
                    }}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold bg-[#0B0F17] hover:bg-sky-500/20 text-slate-100 border border-slate-700/60 hover:border-sky-400/50 disabled:opacity-50 transition cursor-pointer"
                  >
                    <span className="font-mono text-amber-300 mr-1.5">{opt.label}</span>
                    {opt.nameZh}
                  </button>
                ))}
              </div>
            )}

            {question.type === 'chord-ear' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {question.options.map((opt) => (
                  <button
                    key={opt.qualityId}
                    type="button"
                    disabled={feedback.status !== 'idle'}
                    onClick={() => {
                      const ok = opt.qualityId === question.qualityId;
                      submitAnswer(
                        ok,
                        ok
                          ? `听辨正确！${formatUnicodeAccidental(question.chordSymbol)} (${question.qualityNameZh}，公式 ${question.formulaText})。`
                          : `正确答案是 ${formatUnicodeAccidental(question.chordSymbol)} (${question.qualityNameZh}，公式 ${question.formulaText})。`,
                      );
                    }}
                    className="py-2.5 px-3 rounded-xl text-xs font-bold bg-[#0B0F17] hover:bg-purple-500/20 text-slate-100 border border-slate-700/60 hover:border-purple-400/50 disabled:opacity-50 transition cursor-pointer"
                  >
                    <span className="font-mono text-purple-300 mr-1.5">{opt.symbol}</span>
                    {opt.nameZh}
                  </button>
                ))}
              </div>
            )}

            {/* Instant Grading Feedback Banner */}
            {feedback.status !== 'idle' && (
              <div
                className={`rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2 text-xs font-semibold ${
                  feedback.status === 'correct'
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                    : 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  {feedback.status === 'correct' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <span>{feedback.messageZh}</span>
                  {feedback.viaMic && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                      YIN 收音自动判题
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => nextQuestion()}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0B0F17] text-white hover:bg-slate-800 border border-slate-600 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" /> 继续下一题
                </button>
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Practice Mastery & Weak-Spot Statistics Dashboard */
        <div className="space-y-4">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: '累计作答总题数', val: `${totals.attempts} 题`, color: 'text-sky-300', icon: <Music className="w-4 h-4 text-sky-400" /> },
              { label: '综合历史正确率', val: `${totals.accuracy}%`, color: 'text-emerald-300', icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" /> },
              { label: '历史最高连胜', val: `${totals.bestStreak} 连对`, color: 'text-amber-300', icon: <Flame className="w-4 h-4 text-amber-400" /> },
              { label: '累计闯关最高分', val: `${totals.totalHighScore} pts`, color: 'text-purple-300', icon: <Award className="w-4 h-4 text-purple-400" /> },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{kpi.label}</span>
                  {kpi.icon}
                </div>
                <div className={`text-2xl font-extrabold font-mono ${kpi.color}`}>{kpi.val}</div>
              </div>
            ))}
          </div>

          {/* 4 Per-Drill Mastery Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DRILL_TABS.map((t) => {
              const st = practiceStats.byDrill[t.id];
              const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
              return (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">{t.labelZh}</h3>
                      <p className="text-[11px] text-slate-400">{t.subtitleEn}</p>
                    </div>
                    <span className="text-lg font-extrabold font-mono text-emerald-300">{acc}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                      style={{ width: `${acc}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>
                      正确 {st.correct} / {st.attempts}
                    </span>
                    <span>最高连胜 {st.bestStreak} · 最高分 {st.highScore}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Top Weak Spots Analysis */}
          <div className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-extrabold text-white">
                  薄弱项智能诊断（按失误次数与错误率排序）
                </h3>
              </div>
              <button
                type="button"
                onClick={resetPracticeStats}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-rose-300 bg-[#0B0F17] border border-slate-700/60 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> 重置统计
              </button>
            </div>

            {weakSpots.length === 0 ? (
              <div className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-4 text-xs text-slate-400">
                暂无失误薄弱项记录——继续挑战四大专项测验，系统会自动按音程、和弦性质与把位区间追踪并定位需要强化练习的环节！
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {weakSpots.map((w) => (
                  <div
                    key={w.key}
                    className="rounded-xl bg-[#0B0F17] border border-amber-400/30 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-200">{w.labelZh}</span>
                      <span className="font-mono text-rose-300 font-bold">
                        失误率 {w.missRate}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      共遇 {w.attempts} 次 · 失误 {w.misses} 次
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
