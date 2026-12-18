import type { DragInput, Params, Point, Scene, Viewport } from '../../core/types';
import { formatNumber, localDigits } from '../../i18n';
import { arrow } from '../../ui/canvas';
import { colors, fonts } from '../../ui/theme';
import { NONE } from '../shared/params';
import { flight } from './physics';

const LEFT = 48;
const RIGHT = 30;
const TOP = 34;
const BOTTOM = 36;

/** Length of the aiming arrow in pixels, and back again. */
const arrowLength = (speed: number) => 24 + 3 * speed;
const speedFor = (length: number) => (length - 24) / 3;

/** Zoom levels: metres per 100 px, repeating every power of ten. */
const ZOOMS = [1, 1.5, 2, 3, 5, 7, 10];

/** A challenge target counts as hit within this distance of its centre, in metres. */
export const TARGET_HALF_WIDTH = 1;

function geometry(view: Viewport, p: Params) {
  const { peak } = flight(p);
  // Keep a challenge target in view, wherever the shot is aimed.
  const range = Math.max(flight(p).range, p.target ? p.target + 3 * TARGET_HALF_WIDTH : 0);
  const needed =
    100 *
    Math.max(
      range / (view.width - LEFT - RIGHT),
      peak / Math.max(60, view.height - TOP - BOTTOM),
      0.005,
    );
  // Zooming in jumps keeps the launch point still while aiming, and stops the
  // axis from giving away the range during a prediction.
  const power = 10 ** Math.floor(Math.log10(needed));
  const zoom = power * (ZOOMS.find((z) => z * power >= needed) ?? 10);
  const scale = 100 / zoom; // px per metre
  const ground = view.height - BOTTOM;
  const toScreen = (x: number, y: number): Point => ({ x: LEFT + x * scale, y: ground - y * scale });
  const launch = toScreen(0, p.height!);
  const angle = (p.angle! * Math.PI) / 180;
  const length = arrowLength(p.speed!);
  const tip = { x: launch.x + length * Math.cos(angle), y: launch.y - length * Math.sin(angle) };
  return { scale, zoom, ground, toScreen, launch, tip };
}

export function grab(point: Point, view: Viewport, scene: Scene): string | null {
  const { launch, tip } = geometry(view, scene.params);
  const near = (p: Point) => Math.hypot(point.x - p.x, point.y - p.y) < 34;
  return near(tip) || near(launch) ? 'aim' : null;
}

export function drag({ from, point, view, params }: DragInput): Params {
  const { launch, tip } = geometry(view, params);
  // Move the arrow tip by as much as the pointer has moved.
  const dx = tip.x + point.x - from.x - launch.x;
  const dy = launch.y - (tip.y + point.y - from.y);
  const degrees = (Math.atan2(dy, Math.max(dx, 0)) * 180) / Math.PI;
  return {
    angle: Math.round(degrees),
    speed: Math.round(speedFor(Math.hypot(Math.max(dx, 0), dy)) * 2) / 2,
  };
}

export function draw(ctx: CanvasRenderingContext2D, view: Viewport, scene: Scene): void {
  const { state, params, history } = scene;
  const { scale, zoom, ground, toScreen, launch, tip } = geometry(view, params);
  const [x, y, vx, vy, peak, landedAt] = state as [number, number, number, number, number, number];
  const ball = toScreen(x, y);

  // Distance markers along the ground.
  const spacing = zoom * (view.width < 480 ? 0.5 : 1);
  ctx.font = `500 11px ${fonts.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineWidth = 1;
  for (let i = 0; LEFT + i * spacing * scale <= view.width - 12; i++) {
    const mark = LEFT + i * spacing * scale;
    ctx.strokeStyle = colors.faint;
    ctx.beginPath();
    ctx.moveTo(mark, 12);
    ctx.lineTo(mark, ground);
    ctx.stroke();
    ctx.fillStyle = colors.muted;
    ctx.fillText(localDigits(`${Number((i * spacing).toPrecision(3))} m`), mark, ground + 10);
  }
  ctx.strokeStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(0, ground);
  ctx.lineTo(view.width, ground);
  ctx.stroke();

  if (params.target! > 0) {
    const from = toScreen(params.target! - TARGET_HALF_WIDTH, 0).x;
    const to = toScreen(params.target! + TARGET_HALF_WIDTH, 0).x;
    ctx.fillStyle = 'rgba(111, 211, 227, 0.22)';
    ctx.fillRect(from, ground - 28, Math.max(4, to - from), 28);
    ctx.fillStyle = colors.velocity;
    ctx.fillRect(from, ground - 3, Math.max(4, to - from), 6);
  }

  if (params.height! > 0) {
    ctx.fillStyle = colors.faint;
    ctx.strokeStyle = colors.line;
    ctx.beginPath();
    ctx.rect(LEFT - 26, launch.y + 8, 34, ground - launch.y - 8);
    ctx.fill();
    ctx.stroke();
  }

  arrow(ctx, launch, tip, colors.ink, 2);

  // The path so far. Channel 0 is height, channel 1 is distance.
  ctx.strokeStyle = colors.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const { channels } of history) {
    const p = toScreen(channels[1]!.x, channels[0]!.x);
    ctx.lineTo(p.x, p.y);
  }
  ctx.lineTo(ball.x, ball.y);
  ctx.stroke();

  if (landedAt === NONE && history.length > 1) {
    const reach = 2 + 1.6 * Math.hypot(vx, vy);
    const speed = Math.hypot(vx, vy) || 1;
    const end = { x: ball.x + (vx / speed) * reach, y: ball.y - (vy / speed) * reach };
    arrow(ctx, ball, end, colors.velocity, 2);
  }

  ctx.fillStyle = colors.brass;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, 7, 0, 2 * Math.PI);
  ctx.fill();

  if (landedAt !== NONE) {
    // Label the two measurements on the finished path.
    const top = history.reduce((a, b) => (b.channels[0]!.x > a.channels[0]!.x ? b : a));
    const summit = toScreen(top.channels[1]!.x, peak);
    ctx.font = `500 12px ${fonts.mono}`;
    ctx.fillStyle = colors.ink;
    ctx.textBaseline = 'bottom';
    if (peak > params.height!) {
      ctx.fillText(`${formatNumber(peak, 2)} m`, Math.max(summit.x, 70), summit.y - 8);
    }
    ctx.textAlign = 'right';
    // Under the arc, where the path does not cross it.
    ctx.fillText(`${formatNumber(x, 2)} m`, Math.max(ball.x - 16, 120), ground - 6);
  }
}
