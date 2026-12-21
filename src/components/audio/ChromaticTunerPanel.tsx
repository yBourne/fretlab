import React, { useEffect, useState } from 'react';
import { Activity, AlertCircle, Cpu, Mic, MicOff, Volume2, X } from 'lucide-react';
import { guitarSynth } from '../../audio';
import { tunerService, type TunerSnapshot } from '../../core/pitch/tunerService';
import {
  formatUnicodeAccidental,
  midiToFrequency,
  midiToOctave,
  normalizePitchClass,
  spellPitchClass,
  type TuningConfig,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

export interface ChromaticTunerPanelProps {
  tuning: TuningConfig;
  compact?: boolean;
  onPitchDetected?: (snap: TunerSnapshot) => void;
}

export const ChromaticTunerPanel: React.FC<ChromaticTunerPanelProps> = ({
  tuning,
  compact = false,
  onPitchDetected,
}) => {
  const [snap, setSnap] = useState<TunerSnapshot>(() => tunerService.getSnapshot());

  useEffect(() => {
    return tunerService.subscribe((next) => {
      setSnap(next);
      onPitchDetected?.(next);
    });
  }, [onPitchDetected]);

  const isRunning = snap.status === 'listening' || snap.status === 'simulated';
  const pitch = snap.pitch;
  const cents = pitch ? Math.max(-50, Math.min(50, pitch.cents)) : 0;
  const isInTune = Boolean(pitch && Math.abs(pitch.cents) <= 5);

  // Needle angle: -50 cents -> -58deg, 0 cents -> 0deg, +50 cents -> +58deg
  const needleAngle = (cents / 50) * 58;
  const levelPct = Math.min(100, Math.round(snap.rms * 320));

  return (
    <div className="rounded-2xl border border-slate-700/50 bg-[#131A26] p-4 space-y-3.5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-extrabold text-white">
            Studio 半音调音器 & YIN 实时收音引擎
          </h3>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              snap.status === 'listening'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : snap.status === 'simulated'
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {snap.status === 'listening'
              ? snap.usingWorklet
                ? 'AudioWorklet + YIN 实时收音'
                : 'Analyser + YIN 实时收音'
              : snap.status === 'simulated'
                ? '模拟电吉他输入 → YIN 管道'
                : '待机 · 零录音外传'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {snap.status !== 'listening' ? (
            <button
              type="button"
              onClick={() => void tunerService.startMicrophone()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/45 transition cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" /> 开启麦克风/声卡
            </button>
          ) : (
            <button
              type="button"
              onClick={() => tunerService.stop()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/45 transition cursor-pointer"
            >
              <MicOff className="w-3.5 h-3.5" /> 停止收音
            </button>
          )}

          {snap.status !== 'simulated' ? (
            <button
              type="button"
              onClick={() => tunerService.startSimulatedInput(tuning.openStringMidi[1] ?? 45, 0)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/45 transition cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5" /> 模拟电吉他输入
            </button>
          ) : (
            <button
              type="button"
              onClick={() => tunerService.stop()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition cursor-pointer"
            >
              停止模拟
            </button>
          )}
        </div>
      </div>

      {/* Graceful Permission Denied / No Device Banner */}
      {snap.errorMessageZh && (
        <div className="rounded-xl bg-amber-500/12 border border-amber-400/35 px-3 py-2 flex items-start gap-2 text-xs text-amber-100">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{snap.errorMessageZh}</span>
        </div>
      )}

      {/* Gauge + Live Readout + Input Meter */}
      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-12' : 'sm:grid-cols-12'} gap-3 items-center`}>
        {/* Left: SVG Cents Needle Meter */}
        <div className="sm:col-span-5 rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3 flex flex-col items-center">
          <svg viewBox="0 0 240 124" className="w-full max-w-[230px] h-auto" role="img" aria-label="音分指针表">
            {/* Background Arc */}
            <path
              d="M 28 106 A 92 92 0 0 1 212 106"
              fill="none"
              stroke="rgba(148,163,184,0.2)"
              strokeWidth={10}
              strokeLinecap="round"
            />
            {/* Center In-Tune Green Zone (-5..+5 cents) */}
            <path
              d="M 109 15 A 92 92 0 0 1 131 15"
              fill="none"
              stroke="#10B981"
              strokeWidth={10}
              strokeLinecap="round"
            />
            {/* Tick Marks */}
            {[-50, -25, 0, 25, 50].map((val) => {
              const deg = (val / 50) * 58 - 90;
              const rad = (deg * Math.PI) / 180;
              const x1 = 120 + 78 * Math.cos(rad);
              const y1 = 106 + 78 * Math.sin(rad);
              const x2 = 120 + 92 * Math.cos(rad);
              const y2 = 106 + 92 * Math.sin(rad);
              const tx = 120 + 66 * Math.cos(rad);
              const ty = 106 + 66 * Math.sin(rad);
              return (
                <g key={val}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={val === 0 ? '#34D399' : '#64748B'}
                    strokeWidth={val === 0 ? 2.4 : 1.4}
                  />
                  <text
                    x={tx}
                    y={ty + 3}
                    textAnchor="middle"
                    fill={val === 0 ? '#34D399' : '#64748B'}
                    fontSize={8.5}
                    fontFamily="ui-monospace, monospace"
                  >
                    {val > 0 ? `+${val}` : val}
                  </text>
                </g>
              );
            })}

            {/* Live Needle */}
            <g
              transform={`rotate(${needleAngle} 120 106)`}
              style={{ transition: 'transform 70ms ease-out' }}
            >
              <line
                x1={120}
                y1={106}
                x2={120}
                y2={22}
                stroke={pitch ? (isInTune ? '#34D399' : '#F59E0B') : '#475569'}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
            <circle cx={120} cy={106} r={6} fill={isInTune ? '#34D399' : '#38BDF8'} />
          </svg>

          <div className="w-full flex items-center justify-between text-[11px] px-1 -mt-1">
            <span className="text-slate-400">♭ 偏低</span>
            <span
              className={`font-mono font-bold ${
                !pitch ? 'text-slate-500' : isInTune ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {pitch ? `${pitch.cents > 0 ? '+' : ''}${pitch.cents.toFixed(1)} cents` : '等待信号…'}
            </span>
            <span className="text-slate-400">偏高 ♯</span>
          </div>
        </div>

        {/* Right: Digital Note Readout + Input Level + 6-String Reference Guide */}
        <div className="sm:col-span-7 space-y-2.5">
          <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                实时检测音高 DETECTED PITCH
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  className={`text-3xl font-extrabold font-mono ${
                    !pitch ? 'text-slate-600' : isInTune ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {pitch ? `${formatUnicodeAccidental(pitch.noteName)}${pitch.octave}` : '—'}
                </span>
                <span className="text-sm font-mono text-sky-300">
                  {pitch ? `${pitch.frequencyHz.toFixed(1)} Hz` : '0.0 Hz'}
                </span>
                {isInTune && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                    准音 IN TUNE
                  </span>
                )}
              </div>
            </div>

            {/* RMS Level Meter */}
            <div className="w-28 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>输入电平</span>
                <span className="font-mono">{isRunning ? `${levelPct}%` : 'OFF'}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-75 ${
                    levelPct > 75 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${isRunning ? levelPct : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Current Tuning 6-String Reference Guide */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
              <span>当前调弦参考（{tuning.name}）— 点击发声，模拟模式下同步送入 YIN 检测：</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {tuning.openStringMidi.map((midi, idx) => {
                const strNum = 6 - idx;
                const pc = normalizePitchClass(midi);
                const label = `${formatUnicodeAccidental(spellPitchClass(pc, 'sharp').display)}${midiToOctave(midi)}`;
                const matched = pitch?.nearestMidi === midi;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      void guitarSynth.playNote(midi, 0.78, 1.5);
                      if (snap.status === 'simulated') {
                        tunerService.setSimulatedMidi(midi, 0);
                      }
                    }}
                    className={`rounded-lg py-1.5 px-1 text-center border transition cursor-pointer ${
                      matched
                        ? 'bg-emerald-500/20 border-emerald-400/65 text-emerald-100 shadow-sm'
                        : 'bg-[#0B0F17] border-slate-700/60 text-slate-300 hover:border-sky-400/50'
                    }`}
                  >
                    <div className="text-[9px] text-slate-400">{strNum}弦</div>
                    <div className="text-xs font-extrabold font-mono">{label}</div>
                    <div className="text-[9px] font-mono text-slate-500">
                      {Math.round(midiToFrequency(midi))}Hz
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const GlobalTunerModal: React.FC = () => {
  const tunerModalOpen = useAppStore((s) => s.tunerModalOpen);
  const setTunerModalOpen = useAppStore((s) => s.setTunerModalOpen);
  const tuning = useAppStore((s) => s.tuning);

  if (!tunerModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setTunerModalOpen(false)}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-700/60 bg-[#0F1520] p-4 shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>全局电吉他半音调音器</span>
          </div>
          <button
            type="button"
            onClick={() => {
              tunerService.stop();
              setTunerModalOpen(false);
            }}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ChromaticTunerPanel tuning={tuning} />
      </div>
    </div>
  );
};
