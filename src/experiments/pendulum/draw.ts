import type { DragInput, Params, Point, Scene, Viewport } from '../../core/types';
import { localDigits } from '../../i18n';
import { colors, fonts } from '../../ui/theme';
import { setup } from './physics';

/** The view zooms between these sizes (metres) so short pendulums stay visible. */
const VIEW_RADII = [0.25, 0.5, 1, 2, 3];

function geometry(view: Viewport, p: Params) {
  const { L, m } = setup(p);
  const dial = Math.max(40, Math.min(view.width, view.height) / 2 - 34);
  const metres = VIEW_RADII.find((r) => r >= L) ?? L;
  const scale = (dial - 36) / metres; // px per metre
  return {
    pivot: { x: view.width / 2, y: view.height / 2 },
    dial,
    scale,
    rod: L * scale,
    // Equal-density bobs: radius grows with the cube root of mass.
    bob: 5 + 9 * Math.cbrt(m),
  };
}

function bobPosition(theta: number, pivot: Point, rod: number): Point {
  return { x: pivot.x + rod * Math.sin(theta), y: pivot.y + rod * Math.cos(theta) };
}

export function grab(point: Point, view: Viewport, scene: Scene): string | null {
  const g = geometry(view, scene.params);
  const bob = bobPosition(scene.state[0]!, g.pivot, g.rod);
  // Generous target: fingers are wide and the bob is moving.
  return Math.hypot(point.x - bob.x, point.y - bob.y) < g.bob + 28 ? 'bob' : null;
}

export function drag({ point, view, params }: DragInput): Params {
  const { pivot } = geometry(view, params);
  const degrees = (Math.atan2(point.x - pivot.x, point.y - pivot.y) * 180) / Math.PI;
  return { angle: Math.round(degrees) };
}

export function draw(ctx: CanvasRenderingContext2D, view: Viewport, scene: Scene): void {
  const { state, params: p } = scene;
  const { pivot, dial, scale, rod, bob: radius } = geometry(view, p);
  const bob = bobPosition(state[0]!, pivot, rod);

  drawDial(ctx, pivot, dial);

  // The swept range, ±θ₀. Canvas angles start at +x, so straight down is π/2.
  const reach = Math.abs(setup(p).theta0);
  ctx.strokeStyle = colors.brass;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pivot.x, pivot.y, dial, Math.PI / 2 - reach, Math.PI / 2 + reach);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Vertical reference line.
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(pivot.x, pivot.y);
  ctx.lineTo(pivot.x, pivot.y + dial - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pivot.x, pivot.y);
  ctx.lineTo(bob.x, bob.y);
  ctx.stroke();
  ctx.fillStyle = colors.ink;
  ctx.beginPath();
  ctx.arc(pivot.x, pivot.y, 4, 0, 2 * Math.PI);
  ctx.fill();

  const shade = ctx.createRadialGradient(
    bob.x - radius * 0.35,
    bob.y - radius * 0.35,
    radius * 0.1,
    bob.x,
    bob.y,
    radius,
  );
  shade.addColorStop(0, '#ffe3ad');
  shade.addColorStop(0.5, colors.brass);
  shade.addColorStop(1, '#a86f24');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(bob.x, bob.y, radius, 0, 2 * Math.PI);
  ctx.fill();

  drawScaleBar(ctx, view, scale);
}

/** A graduated circle, like the one on an astrolabe, for reading the angle. */
function drawDial(ctx: CanvasRenderingContext2D, pivot: Point, dial: number): void {
  ctx.font = `500 11px ${fonts.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1;
  for (let deg = -180; deg < 180; deg += 5) {
    const major = deg % 30 === 0;
    const sin = Math.sin((deg * Math.PI) / 180);
    const cos = Math.cos((deg * Math.PI) / 180);
    const inner = dial - (major ? 12 : 6);
    ctx.strokeStyle = major ? colors.muted : colors.line;
    ctx.beginPath();
    ctx.moveTo(pivot.x + inner * sin, pivot.y + inner * cos);
    ctx.lineTo(pivot.x + dial * sin, pivot.y + dial * cos);
    ctx.stroke();
    if (major) {
      ctx.fillStyle = colors.muted;
      ctx.fillText(localDigits(`${Math.abs(deg)}°`), pivot.x + (dial + 18) * sin, pivot.y + (dial + 16) * cos);
    }
  }
}

function drawScaleBar(ctx: CanvasRenderingContext2D, view: Viewport, scale: number): void {
  const metres = [1, 0.5, 0.2, 0.1, 0.05].find((m) => m * scale <= 90) ?? 0.05;
  const width = metres * scale;
  const x = 16;
  const y = view.height - 16;
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y - 5);
  ctx.stroke();
  ctx.fillStyle = colors.muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(localDigits(`${metres} m`), x, y - 10);
}
