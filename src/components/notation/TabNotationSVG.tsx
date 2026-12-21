import React from 'react';
import {
  formatUnicodeAccidental,
  normalizePitchClass,
  spellPitchClass,
  type AccidentalPreference,
  type FretNode,
  type TuningConfig,
} from '../../theory';
import { ROLE_STYLES } from '../fretboard/roleColors';

export interface NotationEntry {
  nodes: FretNode[];
  technique?: string; // e.g. 'b', '½b', 'h', 'p', '/', 'PM', '~'
  annotation?: string;
}

export interface TabNotationSVGProps {
  tuning: TuningConfig;
  entries: readonly NotationEntry[];
  activeIndex?: number;
  accidentalPref?: AccidentalPreference;
  onEntryClick?: (entry: NotationEntry, index: number) => void;
}

/**
 * Synchronized 6-string Guitar TAB SVG with electric guitar technique markings (b, h, p, /, PM).
 */
export const TabNotationSVG: React.FC<TabNotationSVGProps> = ({
  tuning,
  entries,
  activeIndex = -1,
  accidentalPref = 'sharp',
  onEntryClick,
}) => {
  const padLeft = 56;
  const padRight = 24;
  const hasTechRow = entries.some((e) => Boolean(e.technique));
  const padTop = hasTechRow ? 26 : 18;
  const lineGap = 17;
  const height = padTop + 18 + lineGap * 5;

  const visibleEntries = entries.slice(0, 22);
  const colSpacing = visibleEntries.length <= 8 ? 56 : visibleEntries.length <= 14 ? 46 : 36;
  const width = Math.max(
    480,
    padLeft + padRight + Math.max(1, visibleEntries.length) * colSpacing + 24,
  );

  const rowY = (stringIndex: number) => padTop + (5 - stringIndex) * lineGap;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMinYMid meet"
        className="w-full h-auto max-h-[168px] min-w-[420px] block"
        role="img"
        aria-label="电吉他六线谱 TAB"
      >
        <rect x={0} y={0} width={width} height={height} rx={8} fill="#0F1520" />

        {/* TAB vertical header */}
        <g fill="#64748B" fontWeight={800} fontSize={12} fontFamily="ui-monospace, monospace">
          <text x={18} y={padTop + lineGap * 1.1} textAnchor="middle">
            T
          </text>
          <text x={18} y={padTop + lineGap * 2.65} textAnchor="middle">
            A
          </text>
          <text x={18} y={padTop + lineGap * 4.2} textAnchor="middle">
            B
          </text>
        </g>

        {/* 6 TAB horizontal lines */}
        {[0, 1, 2, 3, 4, 5].map((s) => {
          const y = rowY(s);
          const openLabel = formatUnicodeAccidental(
            spellPitchClass(normalizePitchClass(tuning.openStringMidi[s]), accidentalPref).display,
          );
          return (
            <g key={`tab-line-${s}`}>
              <text
                x={39}
                y={y + 4}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={10}
                fontWeight={600}
                fontFamily="ui-monospace, monospace"
              >
                {openLabel}
              </text>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth={1}
              />
            </g>
          );
        })}

        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={padTop + lineGap * 5}
          stroke="#64748B"
          strokeWidth={1.6}
        />
        <line
          x1={width - padRight}
          y1={padTop}
          x2={width - padRight}
          y2={padTop + lineGap * 5}
          stroke="#64748B"
          strokeWidth={2}
        />

        {visibleEntries.length === 0 && (
          <text
            x={width / 2}
            y={height / 2 + 4}
            textAnchor="middle"
            fill="#64748B"
            fontSize={12}
          >
            点击指板音符或选择音阶 / 和弦即可同步生成六线谱
          </text>
        )}

        {visibleEntries.map((entry, colIdx) => {
          const cx = padLeft + 28 + colIdx * colSpacing;
          const isActive = colIdx === activeIndex;

          return (
            <g
              key={`tab-col-${colIdx}`}
              className={onEntryClick ? 'cursor-pointer' : undefined}
              onClick={() => onEntryClick?.(entry, colIdx)}
            >
              {isActive && (
                <rect
                  x={cx - 15}
                  y={padTop - (hasTechRow ? 18 : 8)}
                  width={30}
                  height={lineGap * 5 + (hasTechRow ? 26 : 16)}
                  rx={6}
                  fill="rgba(52, 211, 153, 0.16)"
                  stroke="rgba(52, 211, 153, 0.6)"
                  strokeWidth={1.2}
                />
              )}

              {colIdx > 0 && colIdx % 8 === 0 && (
                <line
                  x1={cx - colSpacing / 2}
                  y1={padTop}
                  x2={cx - colSpacing / 2}
                  y2={padTop + lineGap * 5}
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth={1}
                />
              )}

              {/* Technique mark above column (PM / b / h / p / /) */}
              {entry.technique && (
                <text
                  x={cx}
                  y={padTop - 8}
                  textAnchor="middle"
                  fill={isActive ? '#34D399' : '#F59E0B'}
                  fontSize={9.5}
                  fontWeight={800}
                  fontFamily="ui-monospace, monospace"
                >
                  {entry.technique}
                </text>
              )}

              {entry.nodes.map((node) => {
                const y = rowY(node.stringIndex);
                const roleColor = isActive
                  ? '#34D399'
                  : node.role
                    ? ROLE_STYLES[node.role].fill
                    : '#E2E8F0';
                const fretText = String(node.fret);

                return (
                  <g key={`tn-${colIdx}-${node.stringIndex}-${node.fret}`}>
                    <rect
                      x={cx - (fretText.length > 1 ? 10 : 8)}
                      y={y - 7.5}
                      width={fretText.length > 1 ? 20 : 16}
                      height={15}
                      rx={3}
                      fill="#0F1520"
                    />
                    <text
                      x={cx}
                      y={y + 4}
                      textAnchor="middle"
                      fill={roleColor}
                      fontSize={12}
                      fontWeight={800}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {fretText}
                    </text>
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
