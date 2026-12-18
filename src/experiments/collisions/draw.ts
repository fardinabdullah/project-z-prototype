import type { DragInput, Params, Point, Scene, Viewport } from '../../core/types';
import { formatNumber, t } from '../../i18n';
import { arrow } from '../../ui/canvas';
import { colors, fonts } from '../../ui/theme';
import { NONE } from '../shared/params';
import { CART, HALF_TRACK, kineticEnergy, momentum } from './physics';

const CART_COLORS = [colors.brass, colors.velocity] as const;
const BODY = 26;

function geometry(view: Viewport) {
  const scale = (view.width - 32) / (2 * HALF_TRACK);
  return {
    scale,
    track: view.height - 34,
    toX: (x: number) => view.width / 2 + x * scale,
    /** Pixels of arrow per m/s. */
    arrowScale: scale * 0.25,
  };
}

/** Height of the load on a cart, which shows its mass. */
const loadHeight = (mass: number) => 4 + 7 * mass;

export function grab(point: Point, view: Viewport, scene: Scene): string | null {
  const { toX, track, scale } = geometry(view);
  if (point.y < track - 110 || point.y > track + 16) return null;
  const reach = Math.max(26, (CART * scale) / 2 + 6);
  const distance = [0, 1].map((i) => Math.abs(point.x - toX(scene.state[i]!))) as [number, number];
  const nearest = distance[0] <= distance[1] ? 0 : 1;
  if (distance[nearest] > reach) return null;
  return nearest === 0 ? 'vA' : 'vB';
}

/** Pull a cart sideways to change its velocity. */
export function drag({ handle, from, point, view, params }: DragInput): Params {
  const change = (point.x - from.x) / geometry(view).arrowScale;
  return { [handle]: Math.round((params[handle]! + change) * 10) / 10 };
}

export function draw(ctx: CanvasRenderingContext2D, view: Viewport, scene: Scene): void {
  const { state, params } = scene;
  const [xA, xB, vA, vB, impactAt] = state as [number, number, number, number, number];
  const { scale, track, toX, arrowScale } = geometry(view);

  drawBars(ctx, view, params, impactAt === NONE ? null : [vA, vB]);

  // Track, marked every half metre.
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(toX(-HALF_TRACK), track);
  ctx.lineTo(toX(HALF_TRACK), track);
  ctx.stroke();
  ctx.font = `500 11px ${fonts.mono}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  for (let x = -HALF_TRACK; x <= HALF_TRACK; x += 0.5) {
    const major = Number.isInteger(x);
    ctx.strokeStyle = major ? colors.muted : colors.line;
    ctx.beginPath();
    ctx.moveTo(toX(x), track);
    ctx.lineTo(toX(x), track + (major ? 7 : 4));
    ctx.stroke();
    if (major && Math.abs(x) < HALF_TRACK) {
      ctx.fillStyle = colors.muted;
      ctx.fillText(`${formatNumber(x, 0)} m`, toX(x), track + 12);
    }
  }

  const carts = [
    { name: 'A', x: xA, v: vA, mass: params.massA! },
    { name: 'B', x: xB, v: vB, mass: params.massB! },
  ];
  carts.forEach(({ name, x, v, mass }, i) => {
    const color = CART_COLORS[i]!;
    const width = CART * scale;
    const middle = toX(x);
    const left = middle - width / 2;
    const top = track - 8 - BODY;
    const load = loadHeight(mass);

    ctx.fillStyle = colors.muted;
    for (const wheel of [left + width * 0.25, left + width * 0.75]) {
      ctx.beginPath();
      ctx.arc(wheel, track - 5, 5, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.fillRect(left, top, width, BODY);
    ctx.globalAlpha = 0.45;
    ctx.fillRect(left + width * 0.2, top - load, width * 0.6, load);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#080d16';
    ctx.font = `600 14px ${fonts.sans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, middle, top + BODY / 2);

    const arrowY = top - load - 12;
    arrow(ctx, { x: middle, y: arrowY }, { x: middle + v * arrowScale, y: arrowY }, color, 3);
    ctx.font = `500 12px ${fonts.mono}`;
    ctx.fillStyle = colors.ink;
    ctx.textBaseline = 'bottom';
    // Two carts in contact would overlap their labels, so push them apart.
    const crowded = toX(xB) - toX(xA) < 84;
    const shift = crowded ? (i === 0 ? -1 : 1) * (42 - (toX(xB) - toX(xA)) / 2) : 0;
    ctx.fillText(`${formatNumber(v, 2)} m/s`, middle + shift, arrowY - 6);
  });
}

/** Momentum and kinetic energy, before and after, split by cart. */
function drawBars(
  ctx: CanvasRenderingContext2D,
  view: Viewport,
  p: Params,
  after: [number, number] | null,
): void {
  const before: [number, number] = [p.vA!, p.vB!];
  const left = 66;
  const size = Math.min(1.6, Math.max(1, view.height / 360)); // use the room on big screens
  const half = 6 * size;
  const width = view.width - left - 104;
  const rows = [
    { label: t('collisions.before'), v: before },
    { label: t('collisions.after'), v: after },
  ];

  const quantities = [
    {
      title: t('collisions.momentum'),
      unit: 'kg·m/s',
      parts: ([a, b]: [number, number]) => [p.massA! * a, p.massB! * b] as const,
      total: ([a, b]: [number, number]) => momentum(a, b, p),
      signed: true,
    },
    {
      title: t('collisions.energy'),
      unit: 'J',
      parts: ([a, b]: [number, number]) =>
        [0.5 * p.massA! * a ** 2, 0.5 * p.massB! * b ** 2] as const,
      total: ([a, b]: [number, number]) => kineticEnergy(a, b, p),
      signed: false,
    },
  ];

  quantities.forEach((q, i) => {
    const top = 12 + i * 58 * size;
    // Scale to the largest bar end in either row, so the rows can be compared.
    const ends = rows.flatMap(({ v }) => (v ? [q.parts(v)[0], q.total(v)] : []));
    const largest = Math.max(...ends.map(Math.abs), 1e-6);
    const zero = q.signed ? left + width / 2 : left;
    const unit = (q.signed ? width / 2 : width) / largest;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `600 12px ${fonts.sans}`;
    ctx.fillStyle = colors.ink;
    ctx.fillText(q.title, 16, top);

    rows.forEach(({ label, v }, r) => {
      const y = top + 18 + r * 17 * size;
      ctx.font = `400 12px ${fonts.sans}`;
      ctx.fillStyle = colors.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 16, y + half);
      ctx.fillStyle = colors.faint;
      ctx.fillRect(left, y, width, 2 * half);
      if (!v) return;
      // B's bar starts where A's ends, so opposite momenta visibly cancel.
      const [a, b] = q.parts(v);
      ctx.fillStyle = CART_COLORS[0];
      ctx.fillRect(zero, y, a * unit, half);
      ctx.fillStyle = CART_COLORS[1];
      ctx.fillRect(zero + a * unit, y + half, b * unit, half);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(zero + (a + b) * unit - 1, y - 2, 2, 2 * half + 4);
      ctx.font = `500 11px ${fonts.mono}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${formatNumber(q.total(v), 2)} ${q.unit}`, view.width - 12, y + half);
    });
  });
}
