import { rk4 } from '../../core/integrator';
import type { Params, SimState } from '../../core/types';
import { NONE } from '../shared/params';

/**
 * A point mass on a light, rigid rod. (A real string would go slack above 90°.)
 *
 * State: [theta, omega, last, previous, period]
 *   theta     angle from vertical, rad, positive to the right
 *   omega     angular velocity, rad/s
 *   last      time the bob last passed the bottom, either way, or NONE
 *   previous  time of the pass before that, or NONE
 *   period    latest measured period, s, or NONE
 */
export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

interface Setup {
  L: number; // m
  m: number; // kg
  g: number; // m/s²
  c: number; // kg/s, linear air drag: F = -c·v
  theta0: number; // rad
}

export function setup(p: Params): Setup {
  return { L: p.length!, m: p.mass!, g: p.gravity!, c: p.damping!, theta0: toRadians(p.angle!) };
}

/**
 * Newton's second law along the arc: m·L·θ'' = -m·g·sin θ - c·L·θ'.
 * Mass cancels from the gravity term but not from the drag term, so it only
 * affects the motion when there is air.
 */
export function angularAcceleration(theta: number, omega: number, s: Setup): number {
  return -(s.g / s.L) * Math.sin(theta) - (s.c / s.m) * omega;
}

export function initialState(p: Params): SimState {
  return [setup(p).theta0, 0, NONE, NONE, NONE];
}

export function step(state: SimState, p: Params, t: number, dt: number): SimState {
  const s = setup(p);
  const [theta, omega, last, previous, period] = state as [number, number, number, number, number];
  const [nextTheta, nextOmega] = rk4([theta, omega], dt, ([th, om]) => [
    om!,
    angularAcceleration(th!, om!, s),
  ]) as [number, number];

  // The bob passes the bottom twice per period, so one period is the time since
  // the pass before last. A pass falls inside a step: interpolate to find when.
  if (theta !== 0 && theta < 0 !== nextTheta < 0) {
    const crossing = t + dt * (theta / (theta - nextTheta));
    return [nextTheta, nextOmega, crossing, last, previous === NONE ? NONE : crossing - previous];
  }
  return [nextTheta, nextOmega, last, previous, period];
}

/** The textbook formula, valid only for small swings. */
export function smallAnglePeriod(L: number, g: number): number {
  return 2 * Math.PI * Math.sqrt(L / g);
}

/**
 * Exact undamped period at any amplitude, using the arithmetic-geometric mean
 * (equivalent to the complete elliptic integral). The tests check against it.
 */
export function exactPeriod(L: number, g: number, theta0: number): number {
  let a = 1;
  let b = Math.cos(theta0 / 2);
  for (let i = 0; i < 12; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return smallAnglePeriod(L, g) / a;
}

/** Kinetic plus potential energy in joules, zero when hanging at rest. */
export function energy(state: SimState, p: Params): number {
  const { L, m, g } = setup(p);
  const [theta, omega] = state as [number, number];
  return 0.5 * m * (L * omega) ** 2 + m * g * L * (1 - Math.cos(theta));
}
