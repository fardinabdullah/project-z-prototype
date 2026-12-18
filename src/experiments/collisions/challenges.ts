import type { Challenge } from '../../features/challenges/types';
import { NONE } from '../shared/params';
import { kineticEnergy } from './physics';

/** state: [xA, xB, vA, vB, impactAt, finished] */
const after = (state: readonly number[]) =>
  state[5] ? { vA: state[2]!, vB: state[3]!, hit: state[4] !== NONE } : null;

export const challenges: readonly Challenge[] = [
  {
    id: 'stopBoth',
    title: 'challenge.collisions.stopBoth',
    goal: 'challenge.collisions.stopBoth.goal',
    setup: () => ({ massA: 2, massB: 1, vA: 1, vB: -1, restitution: 1 }),
    locked: [],
    measured: { label: 'challenge.collisions.speedAfter', unit: 'm/s', digits: 2 },
    check(state) {
      const end = after(state);
      if (!end) return null;
      const value = Math.abs(end.vA) + Math.abs(end.vB);
      return { value, success: end.hit && value < 0.02 };
    },
  },
  {
    id: 'halfEnergy',
    title: 'challenge.collisions.halfEnergy',
    goal: 'challenge.collisions.halfEnergy.goal',
    setup: () => ({ massA: 2, massB: 1, vA: 1, vB: -1, restitution: 1 }),
    locked: [],
    measured: { label: 'challenge.collisions.energyLost', unit: '%', digits: 1 },
    check(state, params) {
      const end = after(state);
      if (!end) return null;
      const before = kineticEnergy(params.vA!, params.vB!, params);
      const value = before > 0 ? 100 * (1 - kineticEnergy(end.vA, end.vB, params) / before) : 0;
      return { value, success: end.hit && Math.abs(value - 50) <= 2 };
    },
  },
];
