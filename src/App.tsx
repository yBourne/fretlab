import React, { useEffect } from 'react';
import { AtlasSpace } from './components/atlas/AtlasSpace';
import { GlobalTunerModal } from './components/audio/ChromaticTunerPanel';
import { GlobalSearchAndBookmarks } from './components/layout/GlobalSearchAndBookmarks';
import { TopNavBar } from './components/layout/TopNavBar';
import { LearningCenterSpace } from './components/learning/LearningCenterSpace';
import { PresetsAndShareModal } from './components/presets/PresetsAndShareModal';
import { TheoryWorkbench } from './components/workbench/TheoryWorkbench';
import { decodeShareState } from './core/share/urlCodec';
import { useAppStore } from './store/useAppStore';

export const App: React.FC = () => {
  const activeSpace = useAppStore((s) => s.activeSpace);
  const applyShareState = useAppStore((s) => s.applyShareState);

  // Restore stateless compressed URL share payload (#s=... or ?s=...) on startup & hashchange
  useEffect(() => {
    const hydrateFromUrl = () => {
      const candidate = window.location.hash || window.location.search;
      if (!candidate) return;
      const decoded = decodeShareState(candidate);
      if (decoded) {
        applyShareState(decoded);
      }
    };
    hydrateFromUrl();
    window.addEventListener('hashchange', hydrateFromUrl);
    return () => window.removeEventListener('hashchange', hydrateFromUrl);
  }, [applyShareState]);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-[#F8FAFC] flex flex-col">
      <TopNavBar />
      <div className="flex-1">
        {activeSpace === 'workbench' && <TheoryWorkbench />}
        {activeSpace === 'atlas' && <AtlasSpace />}
        {activeSpace === 'learning' && <LearningCenterSpace />}
      </div>
      <GlobalSearchAndBookmarks />
      <GlobalTunerModal />
      <PresetsAndShareModal />
      <footer className="border-t border-slate-800/70 py-3 px-4 text-center text-[11px] text-slate-500">
        FretLab · 电吉他乐理工坊 (v1.0 正式版：工作台 + YIN 调音闯关 + 全景图谱与编曲百科 + 预设分享) · Dark Studio DSP Engine
      </footer>
    </div>
  );
};

export default App;
