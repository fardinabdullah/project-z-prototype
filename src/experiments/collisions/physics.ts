import type { Params, SimState } from '../../core/types';
import { NONE } from '../shared/params';

/**
 * Two carts on a frictionless track. Between impacts each moves at constant
 * velocity, so no numerical integration is needed and the motion is exact.
 *
 * State: [xA, xB, vA, vB, impactAt, finished]
 *   xA, xB    positions of the cart centres, m
 *   vA, vB    velocities, m/s, positive to the right
 *   impactAt  time of the collision, s, or NONE
 *   finished  1 when a cart reaches the end of the track or all motion stops
 */
export const HALF_TRACK = 2;
export const CART = 0.4;
export const START = [-1.2, 0.4] as const;
/** How long to keep showing two carts that stopped each other dead. */
const REST_SECONDS = 1;

export function initialState(p: Params): SimState {
  return [START[0], START[1], p.vA!, p.vB!, NONE, 0];
}

/**
 * Velocities just after impact. Two facts are enough to fix them:
 * total momentum is unchanged, and the carts separate at e times the speed
 * they approached (e = 1 elastic, e = 0 stuck together).
 */
export function collide(vA: number, vB: number, p: Params): [number, number] {
  const [mA, mB, e] = [p.massA!, p.massB!, p.restitution!];
  const together = (mA * vA + mB * vB) / (mA + mB);
  const rebound = (e * (vA - vB)) / (mA + mB);
  return [together - mB * rebound, together + mA * rebound];
}

export function step(state: SimState, p: Params, t: number, dt: number): SimState {
  let [xA, xB, vA, vB, impactAt, finished] = state as [number, number, number, number, number, number];
  if (finished) return state;

  const gap = xB - xA - CART;
  const closing = vA - vB;
  if (impactAt === NONE && closing > 0 && gap <= closing * dt) {
    // Move to the exact moment of contact, change velocities, then carry on.
    const before = gap / closing;
    const [afterA, afterB] = collide(vA, vB, p);
    xA += vA * before + afterA * (dt - before);
    xB += vB * before + afterB * (dt - before);
    [vA, vB, impactAt] = [afterA, afterB, t + before];
  } else {
    xA += vA * dt;
    xB += vB * dt;
  }

  const end = HALF_TRACK - CART / 2;
  const left = (x: number, v: number) => (x >= end && v > 0) || (x <= -end && v < 0);
  const still = Math.abs(vA) < 1e-9 && Math.abs(vB) < 1e-9;
  if (left(xA, vA) || left(xB, vB)) finished = 1;
  if (still && impactAt !== NONE && t - impactAt > REST_SECONDS) finished = 1;
  return [xA, xB, vA, vB, impactAt, finished];
}

export const momentum = (vA: number, vB: number, p: Params) => p.massA! * vA + p.massB! * vB;

export const kineticEnergy = (vA: number, vB: number, p: Params) =>
  0.5 * p.massA! * vA ** 2 + 0.5 * p.massB! * vB ** 2;

const durations = new WeakMap<Params, number>();

/** Seconds until the run ends, up to 20. Coarse steps are fine: the motion is exact. */
export function duration(p: Params): number {
  let t = durations.get(p);
  if (t === undefined) {
    t = 0;
    for (let state = initialState(p); t < 20 && !state[5]; t += 0.02) state = step(state, p, t, 0.02);
    durations.set(p, t);
  }
  return t;
}
