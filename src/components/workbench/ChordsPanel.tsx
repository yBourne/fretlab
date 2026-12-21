import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import {
  CHORD_QUALITIES,
  ROOT_OPTIONS,
  SCALES,
  formatUnicodeAccidental,
  getChordQualityById,
  getScaleById,
  type ChordCategory,
  type ChordVoicing,
  type VoicingCategory,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

export interface ChordsPanelProps {
  chordSymbol: string;
  voicings: readonly ChordVoicing[];
  activeVoicing: ChordVoicing | null;
}

const CHORD_CATEGORIES: ReadonlyArray<{ id: ChordCategory; labelZh: string }> = [
  { id: 'triad', labelZh: '三和弦' },
  { id: 'power', labelZh: '强力 5' },
  { id: 'suspended', labelZh: '挂留 Sus' },
  { id: 'seventh', labelZh: '七和弦' },
  { id: 'extended', labelZh: '延伸与变化' },
];

const VOICING_FAMILIES: ReadonlyArray<{ id: VoicingCategory; labelZh: string }> = [
  { id: 'all', labelZh: '全部指型' },
  { id: 'caged', labelZh: 'CAGED 把位' },
  { id: 'standard', labelZh: '常规/开放' },
  { id: 'shell', labelZh: 'Shell 3-7骨架' },
  { id: 'drop2', labelZh: 'Drop-2' },
  { id: 'drop3', labelZh: 'Drop-3' },
];

export const ChordsPanel: React.FC<ChordsPanelProps> = ({
  chordSymbol,
  voicings,
  activeVoicing,
}) => {
  const root = useAppStore((s) => s.root);
  const setRoot = useAppStore((s) => s.setRoot);
  const chordQualityId = useAppStore((s) => s.chordQualityId);
  const setChordQualityId = useAppStore((s) => s.setChordQualityId);
  const voicingCategory = useAppStore((s) => s.voicingCategory);
  const setVoicingCategory = useAppStore((s) => s.setVoicingCategory);
  const voicingIndex = useAppStore((s) => s.voicingIndex);
  const setVoicingIndex = useAppStore((s) => s.setVoicingIndex);
  const chordDisplayMode = useAppStore((s) => s.chordDisplayMode);
  const setChordDisplayMode = useAppStore((s) => s.setChordDisplayMode);
  const overlayScale = useAppStore((s) => s.overlayScale);
  const setOverlayScale = useAppStore((s) => s.setOverlayScale);
  const scaleId = useAppStore((s) => s.scaleId);
  const setScaleId = useAppStore((s) => s.setScaleId);

  const activeQuality = getChordQualityById(chordQualityId);
  const [selectedCat, setSelectedCat] = useState<ChordCategory>(activeQuality.category);

  React.useEffect(() => {
    setSelectedCat(activeQuality.category);
  }, [activeQuality.category]);

  const qualitiesInCat = CHORD_QUALITIES.filter((q) => q.category === selectedCat);

  const activeScale = getScaleById(scaleId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 7 cols: Root, Quality Selector & Voicing Browser */}
      <div className="lg:col-span-7 min-w-0 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 space-y-4">
        {/* Shared Root Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">和弦根音 Root（跨视角同步保持）</span>
            <span className="font-mono text-sky-300 font-bold">
              {formatUnicodeAccidental(chordSymbol)} · {activeQuality.formulaText}
            </span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {ROOT_OPTIONS.map((opt) => (
              <button
                key={opt.pc}
                type="button"
                onClick={() => setRoot(opt.pc)}
                className={`py-1.5 px-1 rounded-lg text-xs font-bold transition cursor-pointer border ${
                  root === opt.pc
                    ? 'bg-rose-500 text-white border-rose-300 shadow-sm shadow-rose-500/30'
                    : 'bg-[#0B0F17] text-slate-300 border-slate-700/60 hover:border-slate-500 hover:text-white'
                }`}
              >
                {opt.altLabel ?? opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chord Categories + Quality Pills */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {CHORD_CATEGORIES.map((cat) => {
                const active = selectedCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCat(cat.id);
                      const first = CHORD_QUALITIES.find((q) => q.category === cat.id);
                      if (first) setChordQualityId(first.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                        : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-100'
                    }`}
                  >
                    {cat.labelZh}
                  </button>
                );
              })}
            </div>

            {/* Voicing vs Arpeggio Toggle */}
            <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
              <button
                type="button"
                onClick={() => setChordDisplayMode('voicing')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  chordDisplayMode === 'voicing'
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                和弦指型 Voicing
              </button>
              <button
                type="button"
                onClick={() => setChordDisplayMode('arpeggio')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  chordDisplayMode === 'arpeggio'
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                全指板琶音 Arpeggio
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {qualitiesInCat.map((q) => {
              const active = q.id === chordQualityId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setChordQualityId(q.id);
                    setScaleId(q.recommendedScaleId);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-purple-500/25 text-purple-100 border-purple-400/50'
                      : 'bg-[#1C2536]/80 text-slate-300 border-slate-700/50 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <span>{q.symbol || 'Maj'}</span>
                  <span className="ml-1.5 text-[10px] opacity-75 font-normal">{q.nameZh}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Voicing Category Filter & Carousel */}
        <div className="pt-2 border-t border-slate-700/40 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {VOICING_FAMILIES.map((vf) => (
                <button
                  key={vf.id}
                  type="button"
                  onClick={() => setVoicingCategory(vf.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                    voicingCategory === vf.id
                      ? 'bg-sky-500/20 text-sky-200 border-sky-400/40'
                      : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-200'
                  }`}
                >
                  {vf.labelZh}
                </button>
              ))}
            </div>

            {voicings.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  aria-label="上一个指型"
                  onClick={() =>
                    setVoicingIndex((voicingIndex - 1 + voicings.length) % voicings.length)
                  }
                  className="p-1 rounded bg-[#0B0F17] border border-slate-700/60 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-slate-300">
                  {Math.min(voicingIndex + 1, voicings.length)} / {voicings.length}
                </span>
                <button
                  type="button"
                  aria-label="下一个指型"
                  onClick={() => setVoicingIndex((voicingIndex + 1) % voicings.length)}
                  className="p-1 rounded bg-[#0B0F17] border border-slate-700/60 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {voicings.length === 0 ? (
            <div className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-3 text-xs text-slate-400">
              当前调弦与「{VOICING_FAMILIES.find((f) => f.id === voicingCategory)?.labelZh}」筛选下未找到该和弦指型，请切换「全部指型」或查看全指板琶音。
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {voicings.map((v, idx) => {
                const active = activeVoicing?.id === v.id;
                const fretSig = v.frets.map((f) => (f === null ? 'x' : f)).join('-');
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setChordDisplayMode('voicing');
                      setVoicingIndex(idx);
                    }}
                    className={`shrink-0 text-left px-3 py-2 rounded-lg border transition cursor-pointer min-w-[132px] ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/55 text-slate-50 shadow-sm'
                        : 'bg-[#0B0F17] border-slate-700/60 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold">
                        {v.cagedShape ? `${v.cagedShape}-Shape` : `#${idx + 1}`}
                      </span>
                      <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-slate-800 text-sky-300">
                        {v.voicingCategory}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-slate-200 mt-1">{fretSig}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {v.baseFret}品起{v.barre ? ` · ${v.barre.fret}品横按` : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right 5 cols: Chord Info + Dual-Layer Chord & Scale Overlay Controls */}
      <div className="lg:col-span-5 min-w-0 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {formatUnicodeAccidental(chordSymbol)} · {activeQuality.nameZh}
              </h2>
              <p className="text-xs text-purple-300 font-medium">
                {activeQuality.nameEn}
                {activeVoicing
                  ? ` · 当前指型 ${activeVoicing.frets.map((f) => (f === null ? 'x' : f)).join('-')}`
                  : ''}
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-1 rounded-md bg-[#0B0F17] text-slate-200 border border-slate-700/60 shrink-0">
              {activeQuality.formulaText}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{activeQuality.moodZh}</p>

          {/* Dual-Layer Overlay Card */}
          <div className="rounded-xl border border-sky-400/30 bg-[#0B0F17]/90 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-bold text-slate-100">
                  和弦内音 + 目标音阶双层叠加对照
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={overlayScale}
                onClick={() => setOverlayScale(!overlayScale)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  overlayScale
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {overlayScale ? '叠加已开启' : '叠加已关闭'}
              </button>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              开启后，指板前景以大圆高亮<strong className="text-slate-200">和弦内音（即兴目标落音）</strong>，背景以柔和圆点叠加<strong className="text-amber-300">目标音阶与特征音</strong>，清晰看懂 Solo 如何围绕和弦骨架行走。
            </p>

            <label className="flex items-center gap-2 text-xs min-w-0">
              <span className="text-slate-400 shrink-0">背景音阶：</span>
              <select
                aria-label="叠加背景音阶"
                value={scaleId}
                onChange={(e) => setScaleId(e.target.value)}
                disabled={!overlayScale}
                className="flex-1 min-w-0 w-full truncate bg-[#131A26] text-slate-100 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700/60 focus:outline-none focus:border-sky-400 disabled:opacity-50 cursor-pointer"
              >
                {SCALES.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.nameZh} ({sc.nameEn})
                  </option>
                ))}
              </select>
            </label>

            {overlayScale && (
              <div className="text-[11px] text-sky-300/90 flex items-center justify-between pt-1">
                <span>当前对照：{activeScale.nameZh}</span>
                <span className="font-mono text-slate-400">{activeScale.formulaText}</span>
              </div>
            )}
          </div>
        </div>

        <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-700/40 flex items-center justify-between">
          <span>支持任意自定义调弦动态实时搜索可弹指型</span>
          <span className="text-slate-300">方向键 ← / → 快速切换指型</span>
        </div>
      </div>
    </div>
  );
};
