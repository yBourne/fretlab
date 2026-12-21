import React from 'react';
import { LETTERS, type Accidental, type FretNode } from '../../theory';
import { ROLE_STYLES } from '../fretboard/roleColors';
import type { NotationEntry } from './TabNotationSVG';

export interface StaffNotationSVGProps {
  entries: readonly NotationEntry[];
  activeIndex?: number;
  onEntryClick?: (entry: NotationEntry, index: number) => void;
}

/**
 * Guitar Treble Staff (8vb convention):
 * Guitar sounds one octave LOWER than written on treble clef!
 * So sounding E2 (MIDI 40) is written as E3 (3 ledger lines below treble staff).
 * Reference line: written E4 (bottom line of treble staff, sounding E3) -> diatonic step = 4 * 7 + 2 = 30.
 * Top line: written F5 (sounding F4) -> diatonic step = 5 * 7 + 3 = 38.
 */
const BOTTOM_LINE_STEP = 4 * 7 + 2; // written E4 = 30
const TOP_LINE_STEP = 5 * 7 + 3; // written F5 = 38

function getWrittenDiatonicStep(node: FretNode): number {
  const letterIdx = LETTERS.indexOf(node.note.spelling.letter);
  // Transpose written octave UP by +1 per standard electric guitar treble 8vb notation
  const writtenOctave = node.note.octave + 1;
  return writtenOctave * 7 + letterIdx;
}

function accidentalGlyph(acc: Accidental): string {
  if (acc === '#') return '♯';
  if (acc === 'b') return '♭';
  if (acc === 'x') return '𝄪';
  if (acc === 'bb') return '𝄫';
  return '';
}

export const StaffNotationSVG: React.FC<StaffNotationSVGProps> = ({
  entries,
  activeIndex = -1,
  onEntryClick,
}) => {
  const padLeft = 66;
  const padRight = 24;
  const lineGap = 11; // 11px between adjacent staff lines => 5.5px per diatonic step
  const stepHeight = lineGap / 2;
  const topLineY = 44; // room for upper ledger lines (up to written E6+)
  const bottomLineY = topLineY + lineGap * 4; // 88
  const height = 148; // room for lower ledger lines down to low C2/D2/E2

  const visibleEntries = entries.slice(0, 22);
  const colSpacing = visibleEntries.length <= 8 ? 52 : visibleEntries.length <= 14 ? 42 : 34;
  const width = Math.max(480, padLeft + padRight + Math.max(1, visibleEntries.length) * colSpacing + 24);

  const stepToY = (step: number) => bottomLineY - (step - BOTTOM_LINE_STEP) * stepHeight;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[420px] block"
        role="img"
        aria-label="电吉他简明高音五线谱 (8vb)"
      >
        <rect x={0} y={0} width={width} height={height} rx={8} fill="#0F1520" />

        {/* 5 Treble Staff Lines */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = topLineY + i * lineGap;
          return (
            <line
              key={`staff-line-${i}`}
              x1={16}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="rgba(148, 163, 184, 0.32)"
              strokeWidth={1}
            />
          );
        })}

        {/* Bar start & end lines */}
        <line x1={16} y1={topLineY} x2={16} y2={bottomLineY} stroke="#64748B" strokeWidth={1.6} />
        <line
          x1={width - padRight}
          y1={topLineY}
          x2={width - padRight}
          y2={bottomLineY}
          stroke="#64748B"
          strokeWidth={2}
        />

        {/* Treble Clef + 8vb Guitar Octava Mark */}
        <text
          x={24}
          y={bottomLineY - 4}
          fill="#CBD5E1"
          fontSize={46}
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          𝄞
        </text>
        <text
          x={37}
          y={bottomLineY + 14}
          textAnchor="middle"
          fill="#38BDF8"
          fontSize={10}
          fontWeight={800}
          fontStyle="italic"
        >
          8vb
        </text>

        {visibleEntries.length === 0 && (
          <text
            x={width / 2 + 12}
            y={topLineY + lineGap * 2 + 4}
            textAnchor="middle"
            fill="#64748B"
            fontSize={12}
          >
            五线谱随指板与六线谱实时同步（电吉他移高八度记谱）
          </text>
        )}

        {/* Render notes / chords */}
        {visibleEntries.map((entry, colIdx) => {
          const cx = padLeft + 24 + colIdx * colSpacing;
          const isActive = colIdx === activeIndex;

          // Sort bottom to top by written step so adjacent seconds can nudge cleanly
          const sorted = [...entry.nodes]
            .map((node) => ({
              node,
              step: getWrittenDiatonicStep(node),
            }))
            .sort((a, b) => a.step - b.step);

          const minStep = sorted.length > 0 ? sorted[0].step : BOTTOM_LINE_STEP;
          const maxStep = sorted.length > 0 ? sorted[sorted.length - 1].step : TOP_LINE_STEP;

          // Compute needed ledger lines below bottom line (step <= 28, even steps) & above top line (step >= 40, even steps)
          const ledgerSteps: number[] = [];
          for (let st = BOTTOM_LINE_STEP - 2; st >= minStep; st -= 2) {
            ledgerSteps.push(st);
          }
          for (let st = TOP_LINE_STEP + 2; st <= maxStep; st += 2) {
            ledgerSteps.push(st);
          }

          // Stem direction: down if median step >= B4 (34), else up
          const midStep = (minStep + maxStep) / 2;
          const stemUp = midStep < 34;

          return (
            <g
              key={`staff-col-${colIdx}`}
              className={onEntryClick ? 'cursor-pointer' : undefined}
              onClick={() => onEntryClick?.(entry, colIdx)}
            >
              {isActive && (
                <rect
                  x={cx - 14}
                  y={10}
                  width={28}
                  height={height - 20}
                  rx={6}
                  fill="rgba(52, 211, 153, 0.14)"
                  stroke="rgba(52, 211, 153, 0.55)"
                  strokeWidth={1.2}
                />
              )}

              {/* Ledger lines */}
              {ledgerSteps.map((st) => {
                const ly = stepToY(st);
                return (
                  <line
                    key={`ledger-${colIdx}-${st}`}
                    x1={cx - 11}
                    y1={ly}
                    x2={cx + 11}
                    y2={ly}
                    stroke="rgba(148, 163, 184, 0.55)"
                    strokeWidth={1.1}
                  />
                );
              })}

              {/* Vertical stem */}
              {sorted.length > 0 && (
                <line
                  x1={stemUp ? cx + 5.2 : cx - 5.2}
                  y1={stepToY(stemUp ? minStep : maxStep)}
                  x2={stemUp ? cx + 5.2 : cx - 5.2}
                  y2={
                    stemUp
                      ? Math.min(stepToY(maxStep) - 26, topLineY + lineGap * 2)
                      : Math.max(stepToY(minStep) + 26, topLineY + lineGap * 2)
                  }
                  stroke={isActive ? '#34D399' : '#94A3B8'}
                  strokeWidth={1.3}
                />
              )}

              {/* Noteheads + Accidentals */}
              {sorted.map(({ node, step }, idx) => {
                const prevStep = idx > 0 ? sorted[idx - 1].step : -999;
                const nudgeRight = step - prevStep === 1;
                const nx = nudgeRight ? cx + 9 : cx;
                const ny = stepToY(step);
                const glyph = accidentalGlyph(node.note.spelling.accidental);
                const color = isActive
                  ? '#34D399'
                  : node.role
                    ? ROLE_STYLES[node.role].fill
                    : '#F8FAFC';

                return (
                  <g key={`sn-${colIdx}-${idx}-${node.note.midi}`}>
                    {glyph && (
                      <text
                        x={cx - (nudgeRight ? 16 : 12)}
                        y={ny + 4}
                        textAnchor="middle"
                        fill={isActive ? '#34D399' : '#E2E8F0'}
                        fontSize={12.5}
                        fontWeight={700}
                      >
                        {glyph}
                      </text>
                    )}
                    <ellipse
                      cx={nx}
                      cy={ny}
                      rx={5.8}
                      ry={4.2}
                      transform={`rotate(-18 ${nx} ${ny})`}
                      fill={color}
                      stroke="#0B0F17"
                      strokeWidth={0.8}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
