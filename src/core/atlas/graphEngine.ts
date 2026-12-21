import type { AtlasEdge, AtlasNode } from '../../data/atlasGraph';

export interface PositionedAtlasNode extends AtlasNode {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AtlasValidationResult {
  valid: boolean;
  errors: string[];
}

export interface AtlasTraversalResult {
  selectedId: string;
  upstreamIds: Set<string>;
  downstreamIds: Set<string>;
  relatedNodeIds: Set<string>;
  highlightedEdgeKeys: Set<string>;
}

export const NODE_WIDTH = 198;
export const NODE_HEIGHT = 62;
export const TIER_GAP_X = 264;
export const LANE_GAP_Y = 98;
export const CANVAS_PAD_X = 48;
export const CANVAS_PAD_Y = 48;

export function edgeKey(from: string, to: string): string {
  return `${from}->${to}`;
}

/**
 * Deterministic layered DAG layout:
 * - Horizontal axis strictly maps tier (0..4) left-to-right.
 * - Vertical axis centers each tier's lanes cleanly so zero nodes ever overlap.
 */
export function computeAtlasLayout(nodes: readonly AtlasNode[]): {
  positioned: PositionedAtlasNode[];
  width: number;
  height: number;
} {
  const maxLanesInAnyTier = Math.max(
    1,
    ...([0, 1, 2, 3, 4] as const).map(
      (tier) => nodes.filter((n) => n.tier === tier).length,
    ),
  );

  const totalHeight =
    CANVAS_PAD_Y * 2 + (maxLanesInAnyTier - 1) * LANE_GAP_Y + NODE_HEIGHT;
  const totalWidth = CANVAS_PAD_X * 2 + 4 * TIER_GAP_X + NODE_WIDTH;

  const positioned: PositionedAtlasNode[] = [];
  for (const tier of [0, 1, 2, 3, 4] as const) {
    const colNodes = nodes
      .filter((n) => n.tier === tier)
      .sort((a, b) => a.lane - b.lane);
    const colSpan = (colNodes.length - 1) * LANE_GAP_Y + NODE_HEIGHT;
    const startY = (totalHeight - colSpan) / 2;

    colNodes.forEach((node, idx) => {
      positioned.push({
        ...node,
        x: CANVAS_PAD_X + tier * TIER_GAP_X,
        y: startY + idx * LANE_GAP_Y,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      });
    });
  }

  return { positioned, width: totalWidth, height: totalHeight };
}

/**
 * Compute smooth cubic Bezier SVG path connecting upstream right edge to downstream left edge.
 */
export function buildEdgeBezierPath(
  fromNode: PositionedAtlasNode,
  toNode: PositionedAtlasNode,
): string {
  const x1 = fromNode.x + fromNode.width;
  const y1 = fromNode.y + fromNode.height / 2;
  const x2 = toNode.x;
  const y2 = toNode.y + toNode.height / 2;
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

/**
 * Forward & backward BFS traversal from a selected node to highlight its entire
 * upstream prerequisite tree and downstream application tree.
 */
export function traverseAtlasRelationships(
  selectedId: string,
  edges: readonly AtlasEdge[],
): AtlasTraversalResult {
  const upstreamIds = new Set<string>();
  const downstreamIds = new Set<string>();
  const highlightedEdgeKeys = new Set<string>();

  // Upstream BFS (prerequisites / parents)
  const upQueue: string[] = [selectedId];
  const upVisited = new Set<string>([selectedId]);
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!;
    for (const e of edges) {
      if (e.to === cur) {
        highlightedEdgeKeys.add(edgeKey(e.from, e.to));
        upstreamIds.add(e.from);
        if (!upVisited.has(e.from)) {
          upVisited.add(e.from);
          upQueue.push(e.from);
        }
      }
    }
  }

  // Downstream BFS (derivatives / applications)
  const downQueue: string[] = [selectedId];
  const downVisited = new Set<string>([selectedId]);
  while (downQueue.length > 0) {
    const cur = downQueue.shift()!;
    for (const e of edges) {
      if (e.from === cur) {
        highlightedEdgeKeys.add(edgeKey(e.from, e.to));
        downstreamIds.add(e.to);
        if (!downVisited.has(e.to)) {
          downVisited.add(e.to);
          downQueue.push(e.to);
        }
      }
    }
  }

  const relatedNodeIds = new Set<string>([selectedId, ...upstreamIds, ...downstreamIds]);

  return {
    selectedId,
    upstreamIds,
    downstreamIds,
    relatedNodeIds,
    highlightedEdgeKeys,
  };
}

/**
 * Strict integrity & DAG validator used by automated unit tests.
 */
export function validateAtlasGraph(
  nodes: readonly AtlasNode[],
  edges: readonly AtlasEdge[],
): AtlasValidationResult {
  const errors: string[] = [];
  const nodeMap = new Map<string, AtlasNode>();
  const slotSet = new Set<string>();

  for (const n of nodes) {
    if (nodeMap.has(n.id)) {
      errors.push(`Duplicate node id: ${n.id}`);
    }
    nodeMap.set(n.id, n);

    const slot = `${n.tier}:${n.lane}`;
    if (slotSet.has(slot)) {
      errors.push(`Overlapping grid slot (${slot}) for node ${n.id}`);
    }
    slotSet.add(slot);
  }

  for (const e of edges) {
    if (!nodeMap.has(e.from)) {
      errors.push(`Edge references missing source node: ${e.from}`);
    }
    if (!nodeMap.has(e.to)) {
      errors.push(`Edge references missing target node: ${e.to}`);
    }
    if (e.from === e.to) {
      errors.push(`Self-loop detected on node: ${e.from}`);
    }
  }

  // Kahn's topological sort cycle check
  const inDegree = new Map<string, number>();
  for (const n of nodes) inDegree.set(n.id, 0);
  for (const e of edges) {
    if (nodeMap.has(e.to)) {
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  }
  const queue = nodes.filter((n) => (inDegree.get(n.id) ?? 0) === 0).map((n) => n.id);
  let visitedCount = 0;
  while (queue.length > 0) {
    const id = queue.shift()!;
    visitedCount++;
    for (const e of edges) {
      if (e.from === id && nodeMap.has(e.to)) {
        const nextDeg = (inDegree.get(e.to) ?? 1) - 1;
        inDegree.set(e.to, nextDeg);
        if (nextDeg === 0) queue.push(e.to);
      }
    }
  }
  if (visitedCount !== nodes.length) {
    errors.push(`Cycle detected in Atlas DAG (visited ${visitedCount}/${nodes.length})`);
  }

  return { valid: errors.length === 0, errors };
}
