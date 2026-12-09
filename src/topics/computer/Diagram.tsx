import { t } from '../../i18n';
import type { EdgeId, NodeId, Stage } from './keystroke';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Layout {
  width: number;
  height: number;
  nodes: Record<NodeId, Box>;
}

const W = 150;
const H = 72;

/** Wide screens read left to right; phones read in a zigzag down the page. */
const LAYOUTS: Record<'wide' | 'narrow', Layout> = {
  wide: {
    width: 1000,
    height: 262,
    nodes: {
      keyboard: { x: 10, y: 95, w: W, h: H },
      usb: { x: 215, y: 95, w: W, h: H },
      cpu: { x: 425, y: 8, w: W, h: H },
      ram: { x: 425, y: 182, w: W, h: H },
      gpu: { x: 635, y: 95, w: W, h: H },
      monitor: { x: 840, y: 77, w: W, h: 108 },
    },
  },
  narrow: {
    width: 360,
    height: 430,
    nodes: {
      keyboard: { x: 8, y: 10, w: W, h: H },
      usb: { x: 202, y: 10, w: W, h: H },
      cpu: { x: 8, y: 170, w: W, h: H },
      ram: { x: 202, y: 170, w: W, h: H },
      gpu: { x: 8, y: 330, w: W, h: H },
      monitor: { x: 202, y: 312, w: W, h: 108 },
    },
  },
};

const EDGES: Record<EdgeId, [NodeId, NodeId]> = {
  cable: ['keyboard', 'usb'],
  dma: ['usb', 'ram'],
  irq: ['usb', 'cpu'],
  membus: ['cpu', 'ram'],
  draw: ['cpu', 'gpu'],
  hdmi: ['gpu', 'monitor'],
};

const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** Where the line from one box's centre towards a point leaves the box. */
function exit(b: Box, toward: { x: number; y: number }, gap = 4) {
  const c = center(b);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  const scale = Math.min((b.w / 2 + gap) / Math.abs(dx || 1e-9), (b.h / 2 + gap) / Math.abs(dy || 1e-9));
  return { x: c.x + dx * scale, y: c.y + dy * scale };
}

function edgePath(layout: Layout, edge: EdgeId) {
  const [from, to] = EDGES[edge];
  const a = layout.nodes[from];
  const b = layout.nodes[to];
  const start = exit(a, center(b));
  const end = exit(b, center(a));
  return `M${start.x.toFixed(1)},${start.y.toFixed(1)} L${end.x.toFixed(1)},${end.y.toFixed(1)}`;
}

interface DiagramProps {
  stage: Stage;
  narrow: boolean;
  /** Text shown on the monitor. */
  screen: string;
  /** How long the packet takes to cross a connection, in seconds. */
  travel: number;
  still: boolean;
}

export function Diagram({ stage, narrow, screen, travel, still }: DiagramProps) {
  const layout = LAYOUTS[narrow ? 'narrow' : 'wide'];
  const active = new Set<NodeId>(stage.nodes);
  const monitor = layout.nodes.monitor;

  return (
    <svg
      className="diagram"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={t('computer.diagramLabel')}
    >
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrowhead" />
        </marker>
      </defs>
      {(Object.keys(EDGES) as EdgeId[]).map((edge) => (
        <path
          key={edge}
          d={edgePath(layout, edge)}
          className={edge === stage.edge ? 'edge on' : 'edge'}
          markerEnd="url(#arrow)"
          markerStart={edge === 'membus' ? 'url(#arrow)' : undefined}
        />
      ))}
      {(Object.keys(layout.nodes) as NodeId[]).map((id) => {
        const b = layout.nodes[id];
        return (
          <g key={id} className={active.has(id) ? 'node on' : 'node'}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} />
            <text x={b.x + b.w / 2} y={b.y + 28} className="node-name">
              {t(`computer.node.${id}`)}
            </text>
            <text x={b.x + b.w / 2} y={b.y + 50} className="node-role">
              {t(`computer.role.${id}`)}
            </text>
          </g>
        );
      })}
      <rect
        x={monitor.x + 12}
        y={monitor.y + 62}
        width={monitor.w - 24}
        height={30}
        rx={3}
        className="screen"
      />
      <text x={monitor.x + 20} y={monitor.y + 83} className="screen-text">
        {screen.slice(-9)}
        <tspan className="caret">▏</tspan>
      </text>
      {stage.edge &&
        (still ? (
          <circle r={7} className="packet" cx={0} cy={0} transform={midpoint(edgePath(layout, stage.edge))} />
        ) : (
          // The key forces a fresh animation when the step changes.
          <circle key={stage.id} r={7} className="packet">
            <animateMotion dur={`${travel}s`} repeatCount="indefinite" path={edgePath(layout, stage.edge)} />
          </circle>
        ))}
    </svg>
  );
}

function midpoint(path: string) {
  const [x1, y1, x2, y2] = path.match(/-?[\d.]+/g)!.map(Number);
  return `translate(${(x1! + x2!) / 2} ${(y1! + y2!) / 2})`;
}
