import React from 'react';
import { ArrowRight, Eraser, Search, Sparkles } from 'lucide-react';
import {
  createNote,
  formatUnicodeAccidental,
  normalizePitchClass,
  type ChordMatchResult,
  type FretCoordinate,
  type PitchClass,
  type TuningConfig,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

export interface ExplorerPanelProps {
  tuning: TuningConfig;
  chordMatches: readonly ChordMatchResult[];
  onInspectMatchInChords: (root: PitchClass, qualityId: string) => void;
}

const QUICK_PIN_PRESETS: ReadonlyArray<{
  label: string;
  pins: FretCoordinate[];
}> = [
  {
    label: 'C Major (开放)',
    pins: [
      { stringIndex: 1, fret: 3 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 0 },
      { stringIndex: 4, fret: 1 },
      { stringIndex: 5, fret: 0 },
    ],
  },
  {
    label: 'C/E 第一转位',
    pins: [
      { stringIndex: 0, fret: 0 },
      { stringIndex: 1, fret: 3 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 0 },
      { stringIndex: 4, fret: 1 },
    ],
  },
  {
    label: 'Am7 Shell (省5音)',
    pins: [
      { stringIndex: 0, fret: 5 },
      { stringIndex: 2, fret: 5 },
      { stringIndex: 3, fret: 5 },
    ],
  },
  {
    label: 'E7#9 Hendrix',
    pins: [
      { stringIndex: 1, fret: 7 },
      { stringIndex: 2, fret: 6 },
      { stringIndex: 3, fret: 7 },
      { stringIndex: 4, fret: 8 },
    ],
  },
  {
    label: 'E5 强力和弦',
    pins: [
      { stringIndex: 0, fret: 0 },
      { stringIndex: 1, fret: 2 },
      { stringIndex: 2, fret: 2 },
    ],
  },
];

export const ExplorerPanel: React.FC<ExplorerPanelProps> = ({
  tuning,
  chordMatches,
  onInspectMatchInChords,
}) => {
  const customPins = useAppStore((s) => s.customPins);
  const clearCustomPins = useAppStore((s) => s.clearCustomPins);
  const setCustomPins = useAppStore((s) => s.setCustomPins);
  const freePinMode = useAppStore((s) => s.freePinMode);
  const setFreePinMode = useAppStore((s) => s.setFreePinMode);
  const accidentalPref = useAppStore((s) => s.accidentalPref);
  const setAccidentalPref = useAppStore((s) => s.setAccidentalPref);
  const lastInspectedNode = useAppStore((s) => s.lastInspectedNode);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 6 cols: Free Annotation & Pitch Inspector */}
      <div className="lg:col-span-6 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              自由指板探索与多点标注 · Fretboard Explorer
            </h2>
            <p className="text-xs text-slate-400">
              直接点击指板任意弦品即刻发声并标注（同弦点击自动替换，再次点击取消）
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFreePinMode(!freePinMode)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                freePinMode
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45'
                  : 'bg-[#0B0F17] text-slate-400 border-slate-700/60'
              }`}
            >
              {freePinMode ? '点按标注：开启' : '仅试听不标注'}
            </button>
            <button
              type="button"
              onClick={clearCustomPins}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1C2536] hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 border border-slate-700/50 transition cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              清空标注
            </button>
          </div>
        </div>

        {/* Accidental Preference + Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400">快捷测试指型：</span>
            {QUICK_PIN_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setCustomPins(preset.pins)}
                className="px-2 py-1 rounded-md text-[11px] font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-700/60 transition cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50 text-xs">
            <button
              type="button"
              onClick={() => setAccidentalPref('sharp')}
              className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                accidentalPref === 'sharp' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
              }`}
            >
              ♯ 升号优先
            </button>
            <button
              type="button"
              onClick={() => setAccidentalPref('flat')}
              className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                accidentalPref === 'flat' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
              }`}
            >
              ♭ 降号优先
            </button>
          </div>
        </div>

        {/* Active Pinned Notes Summary */}
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">当前已点选音符 ({customPins.length} / 6 弦)</span>
            {lastInspectedNode && (
              <span className="font-mono text-sky-300">
                最近点击：{formatUnicodeAccidental(lastInspectedNode.note.spelling.display)}
                {lastInspectedNode.note.octave} · {lastInspectedNode.note.frequencyHz} Hz
              </span>
            )}
          </div>
          {customPins.length === 0 ? (
            <p className="text-xs text-slate-500">尚未标注任何音符，请点击上方指板或选用左侧快捷指型。</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {customPins.map((pin) => {
                const midi = tuning.openStringMidi[pin.stringIndex] + pin.fret;
                const note = createNote(midi, undefined, accidentalPref);
                return (
                  <span
                    key={`${pin.stringIndex}-${pin.fret}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#131A26] border border-slate-700/60 text-xs"
                  >
                    <span className="text-slate-400">{6 - pin.stringIndex}弦{pin.fret}品</span>
                    <span className="font-bold text-slate-100">
                      {formatUnicodeAccidental(note.spelling.display)}
                      {note.octave}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {note.frequencyHz}Hz
                    </span>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right 6 cols: Real-time Chord Finder Results */}
      <div className="lg:col-span-6 rounded-xl border border-slate-700/40 bg-[#131A26] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-bold text-slate-100">
              实时和弦反查 · Chord Finder
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">支持原位、省略五音与斜杠转位识别</span>
        </div>

        {customPins.length < 2 ? (
          <div className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-4 text-xs text-slate-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
            <span>请在指板上至少点选 2 个不同音高的音符，系统将自动按置信度排序识别和弦。</span>
          </div>
        ) : chordMatches.length === 0 ? (
          <div className="rounded-lg bg-[#0B0F17] border border-slate-700/50 p-4 text-xs text-slate-400">
            当前组合暂未匹配到标准三/七/延伸和弦（可能是集群音程或自定义色彩声部），可尝试增减一个音符。
          </div>
        ) : (
          <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
            {chordMatches.slice(0, 6).map((m, idx) => (
              <div
                key={`${m.symbol}-${m.qualityId}`}
                className={`rounded-lg px-3 py-2.5 border flex items-center justify-between gap-3 ${
                  idx === 0
                    ? 'bg-emerald-500/10 border-emerald-400/45'
                    : 'bg-[#0B0F17] border-slate-700/50'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-extrabold text-slate-50 font-mono">
                      {formatUnicodeAccidental(m.symbol)}
                    </span>
                    <span className="text-xs font-medium text-slate-300">{m.qualityNameZh}</span>
                    {m.isInversion && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/30">
                        斜杠转位
                      </span>
                    )}
                    {m.omittedIntervals.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                        省 {m.omittedIntervals.join('/')} 音
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {m.qualityNameEn} · 匹配置信度 {m.confidence}%
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onInspectMatchInChords(normalizePitchClass(m.root.pitchClass), m.qualityId)
                  }
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C2536] hover:bg-sky-500/25 text-sky-200 border border-slate-700/60 hover:border-sky-400/45 transition cursor-pointer"
                >
                  展开指型
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
