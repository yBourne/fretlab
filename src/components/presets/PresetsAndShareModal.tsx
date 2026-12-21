import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  FolderHeart,
  Link2,
  Play,
  Plus,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { buildShareUrl, decodeShareState } from '../../core/share/urlCodec';
import {
  createFullBackupJson,
  validateBackupJson,
} from '../../core/storage/presetsStorage';
import { formatTuningNotes, getChordQualityById, getScaleById } from '../../theory';
import { useAppStore } from '../../store/useAppStore';

type ModalTab = 'presets' | 'share' | 'backup';

export const PresetsAndShareModal: React.FC = () => {
  const presetsModalOpen = useAppStore((s) => s.presetsModalOpen);
  const setPresetsModalOpen = useAppStore((s) => s.setPresetsModalOpen);

  const tuning = useAppStore((s) => s.tuning);
  const root = useAppStore((s) => s.root);
  const scaleId = useAppStore((s) => s.scaleId);
  const chordQualityId = useAppStore((s) => s.chordQualityId);
  const bpm = useAppStore((s) => s.bpm);
  const toneSettings = useAppStore((s) => s.toneSettings);
  const progressionBars = useAppStore((s) => s.progressionBars);
  const workbenchSubView = useAppStore((s) => s.workbenchSubView);

  const userPresets = useAppStore((s) => s.userPresets);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const learningProgress = useAppStore((s) => s.learningProgress);
  const practiceStats = useAppStore((s) => s.practiceStats);

  const saveCurrentTuningPreset = useAppStore((s) => s.saveCurrentTuningPreset);
  const saveCurrentProgressionPreset = useAppStore((s) => s.saveCurrentProgressionPreset);
  const saveCurrentTonePreset = useAppStore((s) => s.saveCurrentTonePreset);
  const renameUserPreset = useAppStore((s) => s.renameUserPreset);
  const deleteUserPreset = useAppStore((s) => s.deleteUserPreset);
  const loadSavedTuningPreset = useAppStore((s) => s.loadSavedTuningPreset);
  const loadSavedProgressionPreset = useAppStore((s) => s.loadSavedProgressionPreset);
  const loadSavedTonePreset = useAppStore((s) => s.loadSavedTonePreset);
  const importBackupBundle = useAppStore((s) => s.importBackupBundle);
  const getShareableState = useAppStore((s) => s.getShareableState);
  const applyShareState = useAppStore((s) => s.applyShareState);

  const [tab, setTab] = useState<ModalTab>('presets');
  const [presetName, setPresetName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const [copied, setCopied] = useState(false);
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge');
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const shareUrl = useMemo(() => {
    if (!presetsModalOpen) return '';
    const href = typeof window !== 'undefined' ? window.location.href : 'http://127.0.0.1:5173/';
    return buildShareUrl(href, getShareableState());
  }, [
    presetsModalOpen,
    getShareableState,
    tuning,
    root,
    scaleId,
    chordQualityId,
    bpm,
    toneSettings,
    progressionBars,
    workbenchSubView,
  ]);

  if (!presetsModalOpen) return null;

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback for non-HTTPS clipboard restrictions
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJson = () => {
    const json = createFullBackupJson({
      presets: userPresets,
      bookmarks,
      learningProgress,
      practiceStats,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fretlab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (raw: string) => {
    const check = validateBackupJson(raw);
    if (!check.ok) {
      setImportMsg({ ok: false, text: check.errorZh });
      return;
    }
    importBackupBundle(check.bundle, importMode);
    setImportMsg({
      ok: true,
      text: `✓ 备份已通过 Schema v1 校验并完成${importMode === 'merge' ? '合并' : '覆盖'}恢复（含 ${check.bundle.learningProgress.completedLessonIds.length} 节课程记录、${check.bundle.bookmarks.length} 条书签与 ${
        check.bundle.presets.tunings.length +
        check.bundle.presets.progressions.length +
        check.bundle.presets.tones.length
      } 个自定义预设）。`,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
      handleImportJson(content);
    };
    reader.readAsText(file);
  };

  const totalPresetsCount =
    userPresets.tunings.length + userPresets.progressions.length + userPresets.tones.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setPresetsModalOpen(false)}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] rounded-2xl border border-slate-700/60 bg-[#131A26] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-700/50 bg-[#0F1520] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-extrabold text-white">
              预设管理、JSON 备份与无状态 URL 分享
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPresetsModalOpen(false)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Studio Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-800 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'presets', label: `自定义预设 (${totalPresetsCount})`, icon: <FolderHeart className="w-3.5 h-3.5" /> },
              { id: 'share', label: '压缩 URL 一键分享', icon: <Link2 className="w-3.5 h-3.5" /> },
              { id: 'backup', label: 'JSON 全量备份导入导出', icon: <Download className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                tab === t.id
                  ? 'bg-sky-500/20 text-sky-100 border-sky-400/50'
                  : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-200'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {tab === 'presets' && (
            <div className="space-y-4">
              {/* Quick Save Current State */}
              <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-sky-300">
                  将当前工作台配置存为个人本地预设（versioned `fretlab:v1:presets`）：
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="输入预设名称（例如：Drop C 金属主歌 / 温暖爵士清音）…"
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#131A26] border border-slate-700/60 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      saveCurrentTuningPreset(presetName || tuning.name);
                      setPresetName('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> 存调弦
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveCurrentProgressionPreset(presetName || `进行 ${progressionBars.length}小节`);
                      setPresetName('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> 存进行
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveCurrentTonePreset(presetName || `${toneSettings.mode} 音色`);
                      setPresetName('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> 存音色
                  </button>
                </div>
              </div>

              {/* 3 Preset Lists */}
              {(
                [
                  {
                    kind: 'tunings' as const,
                    title: '自定义调弦预设',
                    items: userPresets.tunings,
                    sub: (t: (typeof userPresets.tunings)[number]) => formatTuningNotes(t.openStringMidi),
                    onLoad: (t: (typeof userPresets.tunings)[number]) => loadSavedTuningPreset(t),
                  },
                  {
                    kind: 'progressions' as const,
                    title: '自定义和声进行预设',
                    items: userPresets.progressions,
                    sub: (p: (typeof userPresets.progressions)[number]) =>
                      `${p.bars.length} 小节 · ${p.bpm} BPM · ${p.groove}`,
                    onLoad: (p: (typeof userPresets.progressions)[number]) => {
                      loadSavedProgressionPreset(p);
                      setPresetsModalOpen(false);
                    },
                  },
                  {
                    kind: 'tones' as const,
                    title: '自定义电吉他音色预设',
                    items: userPresets.tones,
                    sub: (tn: (typeof userPresets.tones)[number]) =>
                      `${tn.settings.mode.toUpperCase()} · Gain ${Math.round(tn.settings.gain * 100)}% · Rev ${Math.round(tn.settings.reverb * 100)}%`,
                    onLoad: (tn: (typeof userPresets.tones)[number]) => loadSavedTonePreset(tn),
                  },
                ]
              ).map((group) => (
                <div key={group.kind} className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-300">
                    {group.title} ({group.items.length})
                  </h3>
                  {group.items.length === 0 ? (
                    <div className="rounded-lg bg-[#0B0F17]/60 border border-slate-800 px-3 py-2 text-[11px] text-slate-500">
                      暂无已保存的{group.title}，可在上方输入名称后一键保存当前工作台配置。
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {group.items.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-lg bg-[#0B0F17] border border-slate-700/60 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            {editingId === item.id ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                  className="px-2 py-0.5 rounded bg-[#131A26] border border-sky-400/50 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    renameUserPreset(group.kind, item.id, editingName);
                                    setEditingId(null);
                                  }}
                                  className="text-xs text-emerald-300 font-bold cursor-pointer"
                                >
                                  保存
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="text-xs font-bold text-slate-100 truncate">
                                  {item.name}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 truncate">
                                  {group.sub(item as never)}
                                </div>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => group.onLoad(item as never)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-[11px] font-semibold cursor-pointer"
                            >
                              <Play className="w-3 h-3" /> 载入
                            </button>
                            <button
                              type="button"
                              title="重命名"
                              onClick={() => {
                                setEditingId(item.id);
                                setEditingName(item.name);
                              }}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="删除"
                              onClick={() => deleteUserPreset(group.kind, item.id)}
                              className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'share' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#0B0F17] border border-sky-400/35 p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    无状态压缩 URL 分享（免服务器 · 隐身窗口 100% 还原）
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    已将当前调弦、主调、音阶/和弦、把位体系、BPM、音色参数与自定义和声小节紧凑编码至 `#s=` 锚点中。
                  </p>
                </div>

                {/* Encoded Parameters Preview Chips */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-[#131A26] border border-slate-700 text-sky-300">
                    视角：{workbenchSubView}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#131A26] border border-slate-700 text-slate-200">
                    调弦：{tuning.name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#131A26] border border-slate-700 text-amber-300">
                    音阶：{getScaleById(scaleId).nameZh}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#131A26] border border-slate-700 text-purple-300">
                    和弦：{getChordQualityById(chordQualityId).nameZh}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#131A26] border border-slate-700 text-emerald-300 font-mono">
                    {toneSettings.mode.toUpperCase()} · {bpm} BPM
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="分享链接"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#131A26] border border-slate-700/70 font-mono text-xs text-sky-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyShareUrl()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? '已复制链接！' : '一键复制分享链接'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>编码长度：{shareUrl.length} 字符（畸形/截断参数将自动安全兜底）</span>
                  <button
                    type="button"
                    onClick={() => {
                      const decoded = decodeShareState(shareUrl);
                      if (decoded) {
                        applyShareState(decoded);
                        window.location.hash = shareUrl.split('#')[1] ?? '';
                      }
                    }}
                    className="text-sky-300 hover:underline cursor-pointer"
                  >
                    立即同步至当前地址栏
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              {/* Export Card */}
              <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white">导出全量个人数据备份（JSON v1）</h3>
                  <p className="text-xs text-slate-400">
                    包含：{learningProgress.completedLessonIds.length} 节课程进度 · {bookmarks.length} 条书签 ·{' '}
                    {practiceStats.totalSessions} 次测验统计 · {totalPresetsCount} 个自定义预设
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/45 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> 一键导出 JSON 备份
                </button>
              </div>

              {/* Import Card with Strict Schema Validation */}
              <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">导入恢复 JSON 备份（严格 Schema 校验）</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <label className="inline-flex items-center gap-1 cursor-pointer text-slate-300">
                      <input
                        type="radio"
                        checked={importMode === 'merge'}
                        onChange={() => setImportMode('merge')}
                      />
                      <span>合并导入 (Merge)</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer text-slate-300">
                      <input
                        type="radio"
                        checked={importMode === 'overwrite'}
                        onChange={() => setImportMode('overwrite')}
                      />
                      <span>覆盖导入 (Overwrite)</span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131A26] hover:bg-slate-800 text-sky-200 border border-slate-700/70 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> 选择本地 .json 备份文件
                    <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <span className="text-[11px] text-slate-500">或直接在下方粘贴 JSON 文本后校验导入</span>
                </div>

                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='{"app":"FretLab","schemaVersion":1,...}'
                  className="w-full p-2.5 rounded-lg bg-[#131A26] border border-slate-700/70 font-mono text-xs text-slate-200 focus:outline-none focus:border-sky-400"
                />

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleImportJson(importText)}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
                  >
                    校验并执行导入
                  </button>
                  {importMsg && (
                    <span
                      className={`text-xs font-medium ${
                        importMsg.ok ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {importMsg.text}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
