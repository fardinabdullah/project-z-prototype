import { rk4, type Derivative } from '../../core/integrator';
import type { Motion, Params, Range, SimState } from '../../core/types';
import { NONE } from '../shared/params';

/**
 * A point projectile over flat ground, with optional quadratic air drag.
 *
 * State: [x, y, vx, vy, peak, landedAt]
 *   x, y      position, m (y is height above the ground)
 *   vx, vy    velocity, m/s
 *   peak      greatest height so far, m
 *   landedAt  time of landing, s, or NONE
 */

export function initialState(p: Params): SimState {
  const angle = (p.angle! * Math.PI) / 180;
  return [0, p.height!, p.speed! * Math.cos(angle), p.speed! * Math.sin(angle), p.height!, NONE];
}

/** Drag opposes the velocity and grows with speed squared: a = -k·|v|·v. */
export function acceleration(vx: number, vy: number, p: Params): [number, number] {
  const k = p.drag! * Math.hypot(vx, vy);
  return [-k * vx, -p.gravity! - k * vy];
}

export function step(state: SimState, p: Params, t: number, dt: number): SimState {
  const [x, y, vx, vy, peak, landedAt] = state as [number, number, number, number, number, number];
  if (landedAt !== NONE) return state;

  const motion = [x, y, vx, vy];
  const derivative: Derivative = ([, , u, w]) => [u!, w!, ...acceleration(u!, w!, p)];
  const next = rk4(motion, dt, derivative) as [number, number, number, number];

  // The top falls inside the step where vy changes sign. Over so short a time
  // the height gained is the average vertical speed times the time to reach it.
  const topped = vy > 0 && next[3] <= 0;
  const nextPeak = topped ? y + (vy / 2) * dt * (vy / (vy - next[3])) : Math.max(peak, next[1]);

  if (next[1] <= 0 && next[3] < 0) {
    // It hit the ground during this step. Halve the interval until the landing
    // time is exact, so the range does not depend on the step size.
    let early = 0;
    let late = dt;
    for (let i = 0; i < 40; i++) {
      const middle = (early + late) / 2;
      if (rk4(motion, middle, derivative)[1]! > 0) early = middle;
      else late = middle;
    }
    const landing = rk4(motion, late, derivative) as [number, number, number, number];
    return [landing[0], 0, landing[2], landing[3], nextPeak, t + late];
  }
  return [...next, nextPeak, NONE];
}

/** Channel order: vertical, horizontal. */
export function sample(state: SimState, p: Params): [Motion, Motion] {
  const [x, y, vx, vy] = state as [number, number, number, number];
  const [ax, ay] = acceleration(vx, vy, p);
  return [
    { x: y, v: vy, a: ay },
    { x, v: vx, a: ax },
  ];
}

/** Range over level ground with no air, v²·sin(2θ)/g. */
export function levelRange(p: Params): number {
  return (p.speed! ** 2 * Math.sin((2 * p.angle! * Math.PI) / 180)) / p.gravity!;
}

interface Flight {
  duration: number;
  range: number;
  peak: number;
  ranges: { x: Range; v: Range; a: Range }[];
}

const flights = new WeakMap<Params, Flight>();

/** Fly the whole path once in coarse steps, to size the view and graph axes. */
export function flight(p: Params): Flight {
  const known = flights.get(p);
  if (known) return known;

  let state = initialState(p);
  const vy = state[3]!;
  const inVacuum = (vy + Math.sqrt(vy ** 2 + 2 * p.gravity! * p.height!)) / p.gravity!;
  const dt = Math.min(0.05, Math.max(inVacuum / 200, 0.001));
  const samples = [sample(state, p)];
  for (let i = 0; i < 10000 && state[5] === NONE; i++) {
    state = step(state, p, i * dt, dt);
    samples.push(sample(state, p));
  }

  const spread = (channel: 0 | 1, quantity: keyof Motion): Range => {
    const values = samples.map((s) => s[channel][quantity]);
    return [Math.min(0, ...values), Math.max(0, ...values)];
  };
  const result: Flight = {
    duration: state[5]!,
    range: state[0]!,
    peak: state[4]!,
    ranges: ([0, 1] as const).map((c) => ({
      x: spread(c, 'x'),
      v: spread(c, 'v'),
      a: spread(c, 'a'),
    })),
  };
  flights.set(p, result);
  return result;
}
