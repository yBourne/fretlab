import React from 'react';
import { ArrowRight, Link2, Sparkles } from 'lucide-react';
import {
  ROOT_OPTIONS,
  SCALE_FAMILIES,
  formatUnicodeAccidental,
  getDiatonicBrightnessSpectrum,
  getScaleById,
  getScalesByFamily,
  type PositionBox,
  type PositionSystem,
  type ScaleNote,
} from '../../theory';
import { useAppStore, type ScalePlayDirection } from '../../store/useAppStore';
import { ROLE_STYLES } from '../fretboard/roleColors';

export interface ScalesPanelProps {
  rootDisplay: string;
  scaleNotes: readonly ScaleNote[];
  positionBoxes: readonly PositionBox[];
  activePositionBox: PositionBox | null;
  onJumpToChord: (qualityId: string) => void;
}

const CHORD_LABEL_TO_ID: Record<string, string> = {
  Maj: 'major',
  m: 'minor',
  '5': '5',
  Maj7: 'maj7',
  m7: 'm7',
  '7': '7',
  m7b5: 'm7b5',
  dim: 'dim',
  dim7: 'dim7',
  aug: 'aug',
  'm(maj7)': 'mmaj7',
  add9: 'add9',
  '6': '6',
  m6: 'm6',
  '9': '9',
  Maj9: 'maj9',
  m9: 'm9',
  '7#9': '7sharp9',
  '7b9': '7flat9',
  '7sus4': '7sus4',
  '13': '13',
  sus2: 'sus2',
};

export const ScalesPanel: React.FC<ScalesPanelProps> = ({
  rootDisplay,
  scaleNotes,
  positionBoxes,
  activePositionBox,
  onJumpToChord,
}) => {
  const root = useAppStore((s) => s.root);
  const setRoot = useAppStore((s) => s.setRoot);
  const scaleId = useAppStore((s) => s.scaleId);
  const setScaleId = useAppStore((s) => s.setScaleId);
  const positionSystem = useAppStore((s) => s.positionSystem);
  const setPositionSystem = useAppStore((s) => s.setPositionSystem);
  const positionIndex = useAppStore((s) => s.positionIndex);
  const setPositionIndex = useAppStore((s) => s.setPositionIndex);
  const chainAdjacent = useAppStore((s) => s.chainAdjacent);
  const setChainAdjacent = useAppStore((s) => s.setChainAdjacent);
  const scalePlayDirection = useAppStore((s) => s.scalePlayDirection);
  const setScalePlayDirection = useAppStore((s) => s.setScalePlayDirection);

  const activeScale = getScaleById(scaleId);
  const activeFamilyId = activeScale.familyId;
  const familyScales = getScalesByFamily(activeFamilyId);
  const brightnessModes = getDiatonicBrightnessSpectrum();

  const charNotes = scaleNotes.filter((n) => n.isCharacteristic);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 7 cols: Root, 5 Families, Scale Picker & Position Controls */}
      <div className="lg:col-span-7 min-w-0 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 space-y-4">
        {/* Root Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">主音 / 调中心 Root</span>
            <span className="text-slate-400">切换主音自动执行智能等音拼写</span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {ROOT_OPTIONS.map((opt) => {
              const selected = root === opt.pc;
              return (
                <button
                  key={opt.pc}
                  type="button"
                  onClick={() => setRoot(opt.pc)}
                  className={`py-1.5 px-1 rounded-lg text-xs font-bold transition cursor-pointer border ${
                    selected
                      ? 'bg-rose-500 text-white border-rose-300 shadow-sm shadow-rose-500/30'
                      : 'bg-[#0B0F17] text-slate-300 border-slate-700/60 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {opt.altLabel ?? opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Scale Family Tabs */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-300 block">五大音阶家族 Scale Families</span>
          <div className="flex flex-wrap gap-1.5">
            {SCALE_FAMILIES.map((fam) => {
              const active = fam.id === activeFamilyId;
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => {
                    const first = getScalesByFamily(fam.id)[0];
                    if (first) setScaleId(first.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                      : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-100'
                  }`}
                >
                  {fam.nameZh}
                </button>
              );
            })}
          </div>

          {/* Scales inside active family */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {familyScales.map((sc) => {
              const active = sc.id === scaleId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScaleId(sc.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 text-amber-100 border-amber-400/50'
                      : 'bg-[#1C2536]/80 text-slate-300 border-slate-700/50 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <span>{sc.nameZh}</span>
                  <span className="ml-1.5 text-[10px] opacity-70 font-normal">{sc.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Diatonic 7-Mode Brightness Spectrum quick switcher */}
        {activeFamilyId === 'diatonic-modes' && (
          <div className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>七大教会调式明暗光谱（同主音平行对比）</span>
              <span className="text-amber-300">最亮 #4 → 最暗 b2/b5</span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {brightnessModes.map((m) => {
                const active = m.id === scaleId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setScaleId(m.id)}
                    className={`py-1 px-1 rounded text-[11px] font-semibold truncate border transition cursor-pointer ${
                      active
                        ? 'bg-amber-500/25 text-amber-100 border-amber-400/55'
                        : 'bg-[#131A26] text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                    title={`${m.nameZh} (${m.nameEn}): ${m.formulaText}`}
                  >
                    {m.nameEn.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Position System (Full / CAGED / 3NPS) + Playback Direction */}
        <div className="pt-2 border-t border-slate-700/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">把位体系</span>
            <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
              {(
                [
                  { id: 'full', label: '全指板 Full' },
                  { id: 'caged', label: 'CAGED 五把位' },
                  { id: '3nps', label: '3NPS 每弦三音' },
                ] as Array<{ id: PositionSystem; label: string }>
              ).map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => setPositionSystem(sys.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    positionSystem === sys.id
                      ? 'bg-sky-500/25 text-sky-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sys.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">试听顺序</span>
            <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
              {(
                [
                  { id: 'asc', label: '低→高' },
                  { id: 'desc', label: '高→低' },
                  { id: 'up-down', label: '往返' },
                ] as Array<{ id: ScalePlayDirection; label: string }>
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setScalePlayDirection(d.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                    scalePlayDirection === d.id
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Position Box Buttons when CAGED or 3NPS active */}
        {positionSystem !== 'full' && positionBoxes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {positionBoxes.map((box, idx) => {
              const active = idx === positionIndex;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => setPositionIndex(idx)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                      : 'bg-[#0B0F17] text-slate-300 border-slate-700/60 hover:border-slate-500'
                  }`}
                >
                  {box.cagedShape
                    ? `${box.cagedShape}指型 (${box.startFret}-${box.endFret}品)`
                    : `${box.label} (${box.startFret}-${box.endFret}品)`}
                </button>
              );
            })}

            {positionSystem === 'caged' && (
              <button
                type="button"
                onClick={() => setChainAdjacent(!chainAdjacent)}
                className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  chainAdjacent
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45'
                    : 'bg-[#1C2536] text-slate-300 border-slate-700/50 hover:text-white'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                相邻双把位串联
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right 5 cols: Concise Bilingual Scale Theory Card */}
      <div className="lg:col-span-5 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {formatUnicodeAccidental(rootDisplay)} {activeScale.nameZh}
              </h2>
              <p className="text-xs text-sky-300 font-medium">
                {formatUnicodeAccidental(rootDisplay)} {activeScale.nameEn}
                {activePositionBox ? ` · ${activePositionBox.labelZh}` : ' · 全指板展开'}
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-1 rounded-md bg-[#0B0F17] text-slate-200 border border-slate-700/60 shrink-0">
              {activeScale.formulaText}
            </span>
          </div>

          {/* Spelled Scale Notes Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              音阶构成音与语义音程（智能等音拼写）
            </span>
            <div className="flex flex-wrap gap-1.5">
              {scaleNotes.map((sn) => {
                const st = ROLE_STYLES[sn.role];
                return (
                  <div
                    key={`${sn.semitones}-${sn.degreeLabel}`}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0F17] border"
                    style={{
                      borderColor: sn.isCharacteristic ? '#F59E0B' : 'rgba(148,163,184,0.22)',
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: st.fill }}
                    />
                    <span className="text-xs font-bold text-slate-100">
                      {formatUnicodeAccidental(sn.spelling.display)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{sn.intervalLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Characteristic Notes Callout */}
          {charNotes.length > 0 && (
            <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 px-3 py-2 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100 leading-relaxed">
                <span className="font-semibold">调式特征音 Characteristic：</span>
                {charNotes
                  .map(
                    (c) =>
                      `${formatUnicodeAccidental(c.spelling.display)} (${c.intervalLabel})`,
                  )
                  .join('、')}
                <span className="text-amber-200/80">
                  {' '}
                  — 演奏时强调特征音可瞬间立住调式色彩。
                </span>
              </div>
            </div>
          )}

          {/* Mood & Usage */}
          <p className="text-xs text-slate-300 leading-relaxed">{activeScale.moodZh}</p>
        </div>

        {/* Suitable Chords Quick Jump */}
        <div className="pt-2.5 border-t border-slate-700/40 space-y-1.5">
          <span className="text-[11px] text-slate-400 block">适配和弦环境（点击一键切至和弦视图对照）：</span>
          <div className="flex flex-wrap gap-1.5">
            {activeScale.suitableChords.map((ch) => {
              const qId = CHORD_LABEL_TO_ID[ch];
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => qId && onJumpToChord(qId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#1C2536] hover:bg-sky-500/20 text-slate-200 hover:text-sky-200 border border-slate-700/60 hover:border-sky-400/40 transition cursor-pointer"
                >
                  <span>
                    {formatUnicodeAccidental(rootDisplay)}
                    {ch === 'Maj' ? '' : ch}
                  </span>
                  <ArrowRight className="w-3 h-3 opacity-60" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
