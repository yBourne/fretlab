import React, { useState } from 'react';
import { FlipHorizontal2, Focus, Minus, Plus, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  PRESET_TUNINGS,
  formatUnicodeAccidental,
  midiToOctave,
  normalizePitchClass,
  spellPitchClass,
  type LabelMode,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

export const GuitarToolbar: React.FC = () => {
  const tuning = useAppStore((s) => s.tuning);
  const setPresetTuning = useAppStore((s) => s.setPresetTuning);
  const adjustCustomString = useAppStore((s) => s.adjustCustomString);
  const fretCount = useAppStore((s) => s.fretCount);
  const setFretCount = useAppStore((s) => s.setFretCount);
  const leftHanded = useAppStore((s) => s.leftHanded);
  const setLeftHanded = useAppStore((s) => s.setLeftHanded);
  const fretRange = useAppStore((s) => s.fretRange);
  const setFretRange = useAppStore((s) => s.setFretRange);
  const labelMode = useAppStore((s) => s.labelMode);
  const setLabelMode = useAppStore((s) => s.setLabelMode);
  const octaveFinderEnabled = useAppStore((s) => s.octaveFinderEnabled);
  const setOctaveFinderEnabled = useAppStore((s) => s.setOctaveFinderEnabled);
  const accidentalPref = useAppStore((s) => s.accidentalPref);

  const [customOpen, setCustomOpen] = useState(false);

  const labelOptions: Array<{ id: LabelMode; keyHint: string; text: string }> = [
    { id: 'note', keyHint: '1', text: '音名' },
    { id: 'interval', keyHint: '2', text: '音程' },
    { id: 'degree', keyHint: '3', text: '级数' },
  ];

  const quickRanges: Array<{ label: string; range: [number, number] }> = [
    { label: '全指板', range: [0, fretCount] },
    { label: '0–12品', range: [0, 12] },
    { label: '5–17品', range: [5, 17] },
    { label: `12–${fretCount}品`, range: [12, fretCount] },
  ];

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-slate-700/40 bg-[#131A26] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Tuning selector + custom micro-tuner button */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>调弦</span>
            <select
              aria-label="电吉他调弦预设"
              value={tuning.isCustom ? 'custom' : tuning.id}
              onChange={(e) => {
                if (e.target.value !== 'custom') setPresetTuning(e.target.value);
              }}
              className="bg-[#0B0F17] text-slate-100 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-700/60 focus:outline-none focus:border-sky-400 cursor-pointer"
            >
              {PRESET_TUNINGS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.labelZh}
                </option>
              ))}
              {tuning.isCustom && <option value="custom">{tuning.labelZh}</option>}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              customOpen || tuning.isCustom
                ? 'bg-sky-500/20 text-sky-200 border-sky-400/40'
                : 'bg-[#1C2536] text-slate-300 border-slate-700/50 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>逐弦微调</span>
          </button>

          {/* 22 / 24 Frets */}
          <div className="flex items-center rounded-lg bg-[#0B0F17] p-0.5 border border-slate-700/50 text-xs">
            {([22, 24] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setFretCount(cnt)}
                className={`px-2 py-1 rounded-md font-medium transition cursor-pointer ${
                  fretCount === cnt
                    ? 'bg-[#1C2536] text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cnt}品
              </button>
            ))}
          </div>

          {/* Left-handed flip */}
          <button
            type="button"
            onClick={() => setLeftHanded(!leftHanded)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              leftHanded
                ? 'bg-purple-500/20 text-purple-200 border-purple-400/40'
                : 'bg-[#1C2536] text-slate-300 border-slate-700/50 hover:text-white'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            <span>左手翻转</span>
          </button>
        </div>

        {/* Center/Right: Focus range + Label Mode + Octave Finder */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Position Focus Windows */}
          <div className="flex items-center gap-1 bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
            <Focus className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5 hidden sm:inline" />
            {quickRanges.map((qr) => {
              const active = fretRange[0] === qr.range[0] && fretRange[1] === qr.range[1];
              return (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => setFretRange(qr.range)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/25 text-sky-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {qr.label}
                </button>
              );
            })}
          </div>

          {/* Label Mode (Note / Interval / Degree) */}
          <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
            {labelOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLabelMode(opt.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  labelMode === opt.id
                    ? 'bg-rose-500/25 text-rose-100 border border-rose-400/35'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span className="text-[10px] opacity-65 font-mono">{opt.keyHint}</span>
                <span>{opt.text}</span>
              </button>
            ))}
          </div>

          {/* Octave Finder */}
          <button
            type="button"
            onClick={() => setOctaveFinderEnabled(!octaveFinderEnabled)}
            title="悬停时高亮全指板同音名八度位置"
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              octaveFinderEnabled
                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                : 'bg-[#1C2536] text-slate-400 border-slate-700/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>同音八度高亮</span>
          </button>
        </div>
      </div>

      {/* Collapsible Per-String Custom Tuning Drawer */}
      {customOpen && (
        <div className="rounded-xl border border-sky-400/25 bg-[#161F2E] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold text-sky-300">
              逐弦自定义调弦（安全音域 C1–G5）：
            </span>
            {tuning.openStringMidi.map((midi, idx) => {
              const stringNum = 6 - idx;
              const noteLabel = `${formatUnicodeAccidental(
                spellPitchClass(normalizePitchClass(midi), accidentalPref).display,
              )}${midiToOctave(midi)}`;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-1 bg-[#0B0F17] px-2 py-1 rounded-lg border border-slate-700/60"
                >
                  <span className="text-[10px] text-slate-400 mr-0.5">{stringNum}弦</span>
                  <button
                    type="button"
                    aria-label={`降低第${stringNum}弦半音`}
                    onClick={() => adjustCustomString(idx, -1)}
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-9 text-center text-xs font-mono font-bold text-slate-100">
                    {noteLabel}
                  </span>
                  <button
                    type="button"
                    aria-label={`升高第${stringNum}弦半音`}
                    onClick={() => adjustCustomString(idx, 1)}
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setPresetTuning('standard-e')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-300 hover:text-white bg-slate-800/80 border border-slate-700/60 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            恢复 Standard E
          </button>
        </div>
      )}
    </div>
  );
};
