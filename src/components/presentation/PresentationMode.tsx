import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Maximize2,
  Minimize2,
  Play,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  formatUnicodeAccidental,
  type ChordVoicing,
  type FretNode,
  type LabelMode,
  type NoteSpelling,
  type PitchClass,
  type TuningConfig,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { FretboardSVG } from '../fretboard/FretboardSVG';
import { LEGEND_ITEMS, ROLE_STYLES } from '../fretboard/roleColors';

export interface PresentationModeProps {
  titleZh: string;
  titleEn: string;
  formulaText: string;
  subtitle: string;
  noteChips: Array<{ label: string; interval: string; isChar?: boolean; color: string }>;
  tuning: TuningConfig;
  nodes: readonly FretNode[];
  spellingMap?: ReadonlyMap<PitchClass, NoteSpelling>;
  focusRange?: [number, number];
  activeVoicing?: ChordVoicing | null;
  dualLayerMode?: boolean;
  onPlayToggle: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onNoteClick: (node: FretNode, e: React.MouseEvent | React.PointerEvent) => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  titleZh,
  titleEn,
  formulaText,
  subtitle,
  noteChips,
  tuning,
  nodes,
  spellingMap,
  focusRange,
  activeVoicing,
  dualLayerMode,
  onPlayToggle,
  onStepPrev,
  onStepNext,
  onNoteClick,
}) => {
  const fretCount = useAppStore((s) => s.fretCount);
  const leftHanded = useAppStore((s) => s.leftHanded);
  const labelMode = useAppStore((s) => s.labelMode);
  const setLabelMode = useAppStore((s) => s.setLabelMode);
  const accidentalPref = useAppStore((s) => s.accidentalPref);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const activePlayingNote = useAppStore((s) => s.activePlayingNote);
  const spotlightPins = useAppStore((s) => s.spotlightPins);
  const clearSpotlightPins = useAppStore((s) => s.clearSpotlightPins);
  const setPresentationMode = useAppStore((s) => s.setPresentationMode);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Headless or browser policy may decline fullscreen; pure overlay still works flawlessly
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#070A10] text-slate-50 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-label="一键大屏教学演示模式"
    >
      {/* Top Floating Bilingual Theory Summary Card */}
      <div className="max-w-[1480px] w-full mx-auto rounded-2xl border border-slate-700/50 bg-[#111827]/95 backdrop-blur-md px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/35">
              <Sparkles className="w-3 h-3" /> Presentation Stage
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {formatUnicodeAccidental(titleZh)}
            </h1>
            <span className="text-sm text-sky-300 font-medium">
              {formatUnicodeAccidental(titleEn)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="font-mono text-amber-300 font-semibold">{formulaText}</span>
            <span>{subtitle}</span>
            <span className="text-slate-400">调弦：{tuning.labelZh}</span>
          </div>
        </div>

        {/* Spelled Notes Summary Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {noteChips.map((chip, i) => (
            <div
              key={`${chip.label}-${i}`}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0F17] border text-xs"
              style={{
                borderColor: chip.isChar ? '#F59E0B' : 'rgba(148,163,184,0.28)',
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: chip.color }}
              />
              <span className="font-bold text-slate-100">
                {formatUnicodeAccidental(chip.label)}
              </span>
              <span className="font-mono text-[11px] text-slate-400">{chip.interval}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Center Maximized Enlarged Interactive Fretboard (>= 65% stage focus) */}
      <div className="flex-1 flex flex-col justify-center max-w-[1520px] w-full mx-auto my-4">
        <div className="rounded-2xl border border-slate-700/45 bg-[#0E1420] p-4 sm:p-6 shadow-2xl space-y-4">
          <FretboardSVG
            tuning={tuning}
            fretCount={fretCount}
            leftHanded={leftHanded}
            labelMode={labelMode}
            accidentalPref={accidentalPref}
            nodes={nodes}
            spellingMap={spellingMap}
            focusRange={focusRange}
            activeVoicing={activeVoicing}
            dualLayerMode={dualLayerMode}
            activePlayingNote={activePlayingNote}
            spotlightPins={spotlightPins}
            enlarged
            onNoteClick={onNoteClick}
          />

          {/* High-contrast Color Legend for Projection Clarity */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              {LEGEND_ITEMS.map((item) => (
                <span key={item.role} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: ROLE_STYLES[item.role].fill }}
                  />
                  <span>
                    {ROLE_STYLES[item.role].labelZh} ({item.desc})
                  </span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <span className="w-3 h-3 rounded-full border-2 border-cyan-400 inline-block" />
                讲师临时点选高亮（直接点击指板添加/移除）
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Compact Control Capsule */}
      <div className="max-w-[1160px] w-full mx-auto rounded-2xl border border-slate-700/50 bg-[#111827]/95 backdrop-blur-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPlayToggle}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              isPlaying
                ? 'bg-rose-500/25 text-rose-100 border border-rose-400/50'
                : 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/50'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isPlaying ? '停止' : '播放试听'}</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#0B0F17] text-slate-300">Space</kbd>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onStepPrev}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C2536] hover:bg-slate-700 text-slate-200 border border-slate-700/60 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> 上一把位/指型 (←)
            </button>
            <button
              type="button"
              onClick={onStepNext}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C2536] hover:bg-slate-700 text-slate-200 border border-slate-700/60 cursor-pointer"
            >
              下一把位/指型 (→) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Label Mode 1/2/3 */}
        <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-slate-700/60">
          {(
            [
              { id: 'note', k: '1', label: '音名' },
              { id: 'interval', k: '2', label: '音程' },
              { id: 'degree', k: '3', label: '级数' },
            ] as Array<{ id: LabelMode; k: string; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setLabelMode(m.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                labelMode === m.id
                  ? 'bg-rose-500/30 text-white border border-rose-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {m.k} {m.label}
            </button>
          ))}
        </div>

        {/* Spotlight Clear + Fullscreen + Exit */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearSpotlightPins}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1C2536] hover:bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>清空高亮 ({spotlightPins.length})</span>
            <kbd className="text-[10px] px-1 rounded bg-[#0B0F17] text-slate-300">C</kbd>
          </button>

          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            title="切换浏览器原生全屏"
            className="p-1.5 rounded-lg bg-[#1C2536] hover:bg-slate-700 text-slate-200 border border-slate-700/60 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (document.fullscreenElement) {
                void document.exitFullscreen().catch(() => {});
              }
              setPresentationMode(false);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 border border-rose-400/45 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>退出</span>
            <kbd className="text-[10px] px-1 rounded bg-[#0B0F17] text-slate-300">Esc</kbd>
          </button>
        </div>
      </div>
    </div>
  );
};
