import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, Trash2, X } from 'lucide-react';
import { searchGlobalKnowledge } from '../../core/atlas/searchIndex';
import { useAppStore } from '../../store/useAppStore';

export const GlobalSearchAndBookmarks: React.FC = () => {
  const searchModalOpen = useAppStore((s) => s.searchModalOpen);
  const setSearchModalOpen = useAppStore((s) => s.setSearchModalOpen);
  const bookmarksDrawerOpen = useAppStore((s) => s.bookmarksDrawerOpen);
  const setBookmarksDrawerOpen = useAppStore((s) => s.setBookmarksDrawerOpen);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const openDeepLink = useAppStore((s) => s.openDeepLink);

  const [query, setQuery] = useState('');
  const results = useMemo(() => searchGlobalKnowledge(query, 20), [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(!searchModalOpen);
      } else if (e.key === 'Escape') {
        if (searchModalOpen) setSearchModalOpen(false);
        if (bookmarksDrawerOpen) setBookmarksDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchModalOpen, bookmarksDrawerOpen, setSearchModalOpen, setBookmarksDrawerOpen]);

  return (
    <>
      {/* Global Bilingual Search Modal */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-700/60 bg-[#131A26] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-700/50 bg-[#0F1520]">
              <Search className="w-4 h-4 text-sky-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="全局中英搜索：如 Dorian、三全音、m7b5、Blues、CAGED、五度圈…"
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto p-2 space-y-1">
              {results.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  未找到与「{query}」匹配的乐理条目，请尝试英文术语或音阶/和弦符号（如 Lydian、7#9、Metal）。
                </div>
              ) : (
                results.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => openDeepLink(entry.deepLink)}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-800/80 transition flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/30 shrink-0">
                          {entry.kindLabelZh}
                        </span>
                        <span className="text-sm font-bold text-slate-100 truncate">
                          {entry.titleZh}
                        </span>
                        <span className="text-xs text-slate-400 truncate hidden sm:inline">
                          {entry.titleEn}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {entry.snippetZh}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Personal Bookmarks Drawer (persisted in localStorage) */}
      {bookmarksDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
          onClick={() => setBookmarksDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md h-full bg-[#131A26] border-l border-slate-700/60 p-5 flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-amber-400 fill-current" />
                <h2 className="text-base font-bold text-white">
                  个人乐理书签收藏夹 ({bookmarks.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookmarksDrawerOpen(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
              {bookmarks.length === 0 ? (
                <div className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-5 text-center text-xs text-slate-400 leading-relaxed">
                  尚未收藏任何书签。在「全景知识图谱」或「风格实战馆」点击星标/书签按钮，即可永久保存到本地浏览器的个人书签夹。
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => openDeepLink(bm.deepLink)}
                      className="text-left min-w-0 flex-1 cursor-pointer group"
                    >
                      <div className="text-sm font-bold text-slate-100 group-hover:text-sky-300 truncate">
                        {bm.titleZh}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{bm.subtitleEn}</div>
                    </button>
                    <button
                      type="button"
                      title="移除书签"
                      onClick={() => toggleBookmark(bm)}
                      className="p-1.5 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
