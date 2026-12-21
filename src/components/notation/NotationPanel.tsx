import React from 'react';
import { ChevronDown, ChevronUp, Music } from 'lucide-react';
import type { AccidentalPreference, TuningConfig } from '../../theory';
import { StaffNotationSVG } from './StaffNotationSVG';
import { TabNotationSVG, type NotationEntry } from './TabNotationSVG';

export interface NotationPanelProps {
  tuning: TuningConfig;
  entries: readonly NotationEntry[];
  activeIndex: number;
  visible: boolean;
  accidentalPref: AccidentalPreference;
  subtitle: string;
  onToggleVisible: () => void;
  onEntryClick: (entry: NotationEntry, index: number) => void;
}

export const NotationPanel: React.FC<NotationPanelProps> = ({
  tuning,
  entries,
  activeIndex,
  visible,
  accidentalPref,
  subtitle,
  onToggleVisible,
  onEntryClick,
}) => {
  return (
    <section className="rounded-xl border border-slate-700/40 bg-[#131A26] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700/30 bg-[#161F2E]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Music className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-sm font-semibold text-slate-100">
            同步多谱面 · TAB 六线谱 & 高音五线谱 (8vb)
          </span>
          <span className="hidden sm:inline-block text-xs text-slate-400 truncate">
            {subtitle}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleVisible}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1 rounded-md bg-slate-800/70 hover:bg-slate-700/70 transition cursor-pointer"
        >
          {visible ? (
            <>
              收起谱面 <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              展开谱面 <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {visible && (
        <div className="p-3 sm:p-4 grid grid-cols-1 xl:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400 px-1">
              <span>Guitar TAB 六线谱</span>
              <span>点击音符可单音/和弦试听</span>
            </div>
            <TabNotationSVG
              tuning={tuning}
              entries={entries}
              activeIndex={activeIndex}
              accidentalPref={accidentalPref}
              onEntryClick={onEntryClick}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400 px-1">
              <span>Standard Staff 高音五线谱 (吉他 8vb)</span>
              <span>实音较谱面低八度 · 智能升降号</span>
            </div>
            <StaffNotationSVG
              entries={entries}
              activeIndex={activeIndex}
              onEntryClick={onEntryClick}
            />
          </div>
        </div>
      )}
    </section>
  );
};
