import React, { useEffect } from 'react';
import { Cpu, Flame, Play, Sparkles, Square, Volume2, Waves } from 'lucide-react';
import { guitarSynth } from '../../audio';
import { useAppStore } from '../../store/useAppStore';

export interface AudioControlBarProps {
  playLabel: string;
  onPrimaryPlay: () => void;
  onStrumDown?: () => void;
  onStrumUp?: () => void;
  onArpeggioPlay?: () => void;
  showChordActions?: boolean;
}

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  playLabel,
  onPrimaryPlay,
  onStrumDown,
  onStrumUp,
  onArpeggioPlay,
  showChordActions = false,
}) => {
  const toneSettings = useAppStore((s) => s.toneSettings);
  const updateToneSettings = useAppStore((s) => s.updateToneSettings);
  const bpm = useAppStore((s) => s.bpm);
  const setBpm = useAppStore((s) => s.setBpm);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const stopPlayback = useAppStore((s) => s.stopPlayback);
  const sampleStatus = useAppStore((s) => s.sampleStatus);
  const setSampleStatus = useAppStore((s) => s.setSampleStatus);
  const forcePhysicalFallback = useAppStore((s) => s.forcePhysicalFallback);
  const setForcePhysicalFallback = useAppStore((s) => s.setForcePhysicalFallback);

  useEffect(() => {
    return guitarSynth.subscribeSampleStatus(setSampleStatus);
  }, [setSampleStatus]);

  const knobs: Array<{
    key: 'gain' | 'tone' | 'reverb' | 'delay' | 'master';
    label: string;
    value: number;
  }> = [
    { key: 'gain', label: 'Gain 增益', value: toneSettings.gain },
    { key: 'tone', label: 'Tone 音色', value: toneSettings.tone },
    { key: 'reverb', label: 'Reverb 混响', value: toneSettings.reverb },
    { key: 'delay', label: 'Delay 延迟', value: toneSettings.delay },
    { key: 'master', label: 'Master 音量', value: toneSettings.master },
  ];

  return (
    <div className="rounded-xl border border-slate-700/40 bg-[#131A26] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Transport + Amp Channel */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={isPlaying ? stopPlayback : onPrimaryPlay}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            isPlaying
              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/45 hover:bg-rose-500/30'
              : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 hover:bg-emerald-500/30'
          }`}
        >
          {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isPlaying ? '停止播放' : playLabel}</span>
        </button>

        {showChordActions && (
          <div className="flex items-center gap-1">
            {onStrumDown && (
              <button
                type="button"
                onClick={onStrumDown}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1C2536] hover:bg-slate-700/80 text-slate-200 border border-slate-700/50 transition cursor-pointer"
              >
                下扫 ↓
              </button>
            )}
            {onStrumUp && (
              <button
                type="button"
                onClick={onStrumUp}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1C2536] hover:bg-slate-700/80 text-slate-200 border border-slate-700/50 transition cursor-pointer"
              >
                上扫 ↑
              </button>
            )}
            {onArpeggioPlay && (
              <button
                type="button"
                onClick={onArpeggioPlay}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1C2536] hover:bg-slate-700/80 text-slate-200 border border-slate-700/50 transition cursor-pointer"
              >
                分解琶音
              </button>
            )}
          </div>
        )}

        {/* Clean / Overdrive Channel Switch */}
        <div className="flex items-center rounded-lg bg-[#0B0F17] p-0.5 border border-slate-700/50">
          <button
            type="button"
            onClick={() => updateToneSettings({ mode: 'clean' })}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
              toneSettings.mode === 'clean'
                ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Clean 清音
          </button>
          <button
            type="button"
            onClick={() => updateToneSettings({ mode: 'overdrive' })}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
              toneSettings.mode === 'overdrive'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Overdrive 过载
          </button>
        </div>
      </div>

      {/* Middle: Amp & Effects Knobs */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {knobs.map((k) => (
          <label key={k.key} className="flex items-center gap-1.5 text-xs text-slate-300">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">{k.label}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(k.value * 100)}
              onChange={(e) =>
                updateToneSettings({ [k.key]: Number(e.target.value) / 100 })
              }
              className="fl-slider w-14 xl:w-16"
            />
          </label>
        ))}

        {/* Tempo BPM */}
        <label className="flex items-center gap-1.5 text-xs text-slate-300">
          <Volume2 className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
          <span className="text-[11px] text-slate-400">BPM</span>
          <input
            type="number"
            min={40}
            max={240}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value) || 100)}
            className="w-14 px-1.5 py-0.5 rounded bg-[#0B0F17] border border-slate-700/60 text-xs text-slate-100 font-mono text-center"
          />
        </label>
      </div>

      {/* Right: Engine Mode Badge (Sample vs Physical Synth Fallback) */}
      <button
        type="button"
        onClick={() => setForcePhysicalFallback(!forcePhysicalFallback)}
        title="点击可手动切换采样引擎 / Karplus-Strong 物理拨弦兜底引擎"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
          forcePhysicalFallback || sampleStatus === 'fallback'
            ? 'bg-amber-500/15 text-amber-200 border-amber-400/35'
            : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:border-sky-400/40'
        }`}
      >
        {forcePhysicalFallback || sampleStatus === 'fallback' ? (
          <>
            <Cpu className="w-3.5 h-3.5 text-amber-300" />
            <span>物理合成兜底</span>
          </>
        ) : (
          <>
            <Waves className="w-3.5 h-3.5 text-sky-400" />
            <span>{sampleStatus === 'ready' ? '采样 + 箱模 DSP' : '混合电吉他引擎'}</span>
          </>
        )}
      </button>
    </div>
  );
};
