import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { ArchitectureNode, Project } from '../data/content';
import { SPRINGS } from '../lib/motion';

const TONE_COLORS: Record<ArchitectureNode['tone'], { bg: string; fg: string }> = {
  paper: { bg: '#fffdf6', fg: '#16130e' },
  red: { bg: '#e8491d', fg: '#ffffff' },
  blue: { bg: '#2b4bff', fg: '#ffffff' },
  yellow: { bg: '#ffc531', fg: '#16130e' },
  ink: { bg: '#16130e', fg: '#f4efe4' },
};

/**
 * Interactive hand-crafted editorial SVG architecture diagram.
 * Click or focus any node to highlight its connected data flow and inspect its role.
 */
export default function ArchitectureDiagram({ project }: { project: Project }) {
  const { nodes, edges, caption } = project.architecture;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const count = nodes.length;
  const nodeW = 156;
  const nodeH = 74;
  const gapX = 48;
  const padX = 28;
  const padY = 34;

  const isTwoRow = count > 4;
  const topCount = isTwoRow ? 3 : count;
  const cols = isTwoRow ? 3 : count;
  const svgW = padX * 2 + cols * nodeW + (cols - 1) * gapX;
  const svgH = isTwoRow ? padY * 2 + nodeH * 2 + 78 : padY * 2 + nodeH + 34;

  const positions = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    if (!isTwoRow || i < topCount) {
      positions.set(n.id, {
        x: padX + i * (nodeW + gapX),
        y: padY,
      });
    } else {
      const rowIdx = i - topCount;
      const bottomCount = count - topCount;
      const bottomRowW = bottomCount * nodeW + (bottomCount - 1) * gapX;
      const startX = (svgW - bottomRowW) / 2;
      positions.set(n.id, {
        x: startX + rowIdx * (nodeW + gapX),
        y: padY + nodeH + 78,
      });
    }
  });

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
        <span>Click any component node to inspect its connections</span>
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
          role="img"
          aria-label={`${project.title} system architecture: ${caption}`}
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#16130e" />
            </marker>
          </defs>

          <pattern id={`dots-${project.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="rgba(22,19,14,0.16)" />
          </pattern>
          <rect x="0" y="0" width={svgW} height={svgH} fill={`url(#dots-${project.id})`} />

          {/* Edges */}
          {edges.map((e, idx) => {
            const a = positions.get(e.from);
            const b = positions.get(e.to);
            if (!a || !b) return null;
            const isConnected = !selectedId || e.from === selectedId || e.to === selectedId;
            const isHighlighted = Boolean(selectedId) && isConnected;
            const ax = a.x + nodeW / 2;
            const ay = a.y + nodeH / 2;
            const bx = b.x + nodeW / 2;
            const by = b.y + nodeH / 2;
            const dx = bx - ax;
            const dy = by - ay;
            let x1 = ax;
            let y1 = ay;
            let x2 = bx;
            let y2 = by;

            if (Math.abs(dx) >= Math.abs(dy)) {
              x1 = dx > 0 ? a.x + nodeW : a.x;
              x2 = dx > 0 ? b.x - 4 : b.x + nodeW + 4;
              y1 = ay;
              y2 = by;
            } else {
              y1 = dy > 0 ? a.y + nodeH : a.y;
              y2 = dy > 0 ? b.y - 4 : b.y + nodeH + 4;
              x1 = ax;
              x2 = bx;
            }

            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const isReturn = e.label === 'Feedback';

            return (
              <g
                key={`${e.from}-${e.to}-${idx}`}
                opacity={isConnected ? 1 : 0.2}
                style={{ transition: 'opacity 180ms ease' }}
              >
                {isReturn ? (
                  <path
                    d={`M ${ax} ${a.y + nodeH} L ${ax} ${svgH - 16} L ${bx} ${svgH - 16} L ${bx} ${b.y + nodeH + 4}`}
                    fill="none"
                    stroke={isHighlighted ? '#2b4bff' : '#16130e'}
                    strokeWidth={isHighlighted ? 3 : 2.2}
                    strokeDasharray="6 5"
                    className={isHighlighted ? 'arch-edge-flow' : undefined}
                    markerEnd={`url(#${markerId})`}
                  />
                ) : (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isHighlighted ? '#2b4bff' : '#16130e'}
                    strokeWidth={isHighlighted ? 3 : 2.2}
                    strokeDasharray={isHighlighted ? '7 5' : undefined}
                    className={isHighlighted ? 'arch-edge-flow' : undefined}
                    markerEnd={`url(#${markerId})`}
                  />
                )}
                {e.label && (
                  <g transform={`translate(${isReturn ? (ax + bx) / 2 : mx}, ${isReturn ? svgH - 16 : my})`}>
                    <rect
                      x={-(e.label.length * 3.6 + 7)}
                      y="-10"
                      width={e.label.length * 7.2 + 14}
                      height="18"
                      rx="3"
                      fill="#f4efe4"
                      stroke={isHighlighted ? '#2b4bff' : '#16130e'}
                      strokeWidth="1.2"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      fontFamily='"IBM Plex Mono", ui-monospace, monospace'
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#16130e"
                    >
                      {e.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Interactive nodes */}
          {nodes.map((n) => {
            const p = positions.get(n.id);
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
                opacity={isDimmed ? 0.35 : 1}
                onClick={toggle}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    toggle();
                  }
                }}
              >
                <rect x={isActive ? 7 : 5} y={isActive ? 7 : 5} width={nodeW} height={nodeH} fill="#16130e" />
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
                  y="31"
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
                  y="51"
                  textAnchor="middle"
                  fontFamily='"IBM Plex Mono", ui-monospace, monospace'
                  fontSize="10"
                  fontWeight="500"
                  fill={colors.fg}
                  opacity="0.88"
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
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
