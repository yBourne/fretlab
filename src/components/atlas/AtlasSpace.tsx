import React from 'react';
import { BookMarked, Compass, Disc, Layers, Table } from 'lucide-react';
import type { AtlasTab } from '../../data/deepLink';
import { useAppStore } from '../../store/useAppStore';
import { EncyclopediaView } from '../encyclopedia/EncyclopediaView';
import { StylesAndScalesLab } from '../styles/StylesAndScalesLab';
import { KnowledgeGraphView } from './KnowledgeGraphView';
import { QuickReferenceView } from './QuickReferenceView';

export const AtlasSpace: React.FC = () => {
  const atlasTab = useAppStore((s) => s.atlasTab);
  const setAtlasTab = useAppStore((s) => s.setAtlasTab);

  const tabs: Array<{
    id: AtlasTab;
    labelZh: string;
    icon: React.ReactNode;
  }> = [
    { id: 'graph', labelZh: '全景知识图谱', icon: <Compass className="w-4 h-4" /> },
    { id: 'reference', labelZh: '五大权威速查总表', icon: <Table className="w-4 h-4" /> },
    { id: 'styles', labelZh: '音阶分类与风格实战馆', icon: <Disc className="w-4 h-4" /> },
    { id: 'encyclopedia', labelZh: '进阶乐理与编曲百科', icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <main className="max-w-[1520px] mx-auto px-3 sm:px-5 py-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((t) => {
            const active = atlasTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setAtlasTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-100 border-sky-400/45 shadow-sm'
                    : 'bg-[#131A26] text-slate-400 border-slate-700/40 hover:text-slate-100 hover:border-slate-600'
                }`}
              >
                {t.icon}
                <span>{t.labelZh}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-slate-400">
          <BookMarked className="w-3.5 h-3.5 text-amber-400" />
          已全面打通「全景图谱 ↔ 进阶百科 ↔ L1–L4 课程 ↔ 乐理工作台」双向深链接
        </span>
      </div>

      {atlasTab === 'graph' && <KnowledgeGraphView />}
      {atlasTab === 'reference' && <QuickReferenceView />}
      {atlasTab === 'styles' && <StylesAndScalesLab />}
      {atlasTab === 'encyclopedia' && <EncyclopediaView />}
    </main>
  );
};
