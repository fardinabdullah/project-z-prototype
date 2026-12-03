import { HISTORY_SECONDS, type Simulation } from '../../core/simulation';
import type { Motion, Range, Viewport } from '../../core/types';
import { formatNumber, t } from '../../i18n';
import { colors, fonts } from '../../ui/theme';

interface Panel {
  quantity: keyof Motion;
  color: string;
  /** The quantity that is this one's slope, drawn as a tangent in its colour. */
  slope?: { quantity: keyof Motion; color: string };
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

/** Decimals needed to write multiples of a nice step exactly. */
const decimals = (step: number) => Math.max(0, -Math.floor(Math.log10(step) + 1e-9));

/** Multiples of `step` inside the range. Counting integers avoids rounding drift. */
function ticks([min, max]: Range, step: number): number[] {
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => (first + i) * step);
}

/** Add headroom so peaks don't touch the edge, and cope with constant zero. */
function pad([min, max]: Range): Range {
  if (max - min < 1e-9) return [-1, 1];
  const room = (max - min) * 0.06;
  return [min - room, max + room];
}

export function drawGraphs(
  ctx: CanvasRenderingContext2D,
  view: Viewport,
  sim: Simulation,
  channel: number,
  slopes: boolean,
): void {
  const { experiment, params } = sim;
  const now = sim.current;
  const span =
    experiment.graphSpan?.(params) ?? (view.width < 480 ? HISTORY_SECONDS * 0.6 : HISTORY_SECONDS);
  const start = Math.max(0, now.t - span * (1 - LEAD));
  const width = view.width - LEFT - RIGHT;
  const toX = (time: number) => LEFT + ((time - start) / span) * width;
  const row = (view.height - BOTTOM) / PANELS.length;
  const ranges = experiment.graphRanges(params, channel);
  const impact = experiment.impact?.(sim.state, params) ?? null;
  const points = [...sim.history.filter((s) => s.t >= start - 0.05), now];

  ctx.font = `500 11px ${fonts.mono}`;
  ctx.lineWidth = 1;

  // Time grid, shared by all three panels.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const timeStep = niceFloor(span / (view.width < 480 ? 4 : 6));
  for (const time of ticks([start, start + span], timeStep)) {
    ctx.strokeStyle = colors.faint;
    ctx.beginPath();
    ctx.moveTo(toX(time), TITLE);
    ctx.lineTo(toX(time), view.height - BOTTOM);
    ctx.stroke();
    ctx.fillStyle = colors.muted;
    ctx.fillText(formatNumber(time, decimals(timeStep)), toX(time), view.height - BOTTOM + 4);
  }
  ctx.textAlign = 'right';
  ctx.fillText(t('graphs.timeAxis'), view.width - RIGHT, view.height - 14);

  PANELS.forEach((panel, i) => {
    const top = i * row + TITLE;
    const height = row - TITLE - 6;
    const [min, max] = pad(ranges[panel.quantity]);
    const unit = height / (max - min); // px per unit of the quantity
    const toY = (value: number) => top + (max - value) * unit;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `600 12px ${fonts.sans}`;
    ctx.fillStyle = panel.color;
    ctx.fillText(t(experiment.channels[channel]!.labels[panel.quantity]), LEFT, top - 11);

    ctx.font = `500 11px ${fonts.mono}`;
    ctx.textAlign = 'right';
    const step = niceFloor((max - min) / 2);
    for (const value of ticks([min, max], step)) {
      ctx.strokeStyle = value === 0 ? colors.line : colors.faint;
      ctx.beginPath();
      ctx.moveTo(LEFT, toY(value));
      ctx.lineTo(view.width - RIGHT, toY(value));
      ctx.stroke();
      ctx.fillStyle = colors.muted;
      ctx.fillText(formatNumber(value, decimals(step)), LEFT - 8, toY(value));
    }

    if (impact) {
      ctx.strokeStyle = colors.muted;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(impact.t), top);
      ctx.lineTo(toX(impact.t), top + height);
      ctx.stroke();
      ctx.setLineDash([]);
      if (panel.quantity === 'a') {
        // The acceleration here is infinite for no time at all, so say what
        // happened instead of drawing a misleading spike.
        const label = t('graphs.impact', { dv: formatNumber(impact.dv[channel]!, 2) });
        ctx.font = `400 12px ${fonts.sans}`;
        ctx.textAlign = 'left';
        const x = Math.min(toX(impact.t) + 6, view.width - RIGHT - ctx.measureText(label).width);
        ctx.fillStyle = colors.ink;
        ctx.fillText(label, x, top + 10);
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(LEFT, top - 4, width, height + 8);
    ctx.clip();

    ctx.strokeStyle = panel.color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const point of points) {
      ctx.lineTo(toX(point.t), toY(point.channels[channel]![panel.quantity]));
    }
    ctx.stroke();

    const motion = now.channels[channel]!;
    const here = { x: toX(now.t), y: toY(motion[panel.quantity]) };
    if (slopes && panel.slope) {
      // Convert the slope from units-per-second to pixels-per-pixel.
      const rise = -motion[panel.slope.quantity] * unit;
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
