import { HISTORY_SECONDS, type Simulation } from '../../core/simulation';
import type { MotionSample, Viewport } from '../../core/types';
import { formatNumber, t } from '../../i18n';
import { colors, fonts } from '../../ui/theme';

type Quantity = 'x' | 'v' | 'a';

interface Panel {
  quantity: Quantity;
  color: string;
  /** The quantity that is this one's slope, drawn as a tangent in its colour. */
  slope?: { quantity: Quantity; color: string };
}

const PANELS: readonly Panel[] = [
  { quantity: 'x', color: colors.position, slope: { quantity: 'v', color: colors.velocity } },
  { quantity: 'v', color: colors.velocity, slope: { quantity: 'a', color: colors.acceleration } },
  { quantity: 'a', color: colors.acceleration },
];

const LEFT = 48;
const RIGHT = 12;
const BOTTOM = 34;
const TITLE = 24;
/** Empty room after "now", so the tangent line has somewhere to go. */
const LEAD = 0.1;

/** Round down to 1, 2 or 5 times a power of ten. */
function niceFloor(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([5, 2, 1].find((m) => m * power <= value) ?? 1) * power;
}

export function drawGraphs(
  ctx: CanvasRenderingContext2D,
  view: Viewport,
  sim: Simulation,
  slopes: boolean,
): void {
  const now = sim.current;
  const span = view.width < 480 ? 6 : HISTORY_SECONDS;
  const start = Math.max(0, now.t - span * (1 - LEAD));
  const width = view.width - LEFT - RIGHT;
  const toX = (time: number) => LEFT + ((time - start) / span) * width;
  const row = (view.height - BOTTOM) / PANELS.length;
  const limits = sim.experiment.graphLimits(sim.params);
  const visible = sim.history.filter((s) => s.t >= start - 0.05);

  ctx.font = `500 11px ${fonts.mono}`;
  ctx.lineWidth = 1;

  // Time grid, shared by all three panels.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let s = Math.ceil(start); s <= start + span; s++) {
    ctx.strokeStyle = colors.faint;
    ctx.beginPath();
    ctx.moveTo(toX(s), TITLE);
    ctx.lineTo(toX(s), view.height - BOTTOM);
    ctx.stroke();
    ctx.fillStyle = colors.muted;
    ctx.fillText(String(s), toX(s), view.height - BOTTOM + 4);
  }
  ctx.textAlign = 'right';
  ctx.fillText(t('graphs.timeAxis'), view.width - RIGHT, view.height - 14);

  PANELS.forEach((panel, i) => {
    const top = i * row + TITLE;
    const height = row - TITLE - 6;
    const middle = top + height / 2;
    // Leave 8% headroom so peaks don't touch the edge.
    const limit = Math.max(limits[panel.quantity], 0.001) * 1.08;
    const toY = (value: number) => middle - (value / limit) * (height / 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `600 12px ${fonts.sans}`;
    ctx.fillStyle = panel.color;
    ctx.fillText(t(sim.experiment.graphLabels[panel.quantity]), LEFT, top - 11);

    // Gridlines at zero and one round value either side.
    ctx.font = `500 11px ${fonts.mono}`;
    ctx.textAlign = 'right';
    const tick = niceFloor(limit);
    const digits = Math.max(0, -Math.floor(Math.log10(tick) + 1e-9));
    for (const value of [-tick, 0, tick]) {
      ctx.strokeStyle = value === 0 ? colors.line : colors.faint;
      ctx.beginPath();
      ctx.moveTo(LEFT, toY(value));
      ctx.lineTo(view.width - RIGHT, toY(value));
      ctx.stroke();
      ctx.fillStyle = colors.muted;
      ctx.fillText(formatNumber(value, digits), LEFT - 8, toY(value));
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(LEFT, top - 4, width, height + 8);
    ctx.clip();

    const points: MotionSample[] = [...visible, now];
    ctx.strokeStyle = panel.color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const point of points) ctx.lineTo(toX(point.t), toY(point[panel.quantity]));
    ctx.stroke();

    const here = { x: toX(now.t), y: toY(now[panel.quantity]) };
    if (slopes && panel.slope) {
      // Convert the slope from units-per-second to pixels-per-pixel.
      const rise = -now[panel.slope.quantity] * (height / 2 / limit);
      const run = width / span;
      const reach = 46 / Math.hypot(rise, run);
      ctx.strokeStyle = panel.slope.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(here.x - run * reach, here.y - rise * reach);
      ctx.lineTo(here.x + run * reach, here.y + rise * reach);
      ctx.stroke();
    }
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    ctx.arc(here.x, here.y, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1;
  });
}
