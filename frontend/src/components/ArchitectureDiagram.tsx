import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { ArchitectureEdge, ArchitectureNode, Project } from '../data/content';
import { SPRINGS } from '../lib/motion';

const TONE_COLORS: Record<ArchitectureNode['tone'], { bg: string; fg: string }> = {
  paper: { bg: '#fffdf6', fg: '#16130e' },
  red: { bg: '#e8491d', fg: '#ffffff' },
  blue: { bg: '#2b4bff', fg: '#ffffff' },
  yellow: { bg: '#ffc531', fg: '#16130e' },
  ink: { bg: '#16130e', fg: '#f4efe4' },
};

export interface DiagramBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EdgeRoute {
  key: string;
  edge: ArchitectureEdge;
  pathD: string;
  labelX: number;
  labelY: number;
  isReturn: boolean;
}

export interface DiagramLayout {
  svgW: number;
  svgH: number;
  nodeW: number;
  nodeH: number;
  boxes: Map<string, DiagramBox>;
}

/** Checks if a straight same-row edge between two nodes would pass through an intermediate node. */
function isSameRowSkip(
  a: DiagramBox,
  b: DiagramBox,
  boxes: Map<string, DiagramBox>,
): boolean {
  const acy = a.y + a.h / 2;
  const bcy = b.y + b.h / 2;
  if (Math.abs(acy - bcy) >= 10) return false;
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  for (const other of boxes.values()) {
    if (other.id === a.id || other.id === b.id) continue;
    const ocy = other.y + other.h / 2;
    if (Math.abs(ocy - acy) < 10 && other.x > minX && other.x < maxX) {
      return true;
    }
  }
  return false;
}

/**
 * Pure geometry calculator exported for automated overlap verification across all 6 projects.
 * Dynamically sizes node boxes based on label length and widens channels to hold edge labels cleanly.
 */
export function computeDiagramLayout(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
): DiagramLayout {
  const longestTitle = Math.max(10, ...nodes.map((n) => n.label.length));
  const longestSub = Math.max(12, ...nodes.map((n) => n.sublabel.length));
  const longestEdge = Math.max(0, ...edges.map((e) => (e.label ? e.label.length : 0)));

  const nodeW = Math.max(168, Math.ceil(Math.max(longestTitle * 9.5 + 32, longestSub * 6.8 + 28)));
  const nodeH = 78;
  // Guarantee channel between horizontally adjacent nodes always fits the widest edge label + padding.
  const gapX = Math.max(88, Math.ceil(longestEdge * 7.2 + 44));
  const gapY = 104;
  const padX = 36;
  const hasReturnLoop = edges.some((e) => e.label === 'Feedback');
  const bottomPad = hasReturnLoop ? 64 : 36;

  const isTwoRow = nodes.length > 4;
  const topCount = isTwoRow ? 3 : nodes.length;
  const cols = isTwoRow ? 3 : Math.max(1, nodes.length);
  const svgW = padX * 2 + cols * nodeW + (cols - 1) * gapX;

  // Preliminary row placement at padY=0 to detect any same-row skip edges needing an overhead channel.
  const buildBoxes = (topY: number) => {
    const map = new Map<string, DiagramBox>();
    nodes.forEach((n, i) => {
      if (!isTwoRow || i < topCount) {
        map.set(n.id, {
          id: n.id,
          x: padX + i * (nodeW + gapX),
          y: topY,
          w: nodeW,
          h: nodeH,
        });
      } else {
        const rowIdx = i - topCount;
        const bottomCount = nodes.length - topCount;
        const bottomRowW = bottomCount * nodeW + (bottomCount - 1) * gapX;
        const startX = (svgW - bottomRowW) / 2;
        map.set(n.id, {
          id: n.id,
          x: startX + rowIdx * (nodeW + gapX),
          y: topY + nodeH + gapY,
          w: nodeW,
          h: nodeH,
        });
      }
    });
    return map;
  };

  const probe = buildBoxes(0);
  const hasSkipEdge = edges.some((e) => {
    const a = probe.get(e.from);
    const b = probe.get(e.to);
    return a && b ? isSameRowSkip(a, b, probe) : false;
  });

  const padY = hasSkipEdge ? 72 : 36;
  const svgH = isTwoRow
    ? padY + nodeH + gapY + nodeH + bottomPad
    : padY + nodeH + bottomPad;

  const boxes = buildBoxes(padY);
  return { svgW, svgH, nodeW, nodeH, boxes };
}

/** Shared orthogonal edge router used by both rendering and automated geometry checks. */
export function computeEdgeRoutes(
  edges: ArchitectureEdge[],
  boxes: Map<string, DiagramBox>,
): EdgeRoute[] {
  const routes: EdgeRoute[] = [];
  edges.forEach((e, idx) => {
    const a = boxes.get(e.from);
    const b = boxes.get(e.to);
    if (!a || !b) return;

    const acx = a.x + a.w / 2;
    const acy = a.y + a.h / 2;
    const bcx = b.x + b.w / 2;
    const bcy = b.y + b.h / 2;
    const sameRow = Math.abs(acy - bcy) < 10;
    const isReturn = e.label === 'Feedback';

    let pathD = '';
    let labelX = (acx + bcx) / 2;
    let labelY = (acy + bcy) / 2;

    if (isReturn) {
      const loopY = Math.max(a.y + a.h, b.y + b.h) + 34;
      pathD = `M ${acx} ${a.y + a.h} L ${acx} ${loopY} L ${bcx} ${loopY} L ${bcx} ${b.y + b.h + 4}`;
      labelX = (acx + bcx) / 2;
      labelY = loopY;
    } else if (sameRow && isSameRowSkip(a, b, boxes)) {
      // Route non-adjacent same-row edges cleanly through the overhead channel above skipped nodes.
      const archY = Math.min(a.y, b.y) - 34;
      pathD = `M ${acx} ${a.y} L ${acx} ${archY} L ${bcx} ${archY} L ${bcx} ${b.y - 4}`;
      labelX = (acx + bcx) / 2;
      labelY = archY;
    } else if (sameRow) {
      const goRight = bcx > acx;
      const x1 = goRight ? a.x + a.w : a.x;
      const x2 = goRight ? b.x - 4 : b.x + b.w + 4;
      pathD = `M ${x1} ${acy} L ${x2} ${bcy}`;
      labelX = (x1 + x2) / 2;
      labelY = acy - 16;
    } else {
      // Cross-row orthogonal routing through the open horizontal channel between rows.
      const goDown = bcy > acy;
      const startY = goDown ? a.y + a.h : a.y;
      const endY = goDown ? b.y - 4 : b.y + b.h + 4;
      const midY = (startY + endY) / 2;
      pathD = `M ${acx} ${startY} L ${acx} ${midY} L ${bcx} ${midY} L ${bcx} ${endY}`;
      labelX = (acx + bcx) / 2;
      labelY = midY;
    }

    routes.push({
      key: `${e.from}-${e.to}-${idx}`,
      edge: e,
      pathD,
      labelX,
      labelY,
      isReturn,
    });
  });
  return routes;
}

/**
 * Interactive orthogonal SVG architecture diagram.
 * Prevents edge labels and connectors from intersecting node boxes across all 6 project topologies.
 */
export default function ArchitectureDiagram({ project }: { project: Project }) {
  const { nodes, edges, caption } = project.architecture;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { svgW, svgH, nodeW, nodeH, boxes } = computeDiagramLayout(nodes, edges);
  const edgeRoutes = computeEdgeRoutes(edges, boxes);

  const markerId = `arrow-${project.id}`;
  const activeNode = selectedId ? nodes.find((n) => n.id === selectedId) : undefined;
  const relatedIds = new Set<string>();
  if (selectedId) {
    relatedIds.add(selectedId);
    for (const e of edges) {
      if (e.from === selectedId) relatedIds.add(e.to);
      if (e.to === selectedId) relatedIds.add(e.from);
    }
  }

  const incoming = selectedId
    ? edges
        .filter((e) => e.to === selectedId)
        .map((e) => nodes.find((n) => n.id === e.from)?.label)
        .filter((v): v is string => Boolean(v))
    : [];
  const outgoing = selectedId
    ? edges
        .filter((e) => e.from === selectedId)
        .map((e) => nodes.find((n) => n.id === e.to)?.label)
        .filter((v): v is string => Boolean(v))
    : [];

  return (
    <figure className="arch-figure">
      <div className="arch-hint-bar">
        <span>Click or press Enter on any node to inspect its connections</span>
        {selectedId && (
          <button type="button" className="arch-clear-btn" onClick={() => setSelectedId(null)}>
            Clear selection
          </button>
        )}
      </div>

      <div className="arch-scroll">
        <svg
          className="arch-svg"
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ minWidth: `${Math.min(svgW, 760)}px` }}
          role="img"
          aria-label={`${project.title} system architecture: ${caption}`}
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#16130e" />
            </marker>
            <marker
              id={`${markerId}-active`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2b4bff" />
            </marker>
          </defs>

          <pattern id={`dots-${project.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="rgba(22,19,14,0.14)" />
          </pattern>
          <rect x="0" y="0" width={svgW} height={svgH} fill={`url(#dots-${project.id})`} />

          {/* Orthogonal Connectors (drawn behind nodes) */}
          {edgeRoutes.map(({ key, edge: e, pathD, labelX, labelY, isReturn }) => {
            const isConnected = !selectedId || e.from === selectedId || e.to === selectedId;
            const isHighlighted = Boolean(selectedId) && isConnected;
            const strokeColor = isHighlighted ? '#2b4bff' : '#16130e';
            const arrowUrl = `url(#${isHighlighted ? `${markerId}-active` : markerId})`;
            const labelText = e.label ?? '';
            const pillW = labelText.length * 6.9 + 16;

            return (
              <g
                key={key}
                opacity={isConnected ? 1 : 0.18}
                style={{ transition: 'opacity 180ms ease' }}
              >
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 3 : 2.2}
                  strokeDasharray={isReturn || isHighlighted ? '6 5' : undefined}
                  className={isHighlighted ? 'arch-edge-flow' : undefined}
                  markerEnd={arrowUrl}
                />
                {labelText && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-pillW / 2}
                      y="-10"
                      width={pillW}
                      height="20"
                      rx="3"
                      fill="#fffdf6"
                      stroke={strokeColor}
                      strokeWidth="1.4"
                    />
                    <text
                      textAnchor="middle"
                      y="3.5"
                      fontFamily='"IBM Plex Mono", ui-monospace, monospace'
                      fontSize="10"
                      fontWeight="600"
                      fill="#16130e"
                    >
                      {labelText}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Interactive nodes */}
          {nodes.map((n) => {
            const p = boxes.get(n.id);
            if (!p) return null;
            const colors = TONE_COLORS[n.tone];
            const isActive = selectedId === n.id;
            const isDimmed = Boolean(selectedId) && !relatedIds.has(n.id);
            const toggle = () => setSelectedId((curr) => (curr === n.id ? null : n.id));
            return (
              <g
                key={n.id}
                transform={`translate(${p.x}, ${p.y})`}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`${n.label} — ${n.sublabel}`}
                className="arch-node"
                opacity={isDimmed ? 0.3 : 1}
                onClick={toggle}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    toggle();
                  }
                }}
              >
                <rect x={isActive ? 6 : 4} y={isActive ? 6 : 4} width={nodeW} height={nodeH} fill="#16130e" />
                <rect
                  x="0"
                  y="0"
                  width={nodeW}
                  height={nodeH}
                  fill={colors.bg}
                  stroke={isActive ? '#2b4bff' : '#16130e'}
                  strokeWidth={isActive ? 3.2 : 2.2}
                />
                <text
                  x={nodeW / 2}
                  y="33"
                  textAnchor="middle"
                  fontFamily='"Bricolage Grotesque", Arial, sans-serif'
                  fontSize="14.5"
                  fontWeight="800"
                  fill={colors.fg}
                >
                  {n.label}
                </text>
                <text
                  x={nodeW / 2}
                  y="54"
                  textAnchor="middle"
                  fontFamily='"IBM Plex Mono", ui-monospace, monospace'
                  fontSize="10.5"
                  fontWeight="500"
                  fill={colors.fg}
                  opacity="0.9"
                >
                  {n.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <AnimatePresence mode="wait">
        {activeNode && (
          <motion.div
            key={activeNode.id}
            className="arch-detail"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={SPRINGS.crisp}
          >
            <strong>{activeNode.label}</strong> ({activeNode.sublabel})
            {incoming.length > 0 && <span> · Receives from: {incoming.join(', ')}</span>}
            {outgoing.length > 0 && <span> · Sends to: {outgoing.join(', ')}</span>}
          </motion.div>
        )}
      </AnimatePresence>

      <figcaption className="arch-caption">Fig. {project.num} — {caption}</figcaption>
    </figure>
  );
}
