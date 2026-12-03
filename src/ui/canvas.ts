import type { Point } from '../core/types';

/** A line with a filled head. Arrows too short to have a head are skipped. */
export function arrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  width: number,
): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 3) return;
  const head = Math.min(10, length);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const neck = { x: to.x - ux * head, y: to.y - uy * head };

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(neck.x, neck.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(neck.x - uy * head * 0.5, neck.y + ux * head * 0.5);
  ctx.lineTo(neck.x + uy * head * 0.5, neck.y - ux * head * 0.5);
  ctx.fill();
}
