import type { Params } from '../../core/types';
import type { Challenge } from '../../features/challenges/types';
import { NONE } from '../shared/params';
import { TARGET_HALF_WIDTH } from './draw';

const measured = { label: 'projectile.landedAt', unit: 'm', digits: 2 } as const;
/** Where the ball landed, once it has. */
const landing = (state: readonly number[]) => (state[5] === NONE ? null : state[0]!);

/**
 * Best range from a height with no air, found by scanning angles with the exact
 * formula R = v cos θ (v sin θ + √(v² sin² θ + 2gh)) / g.
 */
export function bestRange(p: Params): number {
  const [v, h, g] = [p.speed!, p.height!, p.gravity!];
  let best = 0;
  for (let degrees = 0; degrees <= 90; degrees += 0.05) {
    const a = (degrees * Math.PI) / 180;
    const vy = v * Math.sin(a);
    best = Math.max(best, (v * Math.cos(a) * (vy + Math.sqrt(vy * vy + 2 * g * h))) / g);
  }
  return best;
}

export const challenges: readonly Challenge[] = [
  {
    id: 'marsTarget',
    title: 'challenge.projectile.marsTarget',
    goal: 'challenge.projectile.marsTarget.goal',
    // The seed places the target between 20 m and 120 m, so a shared link gives a friend the same one.
    setup: (seed) => ({ speed: 15, angle: 45, height: 0, gravity: 3.71, drag: 0, target: 20 + (seed % 101) }),
    locked: ['gravity', 'height', 'drag', 'target'],
    measured,
    check(state, params) {
      const value = landing(state);
      return value === null
        ? null
        : { value, success: Math.abs(value - params.target!) <= TARGET_HALF_WIDTH };
    },
    values: (params) => ({ target: params.target! }),
  },
  {
    id: 'towerBest',
    title: 'challenge.projectile.towerBest',
    goal: 'challenge.projectile.towerBest.goal',
    setup: () => ({ speed: 15, angle: 45, height: 20, gravity: 9.81, drag: 0, target: 0 }),
    locked: ['speed', 'height', 'gravity', 'drag', 'target'],
    measured,
    check(state, params) {
      const value = landing(state);
      return value === null ? null : { value, success: value >= 0.995 * bestRange(params) };
    },
  },
];
