import React from 'react';
import { ArrowRight, Compass, Repeat, Volume2 } from 'lucide-react';
import { guitarSynth } from '../../audio';
import {
  CIRCLE_OF_FIFTHS,
  deriveDiatonicChords,
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getCircleRelationships,
  type PitchClass,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeRingWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

export const CircleOfFifthsPanel: React.FC = () => {
  const tuning = useAppStore((s) => s.tuning);
  const root = useAppStore((s) => s.root);
  const setRoot = useAppStore((s) => s.setRoot);
  const setKeyMode = useAppStore((s) => s.setKeyMode);
  const setScaleId = useAppStore((s) => s.setScaleId);
  const setChordQualityId = useAppStore((s) => s.setChordQualityId);
  const setWorkbenchSubView = useAppStore((s) => s.setWorkbenchSubView);
  const loadProgressionTemplate = useAppStore((s) => s.loadProgressionTemplate);

  const rel = getCircleRelationships(root);
  const diatonic = deriveDiatonicChords(rel.center.majorRoot, 'major');

  const auditionChord = (chordRoot: PitchClass, qualityId: string) => {
    const q = getChordQualityById(qualityId);
    const v = generateChordVoicings(tuning, chordRoot, q, { limit: 1 })[0];
    if (!v) return;
    const notes = v.frets
      .map((f, s) => (f === null ? null : { midi: tuning.openStringMidi[s] + f, stringIndex: s, fret: f }))
      .filter((x): x is NonNullable<typeof x> => x !== null);
    void guitarSynth.strumNotes(notes, 'down');
  };

  const cx = 230;
  const cy = 230;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 6 cols: Interactive SVG Circle of Fifths */}
      <div className="lg:col-span-6 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-sky-400" />
            <span className="text-sm font-bold text-slate-100">
              交互式五度圈 · Interactive Circle of Fifths
            </span>
          </div>
          <span className="text-[11px] text-slate-400">外圈大调 · 内圈关系小调 · 点击切调</span>
        </div>

        <svg
          viewBox="0 0 460 460"
          className="w-full max-w-[430px] h-auto select-none"
          role="img"
          aria-label="交互式五度圈"
        >
          {/* Outer subtle ring glow */}
          <circle cx={cx} cy={cy} r={212} fill="#0B0F17" stroke="rgba(148,163,184,0.2)" strokeWidth={1.5} />

          {CIRCLE_OF_FIFTHS.map((entry) => {
            const startDeg = entry.index * 30 - 15;
            const endDeg = entry.index * 30 + 15;
            const midDeg = entry.index * 30;

            const isCenter = entry.index === rel.center.index;
            const isSub = entry.index === rel.subdominant.index;
            const isDom = entry.index === rel.dominant.index;

            const outerFill = isCenter
              ? '#F43F5E'
              : isSub
                ? 'rgba(245, 158, 11, 0.32)'
                : isDom
                  ? 'rgba(56, 189, 248, 0.32)'
                  : '#161F2E';

            const innerFill = isCenter
              ? 'rgba(168, 85, 247, 0.55)'
              : isSub || isDom
                ? 'rgba(16, 185, 129, 0.25)'
                : '#101724';

            const majorPos = polarToCartesian(cx, cy, 174, midDeg);
            const sigPos = polarToCartesian(cx, cy, 146, midDeg);
            const minorPos = polarToCartesian(cx, cy, 108, midDeg);

            return (
              <g key={entry.index}>
                {/* Outer Major Wedge */}
                <path
                  d={describeRingWedge(cx, cy, 132, 206, startDeg, endDeg)}
                  fill={outerFill}
                  stroke="#0B0F17"
                  strokeWidth={2.2}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                  onClick={() => {
                    setRoot(entry.majorRoot);
                    setKeyMode('major');
                    setScaleId('ionian');
                    auditionChord(entry.majorRoot, 'major');
                  }}
                />
                <text
                  x={majorPos.x}
                  y={majorPos.y + 4}
                  textAnchor="middle"
                  fill={isCenter ? '#FFFFFF' : '#F8FAFC'}
                  fontSize={entry.majorLabel.length > 2 ? 12 : 15}
                  fontWeight={800}
                  pointerEvents="none"
                >
                  {formatUnicodeAccidental(entry.majorLabel)}
                </text>
                <text
                  x={sigPos.x}
                  y={sigPos.y + 3}
                  textAnchor="middle"
                  fill={isCenter ? '#FFE4E6' : '#94A3B8'}
                  fontSize={9.5}
                  fontWeight={600}
                  pointerEvents="none"
                >
                  {entry.accidentalsCount === 0 ? '0' : entry.accidentalDisplay}
                </text>

                {/* Inner Relative Minor Wedge */}
                <path
                  d={describeRingWedge(cx, cy, 80, 130, startDeg, endDeg)}
                  fill={innerFill}
                  stroke="#0B0F17"
                  strokeWidth={2}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                  onClick={() => {
                    setRoot(entry.relativeMinorRoot);
                    setKeyMode('natural-minor');
                    setScaleId('aeolian');
                    auditionChord(entry.relativeMinorRoot, 'minor');
                  }}
                />
                <text
                  x={minorPos.x}
                  y={minorPos.y + 4}
                  textAnchor="middle"
                  fill={isCenter ? '#FFFFFF' : '#CBD5E1'}
                  fontSize={entry.relativeMinorLabel.length > 4 ? 9 : 11.5}
                  fontWeight={700}
                  pointerEvents="none"
                >
                  {formatUnicodeAccidental(entry.relativeMinorLabel)}
                </text>
              </g>
            );
          })}

          {/* Center Hub Display */}
          <circle cx={cx} cy={cy} r={76} fill="#0B0F17" stroke="rgba(56,189,248,0.45)" strokeWidth={2} />
          <text x={cx} y={cy - 18} textAnchor="middle" fill="#94A3B8" fontSize={10} fontWeight={600}>
            当前主调 KEY
          </text>
          <text x={cx} y={cy + 8} textAnchor="middle" fill="#F8FAFC" fontSize={22} fontWeight={800}>
            {formatUnicodeAccidental(rel.center.majorLabel)} 大调
          </text>
          <text x={cx} y={cy + 28} textAnchor="middle" fill="#38BDF8" fontSize={11.5} fontWeight={700}>
            关系小调 {formatUnicodeAccidental(rel.center.relativeMinorLabel)}
          </text>
          <text x={cx} y={cy + 46} textAnchor="middle" fill="#F59E0B" fontSize={10.5} fontWeight={600}>
            {rel.center.accidentalDisplay}
          </text>
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400 mt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> I 主调 ({formatUnicodeAccidental(rel.center.majorLabel)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> IV 下属调 ({formatUnicodeAccidental(rel.subdominant.majorLabel)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> V 属调 ({formatUnicodeAccidental(rel.dominant.majorLabel)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> vi 关系小调 ({formatUnicodeAccidental(rel.center.relativeMinorLabel)})
          </span>
        </div>
      </div>

      {/* Right 6 cols: Key Signature, Closely-Related Modulations & Diatonic Chords */}
      <div className="lg:col-span-6 min-w-0 rounded-xl border border-slate-700/45 bg-[#131A26] p-4 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {formatUnicodeAccidental(rel.center.majorLabel)} 大调 /{' '}
                {formatUnicodeAccidental(rel.center.relativeMinorLabel)} 关系小调
              </h2>
              <p className="text-xs text-slate-400">
                调号：{rel.center.accidentalDisplay}
                {rel.center.signatureNotes.length > 0
                  ? `（${rel.center.signatureNotes.map(formatUnicodeAccidental).join('、')}）`
                  : '（全部自然白键音）'}
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0B0F17] text-sky-300 border border-slate-700/60 font-semibold">
              相邻三扇区 = 顺阶核心群
            </span>
          </div>

          {/* Closely-related modulation cards */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setRoot(rel.subdominant.majorRoot);
                auditionChord(rel.subdominant.majorRoot, 'major');
              }}
              className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5 text-left hover:bg-amber-500/20 transition cursor-pointer"
            >
              <div className="text-[10px] text-amber-300 font-semibold">逆时针 · 下属调 IV</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatUnicodeAccidental(rel.subdominant.majorLabel)} /{' '}
                {formatUnicodeAccidental(rel.subdominant.relativeMinorLabel)}
              </div>
              <div className="text-[10px] text-slate-400">{rel.subdominant.accidentalDisplay}</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setRoot(rel.center.relativeMinorRoot);
                setKeyMode('natural-minor');
                auditionChord(rel.center.relativeMinorRoot, 'minor');
              }}
              className="rounded-lg bg-purple-500/12 border border-purple-400/35 p-2.5 text-left hover:bg-purple-500/22 transition cursor-pointer"
            >
              <div className="text-[10px] text-purple-300 font-semibold">同调号 · 关系小调 vi</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatUnicodeAccidental(rel.center.relativeMinorLabel)}
              </div>
              <div className="text-[10px] text-slate-400">共享全部 7 个音阶音</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setRoot(rel.dominant.majorRoot);
                auditionChord(rel.dominant.majorRoot, 'major');
              }}
              className="rounded-lg bg-sky-500/10 border border-sky-400/30 p-2.5 text-left hover:bg-sky-500/20 transition cursor-pointer"
            >
              <div className="text-[10px] text-sky-300 font-semibold">顺时针 · 属调 V</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatUnicodeAccidental(rel.dominant.majorLabel)} /{' '}
                {formatUnicodeAccidental(rel.dominant.relativeMinorLabel)}
              </div>
              <div className="text-[10px] text-slate-400">{rel.dominant.accidentalDisplay}</div>
            </button>
          </div>

          {/* 7 Diatonic Chords of this key */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-300 block">
              本调顺阶三和弦与七和弦（点击即刻试听）：
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {diatonic.map((d) => (
                <button
                  key={d.degree}
                  type="button"
                  onClick={() => auditionChord(d.root, d.seventhQualityId)}
                  className="rounded-lg bg-[#0B0F17] hover:bg-slate-800 border border-slate-700/60 hover:border-sky-400/50 p-2 text-center transition cursor-pointer group"
                >
                  <div className="text-[10px] font-mono text-slate-400">{d.romanTriad}</div>
                  <div className="text-xs font-extrabold font-mono text-slate-100 group-hover:text-sky-300 mt-0.5">
                    {formatUnicodeAccidental(d.triadSymbol)}
                  </div>
                  <div className="text-[10px] font-mono text-purple-300 mt-0.5 truncate">
                    {formatUnicodeAccidental(d.seventhSymbol)}
                  </div>
                  <Volume2 className="w-3 h-3 mx-auto mt-1 text-slate-600 group-hover:text-emerald-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* One-Click Jump Actions */}
        <div className="pt-3 border-t border-slate-700/40 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setScaleId('ionian');
              setWorkbenchSubView('scales');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 transition cursor-pointer"
          >
            在音阶视图展开 {formatUnicodeAccidental(rel.center.majorLabel)} 大调
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setChordQualityId('maj7');
              setWorkbenchSubView('chords');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/40 transition cursor-pointer"
          >
            查看 {formatUnicodeAccidental(rel.center.majorLabel)}maj7 指型
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              loadProgressionTemplate('jazz-2516', rel.center.majorRoot);
              setWorkbenchSubView('progression');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" /> 用此调启动 ii-V-I 伴奏
          </button>
        </div>
      </div>
    </div>
  );
};
