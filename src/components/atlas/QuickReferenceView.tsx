import React, { useMemo, useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { guitarSynth } from '../../audio';
import {
  CHORD_SCALE_MATRIX,
  INTERVAL_QUICK_TABLE,
  getModeBrightnessReference,
  getTwelveKeysReference,
} from '../../data/quickReference';
import { STYLE_PROFILES } from '../../data/styleProfiles';
import {
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getScaleById,
  getTuningById,
  type PitchClass,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

type RefTab = 'intervals' | 'twelve-keys' | 'modes' | 'chord-scale' | 'styles';

export const QuickReferenceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<RefTab>('intervals');
  const openDeepLink = useAppStore((s) => s.openDeepLink);
  const tuning = useAppStore((s) => s.tuning);

  const twelveKeys = useMemo(() => getTwelveKeysReference(), []);
  const modeSpectrum = useMemo(() => getModeBrightnessReference(), []);

  const auditionInterval = (semitones: number) => {
    const baseMidi = 57; // A3
    void guitarSynth.playNote(baseMidi, 0.8, 1.3);
    window.setTimeout(() => {
      void guitarSynth.playNote(baseMidi + semitones, 0.8, 1.4);
    }, 220);
  };

  const auditionChord = (root: PitchClass, qualityId: string) => {
    const q = getChordQualityById(qualityId);
    const v = generateChordVoicings(tuning, root, q, { limit: 1 })[0];
    if (!v) return;
    const notes = v.frets
      .map((f, s) => (f === null ? null : { midi: tuning.openStringMidi[s] + f, stringIndex: s, fret: f }))
      .filter((x): x is NonNullable<typeof x> => x !== null);
    void guitarSynth.strumNotes(notes, 'down');
  };

  const auditionScale = (scaleId: string) => {
    const sc = getScaleById(scaleId);
    const baseMidi = 57; // A3
    const seq = [...sc.intervals, 12].map((semi) => ({
      midi: baseMidi + semi,
      stringIndex: 3,
      fret: 2,
    }));
    void guitarSynth.playSequence(seq, 132);
  };

  const tabs: Array<{ id: RefTab; label: string }> = [
    { id: 'intervals', label: '1. 音程全表与指板形状' },
    { id: 'twelve-keys', label: '2. 12 调调号与顺阶和弦' },
    { id: 'modes', label: '3. 调式明暗光谱总图' },
    { id: 'chord-scale', label: '4. 和弦-音阶匹配矩阵' },
    { id: 'styles', label: '5. 风格/音阶/调弦总表' },
  ];

  return (
    <div className="space-y-4">
      {/* 5 Reference Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#131A26] p-1.5 rounded-xl border border-slate-700/45">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-sky-500/20 text-sky-100 border border-sky-400/45'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table 1: Intervals */}
      {activeTab === 'intervals' && (
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-700/50 bg-[#161F2E] text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">半音数</th>
                <th className="py-3 px-4">缩写</th>
                <th className="py-3 px-4">中英名称</th>
                <th className="py-3 px-4">听感与色彩</th>
                <th className="py-3 px-4">电吉他指板几何形状（标准调弦）</th>
                <th className="py-3 px-4 text-right">试听</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {INTERVAL_QUICK_TABLE.map((row) => (
                <tr key={row.semitones} className="hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-4 font-mono font-bold text-sky-300">{row.semitones}</td>
                  <td className="py-2.5 px-4 font-mono font-extrabold text-amber-300">{row.label}</td>
                  <td className="py-2.5 px-4">
                    <span className="font-semibold text-slate-100">{row.nameZh}</span>
                    <span className="ml-1.5 text-slate-400">{row.nameEn}</span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-300">{row.consonanceZh}</td>
                  <td className="py-2.5 px-4 text-slate-300">{row.fretboardShapeZh}</td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => auditionInterval(row.semitones)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B0F17] hover:bg-emerald-500/20 text-emerald-300 border border-slate-700/60 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 听双音
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table 2: 12 Keys & Diatonic Triads / Sevenths */}
      {activeTab === 'twelve-keys' && (
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-slate-700/50 bg-[#161F2E] text-slate-400">
                <th className="py-3 px-3">大调 / 关系小调</th>
                <th className="py-3 px-3">调号</th>
                {['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'].map((rom) => (
                  <th key={rom} className="py-3 px-2.5 text-center font-mono">
                    {rom}
                  </th>
                ))}
                <th className="py-3 px-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {twelveKeys.map(({ entry, diatonic }) => (
                <tr key={entry.index} className="hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-3 font-bold text-slate-100 whitespace-nowrap">
                    {formatUnicodeAccidental(entry.majorLabel)} 大调{' '}
                    <span className="text-purple-300 font-normal">
                      / {formatUnicodeAccidental(entry.relativeMinorLabel)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-amber-300 whitespace-nowrap">
                    {entry.accidentalDisplay}
                  </td>
                  {diatonic.map((d) => (
                    <td key={d.degree} className="py-2 px-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => auditionChord(d.root, d.seventhQualityId)}
                        title="点击试听该顺阶七和弦"
                        className="w-full py-1 px-1.5 rounded bg-[#0B0F17] hover:bg-sky-500/20 border border-slate-800 hover:border-sky-400/45 transition cursor-pointer"
                      >
                        <div className="font-mono font-bold text-slate-100">
                          {formatUnicodeAccidental(d.triadSymbol)}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {formatUnicodeAccidental(d.seventhSymbol)}
                        </div>
                      </button>
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        openDeepLink({
                          space: 'workbench',
                          subView: 'circle',
                          root: entry.majorRoot,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-500/15 hover:bg-sky-500/30 text-sky-200 border border-sky-400/35 cursor-pointer"
                    >
                      切至此调 <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table 3: 7 Church Modes Brightness Spectrum */}
      {activeTab === 'modes' && (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-sky-500/10 to-purple-500/15 px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="font-bold text-amber-200">☀ 最明亮 Brightest（Lydian #4）</span>
            <span className="text-slate-300 hidden sm:inline">
              每向右一步仅降低 1 个音半音，明暗色彩逐级递进
            </span>
            <span className="font-bold text-purple-200">☾ 最暗沉 Darkest（Locrian b2/b5）</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-2.5">
            {modeSpectrum.map(({ scale, stepChangeZh }, idx) => (
              <div
                key={scale.id}
                className="rounded-xl border border-slate-700/50 bg-[#131A26] p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => auditionScale(scale.id)}
                      className="p-1 rounded bg-[#0B0F17] text-emerald-300 hover:bg-emerald-500/20 border border-slate-700/60 cursor-pointer"
                      title="以 A 为主音平行对比试听"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-extrabold text-white">{scale.nameZh}</h3>
                  <p className="text-[11px] text-sky-300">{scale.nameEn}</p>
                  <div className="text-[11px] font-mono text-slate-200 bg-[#0B0F17] px-2 py-1 rounded border border-slate-800">
                    {scale.formulaText}
                  </div>
                  <div className="text-[11px] text-amber-300 font-medium">{stepChangeZh}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{scale.moodZh}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openDeepLink({
                      space: 'workbench',
                      subView: 'scales',
                      scaleId: scale.id,
                    })
                  }
                  className="w-full py-1.5 rounded-lg text-[11px] font-semibold bg-[#1C2536] hover:bg-sky-500/25 text-sky-200 border border-slate-700/60 cursor-pointer"
                >
                  在工作台展开 →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table 4: Chord-Scale Matching Matrix */}
      {activeTab === 'chord-scale' && (
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-700/50 bg-[#161F2E] text-slate-400">
                <th className="py-3 px-4">和弦性质</th>
                <th className="py-3 px-4">常见功能和声环境</th>
                <th className="py-3 px-4">首选推荐音阶（点击载入）</th>
                <th className="py-3 px-4">进阶色彩音阶</th>
                <th className="py-3 px-4">强拍目标落音建议</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {CHORD_SCALE_MATRIX.map((row) => (
                <tr key={row.chordQualityId} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-mono font-bold text-white whitespace-nowrap">
                    {row.chordLabel}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{row.functionHintZh}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {row.primaryScaleIds.map((sid) => {
                        const sc = getScaleById(sid);
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() =>
                              openDeepLink({
                                space: 'workbench',
                                subView: 'chords',
                                chordQualityId: row.chordQualityId,
                                scaleId: sid,
                                overlayScale: true,
                              })
                            }
                            className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 font-medium cursor-pointer"
                          >
                            {sc.nameZh}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {row.advancedScaleIds.map((sid) => {
                        const sc = getScaleById(sid);
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() =>
                              openDeepLink({
                                space: 'workbench',
                                subView: 'chords',
                                chordQualityId: row.chordQualityId,
                                scaleId: sid,
                                overlayScale: true,
                              })
                            }
                            className="px-2 py-0.5 rounded bg-purple-500/15 hover:bg-purple-500/30 text-purple-200 border border-purple-400/35 font-medium cursor-pointer"
                          >
                            {sc.nameZh}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-amber-200/90">{row.targetNotesZh}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Table 5: Styles / Scales / Tunings / Techniques Comparison */}
      {activeTab === 'styles' && (
        <div className="rounded-xl border border-slate-700/45 bg-[#131A26] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[880px]">
            <thead>
              <tr className="border-b border-slate-700/50 bg-[#161F2E] text-slate-400">
                <th className="py-3 px-4">电吉他风格</th>
                <th className="py-3 px-4">推荐调弦</th>
                <th className="py-3 px-4">核心音阶</th>
                <th className="py-3 px-4">典型进行</th>
                <th className="py-3 px-4">招牌技法与音色取向</th>
                <th className="py-3 px-4 text-right">实战馆</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {STYLE_PROFILES.map((st) => (
                <tr key={st.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: st.accentHex }}
                    />
                    {st.nameZh}
                    <div className="text-[10px] text-slate-400 font-normal pl-4">{st.nameEn}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {st.recommendedTuningIds.map((tid) => getTuningById(tid).name).join(' / ')}
                  </td>
                  <td className="py-3 px-4 text-sky-200">
                    {st.coreScaleIds.map((sid) => getScaleById(sid).nameZh).join('、')}
                  </td>
                  <td className="py-3 px-4 font-mono text-amber-200">
                    {st.typicalProgressions[0]?.numerals}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {st.signatureTechniquesZh.map((t) => t.nameZh).join(' · ')}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        openDeepLink({
                          space: 'atlas',
                          atlasTab: 'styles',
                          focusItemId: st.id,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-pointer"
                    >
                      听乐句 <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
