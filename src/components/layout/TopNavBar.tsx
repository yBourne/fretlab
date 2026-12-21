import React from 'react';
import {
  Activity,
  BookOpen,
  Bookmark,
  Compass,
  Guitar,
  Presentation,
  Search,
  Share2,
  Sliders,
} from 'lucide-react';
import { useAppStore, type AppSpace } from '../../store/useAppStore';

export const TopNavBar: React.FC = () => {
  const activeSpace = useAppStore((s) => s.activeSpace);
  const setActiveSpace = useAppStore((s) => s.setActiveSpace);
  const togglePresentationMode = useAppStore((s) => s.togglePresentationMode);
  const setSearchModalOpen = useAppStore((s) => s.setSearchModalOpen);
  const setBookmarksDrawerOpen = useAppStore((s) => s.setBookmarksDrawerOpen);
  const setTunerModalOpen = useAppStore((s) => s.setTunerModalOpen);
  const setPresetsModalOpen = useAppStore((s) => s.setPresetsModalOpen);
  const bookmarksCount = useAppStore((s) => s.bookmarks.length);

  const spaces: Array<{
    id: AppSpace;
    labelZh: string;
    icon: React.ReactNode;
  }> = [
    { id: 'workbench', labelZh: '乐理工作台', icon: <Sliders className="w-4 h-4" /> },
    { id: 'atlas', labelZh: '知识图谱与风格百科', icon: <Compass className="w-4 h-4" /> },
    { id: 'learning', labelZh: '学习与闯关中心', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-700/40 bg-[#0B0F17]/92 backdrop-blur-md">
      <div className="max-w-[1520px] mx-auto px-3 sm:px-5 h-15 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveSpace('workbench')}
          className="flex items-center gap-2 shrink-0 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-500 via-sky-500 to-emerald-500 p-[1.5px] shadow-lg shadow-sky-500/15">
            <div className="w-full h-full rounded-[7px] bg-[#101725] flex items-center justify-center">
              <Guitar className="w-5 h-5 text-sky-400 group-hover:text-rose-400 transition-colors" />
            </div>
          </div>
          <div className="text-left leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-slate-50 text-base">FretLab</span>
              <span className="hidden xl:inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                v1.0 Studio
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">电吉他乐理工坊</p>
          </div>
        </button>

        {/* Three-Space Primary Navigation */}
        <nav
          aria-label="三空间主导航"
          className="flex items-center gap-1 bg-[#131A26] p-1 rounded-xl border border-slate-700/40 overflow-x-auto"
        >
          {spaces.map((sp) => {
            const active = activeSpace === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setActiveSpace(sp.id)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                {sp.icon}
                <span>{sp.labelZh}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTunerModalOpen(true)}
            title="打开 Studio 电吉他半音调音器"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#131A26] hover:bg-emerald-500/15 text-slate-300 hover:text-emerald-200 border border-slate-700/60 transition cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">调音器</span>
          </button>

          <button
            type="button"
            onClick={() => setPresetsModalOpen(true)}
            title="自定义预设、JSON 备份与无状态 URL 分享"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#131A26] hover:bg-sky-500/15 text-slate-300 hover:text-sky-200 border border-slate-700/60 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden lg:inline">预设与分享</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            title="全局中英乐理搜索 (Ctrl/⌘ + K)"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-[#131A26] hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden xl:inline">检索</span>
          </button>

          <button
            type="button"
            onClick={() => setBookmarksDrawerOpen(true)}
            title="个人书签收藏夹"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-[#131A26] hover:bg-slate-800 text-slate-300 hover:text-amber-200 border border-slate-700/60 transition cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-400" />
            {bookmarksCount > 0 && (
              <span className="text-[10px] font-mono px-1 rounded-full bg-amber-500/25 text-amber-200">
                {bookmarksCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeSpace !== 'workbench') setActiveSpace('workbench');
              togglePresentationMode();
            }}
            title="一键大屏教学演示模式 (快捷键 P)"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-sky-500/20 to-emerald-500/20 hover:from-sky-500/30 hover:to-emerald-500/30 text-sky-100 border border-sky-400/40 transition shadow-sm cursor-pointer"
          >
            <Presentation className="w-4 h-4 text-sky-300" />
            <span className="hidden sm:inline">大屏演示</span>
          </button>
        </div>
      </div>
    </header>
  );
};
