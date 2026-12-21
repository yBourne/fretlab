import React, { useMemo, useRef } from 'react';
import {
  createNote,
  formatUnicodeAccidental,
  normalizePitchClass,
  type AccidentalPreference,
  type ChordVoicing,
  type FretCoordinate,
  type FretNode,
  type LabelMode,
  type NoteSpelling,
  type PitchClass,
  type TuningConfig,
} from '../../theory';
import { ROLE_STYLES } from './roleColors';

export interface FretboardSVGProps {
  tuning: TuningConfig;
  fretCount: 22 | 24;
  leftHanded?: boolean;
  labelMode: LabelMode;
  accidentalPref?: AccidentalPreference;
  nodes: readonly FretNode[];
  spellingMap?: ReadonlyMap<PitchClass, NoteSpelling>;
  focusRange?: [number, number];
  activeVoicing?: ChordVoicing | null;
  dualLayerMode?: boolean;
  activePlayingNote?: { stringIndex: number; fret: number } | null;
  spotlightPins?: readonly FretCoordinate[];
  octaveHighlightPc?: PitchClass | null;
  compact?: boolean;
  enlarged?: boolean;
  interactive?: boolean;
  onNoteClick?: (node: FretNode, event: React.MouseEvent | React.PointerEvent) => void;
  onNoteHover?: (node: FretNode | null) => void;
}

const SINGLE_INLAYS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
const DOUBLE_INLAYS = new Set([12, 24]);

/**
 * Compute gentle realistic proportional fret X boundaries (wider lower frets, crisp upper frets).
 */
function buildFretPositions(
  fretCount: number,
  nutX: number,
  neckWidth: number,
  leftHanded: boolean,
): { fretLineX: number[]; fretCenterX: number[]; openX: number } {
  // Mild logarithmic curve (ratio 0.968 per fret) keeps 22-24 frets spacious & clickable
  const weights: number[] = [];
  let total = 0;
  for (let f = 1; f <= fretCount; f++) {
    const w = Math.pow(0.968, f - 1);
    weights.push(w);
    total += w;
  }

  const rawLineX: number[] = [nutX];
  let acc = nutX;
  for (let f = 1; f <= fretCount; f++) {
    acc += (weights[f - 1] / total) * neckWidth;
    rawLineX.push(acc);
  }

  const openOffset = 34;

  if (!leftHanded) {
    const fretCenterX: number[] = [nutX - openOffset];
    for (let f = 1; f <= fretCount; f++) {
      fretCenterX.push((rawLineX[f - 1] + rawLineX[f]) / 2);
    }
    return { fretLineX: rawLineX, fretCenterX, openX: nutX - openOffset };
  }

  // Left-handed mirror around center of full neck span
  const mirrorEnd = nutX + neckWidth;
  const mirroredLines = rawLineX.map((x) => nutX + (mirrorEnd - x));
  const mirroredOpenX = mirrorEnd + openOffset;
  const fretCenterX: number[] = [mirroredOpenX];
  for (let f = 1; f <= fretCount; f++) {
    fretCenterX.push((mirroredLines[f - 1] + mirroredLines[f]) / 2);
  }
  return { fretLineX: mirroredLines, fretCenterX, openX: mirroredOpenX };
}

export const FretboardSVG: React.FC<FretboardSVGProps> = ({
  tuning,
  fretCount,
  leftHanded = false,
  labelMode,
  accidentalPref = 'sharp',
  nodes,
  spellingMap,
  focusRange,
  activeVoicing = null,
  dualLayerMode = false,
  activePlayingNote = null,
  spotlightPins = [],
  octaveHighlightPc = null,
  compact = false,
  enlarged = false,
  interactive = true,
  onNoteClick,
  onNoteHover,
}) => {
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const displayFretCount = compact ? Math.min(12, fretCount) : fretCount;
  const width = compact ? 680 : 1380;
  const height = compact ? 175 : enlarged ? 320 : 264;

  const padTop = compact ? 24 : 34;
  const padBottom = compact ? 28 : 42;
  const neckHeight = height - padTop - padBottom;
  const stringSpacing = neckHeight / 5;

  const sideMargin = compact ? 52 : 76;
  const nutX = sideMargin;
  const neckWidth = width - sideMargin * 2;

  const { fretLineX, fretCenterX } = useMemo(
    () => buildFretPositions(displayFretCount, nutX, neckWidth, leftHanded),
    [displayFretCount, nutX, neckWidth, leftHanded],
  );

  // String Y coordinates: stringIndex 5 (1st high E) at top, stringIndex 0 (6th low E) at bottom
  const stringY = (stringIndex: number) => padTop + (5 - stringIndex) * stringSpacing;

  const nodeMap = useMemo(() => {
    const map = new Map<string, FretNode>();
    for (const n of nodes) {
      if (n.fret <= displayFretCount) {
        map.set(`${n.stringIndex}-${n.fret}`, n);
      }
    }
    return map;
  }, [nodes, displayFretCount]);

  const spotlightSet = useMemo(() => {
    const s = new Set<string>();
    for (const p of spotlightPins) s.add(`${p.stringIndex}-${p.fret}`);
    return s;
  }, [spotlightPins]);

  const effectiveRange: [number, number] = focusRange ?? [0, displayFretCount];

  const getNodeLabel = (node: FretNode): string => {
    if (labelMode === 'interval' && node.intervalLabel) return node.intervalLabel;
    if (labelMode === 'degree' && node.degreeLabel) return node.degreeLabel;
    return formatUnicodeAccidental(node.note.spelling.display);
  };

  const handleCellPointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleCellClick = (
    stringIndex: number,
    fret: number,
    e: React.MouseEvent,
  ) => {
    if (!interactive || !onNoteClick) return;
    if (pointerDownPos.current) {
      const dx = Math.abs(e.clientX - pointerDownPos.current.x);
      const dy = Math.abs(e.clientY - pointerDownPos.current.y);
      if (dx > 8 || dy > 8) return; // Ignore touch horizontal scroll
    }
    const existing = nodeMap.get(`${stringIndex}-${fret}`);
    if (existing) {
      onNoteClick(existing, e);
      return;
    }
    const midi = tuning.openStringMidi[stringIndex] + fret;
    const pc = normalizePitchClass(midi);
    const fallbackNode: FretNode = {
      stringIndex,
      fret,
      note: createNote(midi, spellingMap?.get(pc), accidentalPref),
    };
    onNoteClick(fallbackNode, e);
  };

  const handleCellHover = (stringIndex: number, fret: number | null) => {
    if (!interactive || !onNoteHover) return;
    if (fret === null) {
      onNoteHover(null);
      return;
    }
    const existing = nodeMap.get(`${stringIndex}-${fret}`);
    if (existing) {
      onNoteHover(existing);
      return;
    }
    const midi = tuning.openStringMidi[stringIndex] + fret;
    const pc = normalizePitchClass(midi);
    onNoteHover({
      stringIndex,
      fret,
      note: createNote(midi, spellingMap?.get(pc), accidentalPref),
    });
  };

  const neckLeftX = Math.min(fretLineX[0], fretLineX[displayFretCount]);
  const neckRightX = Math.max(fretLineX[0], fretLineX[displayFretCount]);
  const nutLineX = fretLineX[0];
  const nodeRadius = compact ? 10 : enlarged ? 15.5 : 13.5;

  // Dimming overlay ranges outside focusRange
  const leftMaskRange = useMemo(() => {
    const [start, end] = effectiveRange;
    const rects: Array<{ x: number; w: number }> = [];
    if (start > 1) {
      const xA = fretLineX[0];
      const xB = fretLineX[Math.min(displayFretCount, start - 1)];
      rects.push({ x: Math.min(xA, xB), w: Math.abs(xB - xA) });
    }
    if (end < displayFretCount) {
      const xA = fretLineX[Math.max(0, end)];
      const xB = fretLineX[displayFretCount];
      rects.push({ x: Math.min(xA, xB), w: Math.abs(xB - xA) });
    }
    return rects;
  }, [effectiveRange, fretLineX, displayFretCount]);

  return (
    <div
      className={`w-full overflow-x-auto select-none ${compact ? '' : 'pb-1'}`}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`w-full h-auto block ${compact ? 'min-w-[460px]' : 'min-w-[820px]'}`}
        role="img"
        aria-label="电吉他交互式指板"
        onMouseLeave={() => onNoteHover?.(null)}
      >
        <defs>
          <linearGradient id="fl-wood-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1613" />
            <stop offset="35%" stopColor="#261F1A" />
            <stop offset="70%" stopColor="#201A16" />
            <stop offset="100%" stopColor="#15110F" />
          </linearGradient>
          <linearGradient id="fl-fret-wire" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="fl-nut-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="50%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <filter id="fl-root-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#F43F5E" floodOpacity="0.6" />
          </filter>
          <filter id="fl-active-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#34D399" floodOpacity="0.85" />
          </filter>
        </defs>

        {/* Neck wood body */}
        <rect
          x={neckLeftX}
          y={padTop - 12}
          width={neckRightX - neckLeftX}
          height={neckHeight + 24}
          rx={5}
          fill="url(#fl-wood-grad)"
          stroke="rgba(203, 213, 225, 0.22)"
          strokeWidth={1.2}
        />

        {/* Subtle wood grain texture lines */}
        {!compact &&
          [0.18, 0.42, 0.68, 0.86].map((ratio, idx) => (
            <line
              key={idx}
              x1={neckLeftX + 2}
              y1={padTop - 8 + ratio * (neckHeight + 16)}
              x2={neckRightX - 2}
              y2={padTop - 8 + ratio * (neckHeight + 16)}
              stroke="rgba(255, 255, 255, 0.025)"
              strokeWidth={1.5}
            />
          ))}

        {/* Fret position inlays (3,5,7,9,12 double,15,17,19,21,24 double) */}
        {Array.from({ length: displayFretCount }, (_, i) => i + 1).map((fret) => {
          const cx = fretCenterX[fret];
          const midY = padTop + neckHeight / 2;
          if (SINGLE_INLAYS.has(fret)) {
            return (
              <circle
                key={`inlay-${fret}`}
                cx={cx}
                cy={midY}
                r={compact ? 4 : 6.2}
                fill="#CBD5E1"
                opacity={0.22}
              />
            );
          }
          if (DOUBLE_INLAYS.has(fret)) {
            return (
              <g key={`inlay-${fret}`} opacity={0.28}>
                <circle
                  cx={cx}
                  cy={padTop + stringSpacing * 1.5}
                  r={compact ? 4 : 6.2}
                  fill="#E2E8F0"
                />
                <circle
                  cx={cx}
                  cy={padTop + stringSpacing * 3.5}
                  r={compact ? 4 : 6.2}
                  fill="#E2E8F0"
                />
              </g>
            );
          }
          return null;
        })}

        {/* Metallic fret wires */}
        {Array.from({ length: displayFretCount }, (_, i) => i + 1).map((fret) => (
          <rect
            key={`wire-${fret}`}
            x={fretLineX[fret] - 1.3}
            y={padTop - 12}
            width={2.6}
            height={neckHeight + 24}
            fill="url(#fl-fret-wire)"
            opacity={0.85}
          />
        ))}

        {/* Nut bar at fret 0 */}
        <rect
          x={nutLineX - 3.5}
          y={padTop - 13}
          width={7}
          height={neckHeight + 26}
          rx={1.5}
          fill="url(#fl-nut-grad)"
        />

        {/* Focus range dimming overlays */}
        {leftMaskRange.map((r, i) => (
          <rect
            key={`mask-${i}`}
            x={r.x}
            y={padTop - 12}
            width={r.w}
            height={neckHeight + 24}
            fill="#0B0F17"
            opacity={0.56}
            pointerEvents="none"
          />
        ))}

        {/* 6 Electric Guitar Strings (realistic thickness & metallic shade) */}
        {[0, 1, 2, 3, 4, 5].map((s) => {
          const y = stringY(s);
          // 0 = 6th thickest wound string (3.3px), 5 = 1st plain steel string (1.2px)
          const strokeWidth = compact ? 1 + (5 - s) * 0.32 : 1.2 + (5 - s) * 0.44;
          const isWound = s <= 2;
          return (
            <g key={`string-${s}`}>
              <line
                x1={neckLeftX}
                y1={y + 1.2}
                x2={neckRightX}
                y2={y + 1.2}
                stroke="rgba(0,0,0,0.55)"
                strokeWidth={strokeWidth}
              />
              <line
                x1={neckLeftX}
                y1={y}
                x2={neckRightX}
                y2={y}
                stroke={isWound ? '#A8B3C5' : '#D6DEE9'}
                strokeWidth={strokeWidth}
                strokeDasharray={isWound && !compact ? '2.5 0.9' : undefined}
                opacity={0.85}
              />
            </g>
          );
        })}

        {/* Open string tuning labels & Chord O/X indicators */}
        {[0, 1, 2, 3, 4, 5].map((s) => {
          const y = stringY(s);
          const openMidi = tuning.openStringMidi[s];
          const openPc = normalizePitchClass(openMidi);
          const openNote = createNote(openMidi, spellingMap?.get(openPc), accidentalPref);
          const labelX = leftHanded ? neckRightX + (compact ? 36 : 56) : neckLeftX - (compact ? 36 : 56);
          const indicatorX = fretCenterX[0];
          const voicingFret = activeVoicing ? activeVoicing.frets[s] : undefined;

          return (
            <g key={`open-meta-${s}`}>
              <text
                x={labelX}
                y={y + 4}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={compact ? 10 : 12}
                fontWeight={600}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {formatUnicodeAccidental(openNote.spelling.display)}
              </text>

              {/* Muted X or Open O indicator when a voicing is active */}
              {activeVoicing && voicingFret === null && (
                <text
                  x={indicatorX}
                  y={y + 5}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize={compact ? 11 : 14}
                  fontWeight={700}
                >
                  ×
                </text>
              )}
              {activeVoicing && voicingFret === 0 && !nodeMap.has(`${s}-0`) && (
                <circle
                  cx={indicatorX}
                  cy={y}
                  r={compact ? 5 : 7}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth={2}
                />
              )}
            </g>
          );
        })}

        {/* Barre capsule indicator for active chord voicing */}
        {activeVoicing?.barre && activeVoicing.barre.fret <= displayFretCount && (
          <rect
            x={fretCenterX[activeVoicing.barre.fret] - (nodeRadius + 2)}
            y={Math.min(
              stringY(activeVoicing.barre.fromString),
              stringY(activeVoicing.barre.toString),
            ) - (nodeRadius + 2)}
            width={(nodeRadius + 2) * 2}
            height={
              Math.abs(
                stringY(activeVoicing.barre.toString) - stringY(activeVoicing.barre.fromString),
              ) +
              (nodeRadius + 2) * 2
            }
            rx={nodeRadius + 2}
            fill="rgba(56, 189, 248, 0.14)"
            stroke="rgba(56, 189, 248, 0.55)"
            strokeWidth={1.6}
            strokeDasharray="4 2"
            pointerEvents="none"
          />
        )}

        {/* Fret numbers along bottom */}
        {Array.from({ length: displayFretCount + 1 }, (_, f) => f).map((fret) => {
          const isKeyFret = SINGLE_INLAYS.has(fret) || DOUBLE_INLAYS.has(fret) || fret === 0;
          const inFocus = fret >= effectiveRange[0] && fret <= effectiveRange[1];
          return (
            <text
              key={`fnum-${fret}`}
              x={fretCenterX[fret]}
              y={height - (compact ? 7 : 12)}
              textAnchor="middle"
              fill={isKeyFret ? '#CBD5E1' : '#64748B'}
              opacity={inFocus ? 1 : 0.45}
              fontSize={compact ? 9.5 : 11.5}
              fontWeight={isKeyFret ? 700 : 500}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              {fret}
            </text>
          );
        })}

        {/* Interactive invisible hit targets for every (string, fret) cell */}
        {interactive &&
          [0, 1, 2, 3, 4, 5].map((s) =>
            Array.from({ length: displayFretCount + 1 }, (_, f) => f).map((f) => {
              const cx = fretCenterX[f];
              const cy = stringY(s);
              const cellW =
                f === 0
                  ? 32
                  : Math.max(22, Math.abs(fretLineX[f] - fretLineX[f - 1]));
              return (
                <rect
                  key={`hit-${s}-${f}`}
                  x={cx - cellW / 2}
                  y={cy - stringSpacing / 2}
                  width={cellW}
                  height={stringSpacing}
                  fill="transparent"
                  className="cursor-pointer"
                  onPointerDown={handleCellPointerDown}
                  onClick={(e) => handleCellClick(s, f, e)}
                  onMouseEnter={() => handleCellHover(s, f)}
                />
              );
            }),
          )}

        {/* Render highlighted theory / pin / playback / spotlight nodes */}
        {Array.from(nodeMap.values()).map((node) => {
          const cx = fretCenterX[node.fret];
          const cy = stringY(node.stringIndex);
          const role = node.role ?? 'scale';
          const style = ROLE_STYLES[role];

          const inFocus = node.fret >= effectiveRange[0] && node.fret <= effectiveRange[1];
          const isPlayingNow =
            activePlayingNote?.stringIndex === node.stringIndex &&
            activePlayingNote?.fret === node.fret;
          const isSpotlight = spotlightSet.has(`${node.stringIndex}-${node.fret}`);
          const isOctaveMatch =
            octaveHighlightPc !== null && node.note.spelling.pitchClass === octaveHighlightPc;

          // Dual-layer mode: Chord tones pop full size, background scale tones step back cleanly
          const isSecondaryScaleLayer = dualLayerMode && !node.isChordTone;
          const r = isSecondaryScaleLayer ? nodeRadius * 0.78 : nodeRadius;
          const opacity = !inFocus ? 0.28 : isSecondaryScaleLayer ? 0.68 : 1;

          // Characteristic outer ring when overlapping a chord skeleton role (3rd/5th/7th)
          const showCharacteristicRing =
            Boolean(node.isCharacteristic) && role !== 'characteristic' && role !== 'root';

          const label = getNodeLabel(node);
          const fontSize =
            compact
              ? label.length >= 3
                ? 7.5
                : 8.8
              : enlarged
                ? label.length >= 3
                  ? 10.5
                  : 12.5
                : label.length >= 3
                  ? 9.5
                  : 11;

          return (
            <g
              key={`node-${node.stringIndex}-${node.fret}`}
              opacity={isPlayingNow || isSpotlight ? 1 : opacity}
              className={interactive ? 'cursor-pointer' : undefined}
              onPointerDown={handleCellPointerDown}
              onClick={(e) => handleCellClick(node.stringIndex, node.fret, e)}
              onMouseEnter={() => handleCellHover(node.stringIndex, node.fret)}
            >
              {/* Octave Finder subtle halo */}
              {isOctaveMatch && !isPlayingNow && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 5}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={1.6}
                  opacity={0.75}
                />
              )}

              {/* Instructor Spotlight Pin animated cyan ring */}
              {isSpotlight && (
                <g>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 5.5}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth={2.5}
                    className="fl-pulse-ring"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 4.5}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth={2.2}
                  />
                </g>
              )}

              {/* Active Playback pulse ring */}
              {isPlayingNow && (
                <g filter="url(#fl-active-glow)">
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 6}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth={2.8}
                    className="fl-pulse-ring"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 4}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth={2.4}
                  />
                </g>
              )}

              {/* Characteristic note 2.5px amber gold outer ring (PRD §8.2) */}
              {showCharacteristicRing && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 2.6}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                />
              )}

              {/* Voicing target emphasis ring */}
              {node.isVoicingNote && !isPlayingNow && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 2.8}
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth={1.8}
                  opacity={0.9}
                />
              )}

              {/* Main node disc (Root uses rounded square badge look for instant anchor recognition) */}
              {role === 'root' ? (
                <rect
                  x={cx - r}
                  y={cy - r}
                  width={r * 2}
                  height={r * 2}
                  rx={compact ? 5 : 7}
                  fill={style.fill}
                  stroke={isPlayingNow ? '#34D399' : '#FFFFFF'}
                  strokeWidth={2}
                  filter={compact ? undefined : 'url(#fl-root-glow)'}
                />
              ) : (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={style.fill}
                  stroke={isPlayingNow ? '#34D399' : style.stroke}
                  strokeWidth={isSecondaryScaleLayer ? 1.2 : 1.7}
                />
              )}

              {/* Note / Interval / Degree text (always upright even in left-handed mode) */}
              <text
                x={cx}
                y={cy + (compact ? 3 : 4)}
                textAnchor="middle"
                fill={style.text}
                fontSize={fontSize}
                fontWeight={role === 'root' || node.isChordTone ? 800 : 700}
                pointerEvents="none"
              >
                {label}
              </text>

              {/* Finger badge on active chord voicing */}
              {!compact && node.isVoicingNote && node.finger && (
                <g pointerEvents="none">
                  <circle
                    cx={cx + r - 1}
                    cy={cy - r + 1}
                    r={6.5}
                    fill="#0B0F17"
                    stroke="#38BDF8"
                    strokeWidth={1.2}
                  />
                  <text
                    x={cx + r - 1}
                    y={cy - r + 4}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={8.5}
                    fontWeight={700}
                  >
                    {node.finger}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Render standalone spotlight or playback rings on empty cells (when instructor pins non-scale fret) */}
        {spotlightPins
          .filter((p) => p.fret <= displayFretCount && !nodeMap.has(`${p.stringIndex}-${p.fret}`))
          .map((p) => {
            const cx = fretCenterX[p.fret];
            const cy = stringY(p.stringIndex);
            const midi = tuning.openStringMidi[p.stringIndex] + p.fret;
            const pc = normalizePitchClass(midi);
            const note = createNote(midi, spellingMap?.get(pc), accidentalPref);
            return (
              <g
                key={`spot-only-${p.stringIndex}-${p.fret}`}
                className="cursor-pointer"
                onClick={(e) => handleCellClick(p.stringIndex, p.fret, e)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={nodeRadius + 4}
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth={2.4}
                  className="fl-pulse-ring"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={nodeRadius * 0.9}
                  fill="#083344"
                  stroke="#22D3EE"
                  strokeWidth={2}
                />
                <text
                  x={cx}
                  y={cy + 3.8}
                  textAnchor="middle"
                  fill="#A5F3FC"
                  fontSize={10.5}
                  fontWeight={700}
                >
                  {formatUnicodeAccidental(note.spelling.display)}
                </text>
              </g>
            );
          })}

        {activePlayingNote &&
          activePlayingNote.fret <= displayFretCount &&
          !nodeMap.has(`${activePlayingNote.stringIndex}-${activePlayingNote.fret}`) && (
            <g pointerEvents="none" filter="url(#fl-active-glow)">
              <circle
                cx={fretCenterX[activePlayingNote.fret]}
                cy={stringY(activePlayingNote.stringIndex)}
                r={nodeRadius}
                fill="#34D399"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          )}
      </svg>
    </div>
  );
};
