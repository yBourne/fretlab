import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Layers,
  List,
  Maximize2,
  Network,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { guitarSynth } from '../../audio';
import {
  buildEdgeBezierPath,
  computeAtlasLayout,
  edgeKey,
  traverseAtlasRelationships,
} from '../../core/atlas/graphEngine';
import { makeBookmarkId } from '../../core/storage/bookmarks';
import { THEORY_TOPICS } from '../../data/advancedTopics';
import {
  ATLAS_DOMAINS,
  ATLAS_EDGES,
  ATLAS_NODES,
  type AtlasDomain,
} from '../../data/atlasGraph';
import { LESSONS } from '../../data/lessons';
import {
  computeArpeggioNodes,
  computeScaleFretNodes,
  getChordQualityById,
  getScaleById,
  getTuningById,
  type FretNode,
} from '../../theory';
import { useAppStore } from '../../store/useAppStore';
import { FretboardSVG } from '../fretboard/FretboardSVG';

const DOMAIN_COLOR_MAP = new Map(ATLAS_DOMAINS.map((d) => [d.id, d.color]));
const TIER_HEADERS = [
  'Tier 0 · 音高与音程底座',
  'Tier 1 · 基础和弦与音阶',
  'Tier 2 · 顺阶和声与把位',
  'Tier 3 · 高阶声部与进阶音阶',
  'Tier 4 · 风格实战融合',
];

export const KnowledgeGraphView: React.FC = () => {
  const selectedAtlasNodeId = useAppStore((s) => s.selectedAtlasNodeId);
  const setSelectedAtlasNodeId = useAppStore((s) => s.setSelectedAtlasNodeId);
  const openDeepLink = useAppStore((s) => s.openDeepLink);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  const [domainFilter, setDomainFilter] = useState<AtlasDomain | 'all'>('all');
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
  const [zoom, setZoom] = useState(0.92);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const { positioned, width, height } = useMemo(() => computeAtlasLayout(ATLAS_NODES), []);
  const posMap = useMemo(() => new Map(positioned.map((n) => [n.id, n])), [positioned]);

  const activeId = selectedAtlasNodeId ?? ATLAS_NODES[0].id;
  const activeNode = posMap.get(activeId) ?? positioned[0];

  const traversal = useMemo(
    () => traverseAtlasRelationships(activeNode.id, ATLAS_EDGES),
    [activeNode.id],
  );

  // Interactive Mini Fretboard preview for the selected Atlas Node
  const miniPreview = useMemo(() => {
    const preset = activeNode.miniFretboardPreset;
    const tuning = getTuningById(preset.tuningId);
    let nodes: FretNode[];
    if (preset.mode === 'chord' && preset.chordQualityId) {
      nodes = computeArpeggioNodes(tuning, 22, preset.root, getChordQualityById(preset.chordQualityId));
    } else {
      nodes = computeScaleFretNodes(
        tuning,
        22,
        preset.root,
        getScaleById(preset.scaleId ?? 'dorian'),
      );
    }
    return { tuning, nodes };
  }, [activeNode]);

  const isBookmarked = bookmarks.some(
    (b) => b.id === makeBookmarkId('atlas-node', activeNode.id),
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-atlas-node="true"]')) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    setPan({
      x: dragState.current.origX + (e.clientX - dragState.current.startX),
      y: dragState.current.origY + (e.clientY - dragState.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const resetViewport = () => {
    setZoom(0.92);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-4">
      {/* Top Filter & Viewport Controls Bar */}
      <div className="rounded-xl border border-slate-700/45 bg-[#131A26] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              domainFilter === 'all'
                ? 'bg-sky-500/20 text-sky-100 border-sky-400/45'
                : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-200'
            }`}
          >
            全部 6 大领域 ({ATLAS_NODES.length})
          </button>
          {ATLAS_DOMAINS.map((dom) => {
            const active = domainFilter === dom.id;
            return (
              <button
                key={dom.id}
                type="button"
                onClick={() => setDomainFilter(active ? 'all' : dom.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-white border-slate-400/60'
                    : 'bg-[#0B0F17] text-slate-400 border-slate-700/50 hover:text-slate-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dom.color }} />
                <span>{dom.nameZh}</span>
              </button>
            );
          })}
        </div>

        {/* Zoom / Reset / Graph-vs-List toggle */}
        <div className="flex items-center gap-1.5">
          {viewMode === 'graph' && (
            <div className="flex items-center gap-1 bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50">
              <button
                type="button"
                title="缩小"
                onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.12).toFixed(2))))}
                className="p-1.5 rounded text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-300 px-1.5">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                title="放大"
                onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.12).toFixed(2))))}
                className="p-1.5 rounded text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="复位全景视图"
                onClick={resetViewport}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-sky-300 hover:bg-slate-800 cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" /> 复位
              </button>
            </div>
          )}

          <div className="flex items-center bg-[#0B0F17] p-0.5 rounded-lg border border-slate-700/50 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                viewMode === 'graph' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
              }`}
            >
              <Network className="w-3.5 h-3.5" /> 图谱
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                viewMode === 'list' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
              }`}
            >
              <List className="w-3.5 h-3.5" /> 列表
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Graph Canvas (8 cols) + Node Intelligence Drawer (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 min-w-0 rounded-2xl border border-slate-700/45 bg-[#0D131F] overflow-hidden">
          {viewMode === 'graph' ? (
            <div
              className="relative w-full h-[540px] sm:h-[620px] overflow-hidden cursor-grab active:cursor-grabbing select-none"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onWheel={(e) => {
                if (e.ctrlKey || e.metaKey) {
                  e.preventDefault();
                  const delta = e.deltaY < 0 ? 0.08 : -0.08;
                  setZoom((z) => Math.max(0.55, Math.min(1.65, Number((z + delta).toFixed(2)))));
                }
              }}
            >
              <div className="absolute top-3 left-3 z-10 flex items-center gap-2 text-[11px] text-slate-400 bg-[#0B0F17]/85 px-2.5 py-1 rounded-lg border border-slate-700/60 pointer-events-none">
                <span>拖拽平移 · 点击任意节点自动高亮全部上下游依赖链路</span>
              </div>

              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-full"
                role="img"
                aria-label="电吉他乐理全景关系知识图谱"
              >
                <defs>
                  <marker
                    id="atlas-arrow-muted"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(148,163,184,0.35)" />
                  </marker>
                  <marker
                    id="atlas-arrow-active"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>

                <g
                  transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
                  style={{ transformOrigin: 'center center' }}
                >
                  {/* Column Tier Headers */}
                  {TIER_HEADERS.map((hdr, tierIdx) => (
                    <text
                      key={hdr}
                      x={48 + tierIdx * 264 + 99}
                      y={24}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize={12}
                      fontWeight={700}
                    >
                      {hdr}
                    </text>
                  ))}

                  {/* Directed Bezier Edges */}
                  {ATLAS_EDGES.map((edge) => {
                    const fromN = posMap.get(edge.from);
                    const toN = posMap.get(edge.to);
                    if (!fromN || !toN) return null;

                    const isHighlighted = traversal.highlightedEdgeKeys.has(
                      edgeKey(edge.from, edge.to),
                    );
                    const domainDimmed =
                      domainFilter !== 'all' &&
                      fromN.domain !== domainFilter &&
                      toN.domain !== domainFilter;

                    return (
                      <path
                        key={edgeKey(edge.from, edge.to)}
                        d={buildEdgeBezierPath(fromN, toN)}
                        fill="none"
                        stroke={isHighlighted ? '#38BDF8' : 'rgba(148, 163, 184, 0.25)'}
                        strokeWidth={isHighlighted ? 2.4 : 1.2}
                        strokeDasharray={edge.relation === 'contrasts' ? '5 4' : undefined}
                        opacity={domainDimmed ? 0.1 : isHighlighted ? 0.95 : 0.3}
                        markerEnd={
                          isHighlighted ? 'url(#atlas-arrow-active)' : 'url(#atlas-arrow-muted)'
                        }
                      />
                    );
                  })}

                  {/* Layered Nodes */}
                  {positioned.map((node) => {
                    const domColor = DOMAIN_COLOR_MAP.get(node.domain) ?? '#38BDF8';
                    const isSelected = node.id === activeNode.id;
                    const isRelated = traversal.relatedNodeIds.has(node.id);
                    const isUp = traversal.upstreamIds.has(node.id);
                    const isDown = traversal.downstreamIds.has(node.id);

                    const matchesDomain = domainFilter === 'all' || node.domain === domainFilter;
                    const opacity = !matchesDomain ? 0.16 : isRelated ? 1 : 0.24;

                    return (
                      <g
                        key={node.id}
                        data-atlas-node="true"
                        opacity={opacity}
                        className="cursor-pointer"
                        onClick={() => setSelectedAtlasNodeId(node.id)}
                      >
                        <rect
                          x={node.x}
                          y={node.y}
                          width={node.width}
                          height={node.height}
                          rx={12}
                          fill={isSelected ? '#1E2B42' : '#131A26'}
                          stroke={isSelected ? '#38BDF8' : isRelated ? domColor : 'rgba(148,163,184,0.28)'}
                          strokeWidth={isSelected ? 2.6 : 1.4}
                        />
                        {/* Domain accent left bar */}
                        <rect
                          x={node.x}
                          y={node.y + 8}
                          width={4.5}
                          height={node.height - 16}
                          rx={2}
                          fill={domColor}
                        />
                        <text
                          x={node.x + 14}
                          y={node.y + 26}
                          fill="#F8FAFC"
                          fontSize={12.5}
                          fontWeight={700}
                        >
                          {node.titleZh}
                        </text>
                        <text
                          x={node.x + 14}
                          y={node.y + 44}
                          fill="#94A3B8"
                          fontSize={10}
                          fontWeight={500}
                        >
                          {node.titleEn.length > 26
                            ? `${node.titleEn.slice(0, 25)}…`
                            : node.titleEn}
                        </text>
                        {(isUp || isDown) && (
                          <text
                            x={node.x + node.width - 10}
                            y={node.y + 16}
                            textAnchor="end"
                            fill={isUp ? '#F59E0B' : '#34D399'}
                            fontSize={9}
                            fontWeight={700}
                          >
                            {isUp ? '前置' : '延伸'}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
          ) : (
            /* Mobile-friendly Domain Grouped List View */
            <div className="p-4 space-y-4 max-h-[620px] overflow-y-auto">
              {ATLAS_DOMAINS.filter((d) => domainFilter === 'all' || d.id === domainFilter).map(
                (dom) => {
                  const domNodes = ATLAS_NODES.filter((n) => n.domain === dom.id);
                  return (
                    <div key={dom.id} className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: dom.color }}
                        />
                        <span>
                          {dom.nameZh} · {dom.nameEn}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {domNodes.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setSelectedAtlasNodeId(n.id)}
                            className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                              n.id === activeNode.id
                                ? 'bg-sky-500/18 border-sky-400/55 text-white'
                                : 'bg-[#131A26] border-slate-700/50 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <div className="text-sm font-bold">{n.titleZh}</div>
                            <div className="text-[11px] text-slate-400">{n.titleEn}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>

        {/* Right 4 cols: Selected Node Intelligence Drawer */}
        <aside className="xl:col-span-4 min-w-0 rounded-2xl border border-slate-700/45 bg-[#131A26] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1"
                  style={{
                    color: DOMAIN_COLOR_MAP.get(activeNode.domain),
                    borderColor: `${DOMAIN_COLOR_MAP.get(activeNode.domain)}66`,
                    backgroundColor: `${DOMAIN_COLOR_MAP.get(activeNode.domain)}18`,
                  }}
                >
                  {ATLAS_DOMAINS.find((d) => d.id === activeNode.domain)?.nameZh} · Tier {activeNode.tier}
                </span>
                <h2 className="text-lg font-extrabold text-white">{activeNode.titleZh}</h2>
                <p className="text-xs text-sky-300 font-medium">{activeNode.titleEn}</p>
              </div>
              <button
                type="button"
                title={isBookmarked ? '取消收藏' : '收藏到个人书签'}
                onClick={() =>
                  toggleBookmark({
                    kind: 'atlas-node',
                    targetId: activeNode.id,
                    titleZh: activeNode.titleZh,
                    subtitleEn: activeNode.titleEn,
                    deepLink: { space: 'atlas', atlasTab: 'graph', focusItemId: activeNode.id },
                  })
                }
                className={`p-2 rounded-lg border transition cursor-pointer shrink-0 ${
                  isBookmarked
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                    : 'bg-[#0B0F17] text-slate-400 border-slate-700/60 hover:text-amber-300'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeNode.briefZh}</p>

            {/* Formula & Key Insights */}
            <div className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-3 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-300">核心公式与乐理洞见</div>
              <ul className="space-y-1 text-xs text-slate-300">
                {activeNode.formulaOrKeyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Common Pitfall */}
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100 leading-relaxed">
                <span className="font-bold">易混点提示：</span>
                {activeNode.commonPitfallZh}
              </div>
            </div>

            {/* Interactive Click-to-Play Mini Fretboard Preview */}
            <div className="rounded-xl bg-[#0B0F17] border border-slate-700/50 p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span>迷你互动指板预览（可直接点击发声）</span>
                <span className="font-mono text-sky-300">{miniPreview.tuning.name}</span>
              </div>
              <FretboardSVG
                tuning={miniPreview.tuning}
                fretCount={22}
                labelMode="interval"
                nodes={miniPreview.nodes}
                compact
                interactive
                onNoteClick={(node) => {
                  void guitarSynth.playNote(node.note.midi);
                }}
              />
            </div>

            {/* Upstream / Downstream Quick Jump */}
            <div className="space-y-2 text-xs">
              {traversal.upstreamIds.size > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] text-amber-300 font-semibold mr-1">上游前置：</span>
                  {Array.from(traversal.upstreamIds).map((id) => {
                    const n = posMap.get(id);
                    if (!n) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedAtlasNodeId(id)}
                        className="px-2 py-0.5 rounded bg-[#0B0F17] hover:bg-amber-500/20 text-slate-300 hover:text-amber-200 border border-slate-700/60 text-[11px] cursor-pointer"
                      >
                        {n.titleZh}
                      </button>
                    );
                  })}
                </div>
              )}
              {traversal.downstreamIds.size > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] text-emerald-300 font-semibold mr-1">下游延伸：</span>
                  {Array.from(traversal.downstreamIds).map((id) => {
                    const n = posMap.get(id);
                    if (!n) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedAtlasNodeId(id)}
                        className="px-2 py-0.5 rounded bg-[#0B0F17] hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-200 border border-slate-700/60 text-[11px] cursor-pointer"
                      >
                        {n.titleZh}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {/* Three-Way Reverse Links: Lessons & Module G Encyclopedia Topics */}
            {(() => {
              const linkedLessons = LESSONS.filter((l) =>
                l.relatedAtlasNodeIds.includes(activeNode.id),
              );
              const linkedTopics = THEORY_TOPICS.filter((t) =>
                t.relatedAtlasNodeIds.includes(activeNode.id),
              );
              if (linkedLessons.length === 0 && linkedTopics.length === 0) return null;
              return (
                <div className="space-y-1.5 pt-1 border-t border-slate-800/80 text-xs">
                  {linkedLessons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-sky-300 font-semibold mr-1 inline-flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> 关联课程：
                      </span>
                      {linkedLessons.slice(0, 3).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() =>
                            openDeepLink({ space: 'learning', learningTab: 'path', lessonId: l.id })
                          }
                          className="px-2 py-0.5 rounded bg-[#0B0F17] hover:bg-sky-500/20 text-sky-200 border border-slate-700/60 text-[11px] cursor-pointer"
                        >
                          {l.level} · {l.titleZh}
                        </button>
                      ))}
                    </div>
                  )}
                  {linkedTopics.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-purple-300 font-semibold mr-1 inline-flex items-center gap-1">
                        <Layers className="w-3 h-3" /> 进阶百科：
                      </span>
                      {linkedTopics.slice(0, 3).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            openDeepLink({ space: 'atlas', atlasTab: 'encyclopedia', topicId: t.id })
                          }
                          className="px-2 py-0.5 rounded bg-[#0B0F17] hover:bg-purple-500/20 text-purple-200 border border-slate-700/60 text-[11px] cursor-pointer"
                        >
                          {t.titleZh}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* One-Click Workbench Deep Link */}
          <button
            type="button"
            onClick={() => openDeepLink(activeNode.workbenchLink)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition shadow-lg shadow-sky-500/20 cursor-pointer"
          >
            <span>在乐理工作台中演练此专题</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
