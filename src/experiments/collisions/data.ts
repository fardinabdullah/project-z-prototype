import type { FitSpec, ResultSpec } from '../../features/data/types';
import { kineticEnergy, momentum } from './physics';

/** state: [xA, xB, vA, vB, impactAt, finished]. Results count once the run is over. */
const done = (state: readonly number[]) => state[5] !== 0;

export const results: readonly ResultSpec[] = [
  { key: 'vAAfter', label: 'data.collisions.vA', unit: 'm/s', digits: 3, get: (s) => (done(s) ? s[2]! : null) },
  { key: 'vBAfter', label: 'data.collisions.vB', unit: 'm/s', digits: 3, get: (s) => (done(s) ? s[3]! : null) },
  {
    key: 'pBefore',
    label: 'data.collisions.pBefore',
    unit: 'kg·m/s',
    digits: 3,
    get: (s, p) => (done(s) ? momentum(p.vA!, p.vB!, p) : null),
  },
  {
    key: 'pAfter',
    label: 'data.collisions.pAfter',
    unit: 'kg·m/s',
    digits: 3,
    get: (s, p) => (done(s) ? momentum(s[2]!, s[3]!, p) : null),
  },
  {
    key: 'energyLost',
    label: 'challenge.collisions.energyLost',
    unit: '%',
    digits: 1,
    get(s, p) {
      if (!done(s)) return null;
      const before = kineticEnergy(p.vA!, p.vB!, p);
      return before > 0 ? 100 * (1 - kineticEnergy(s[2]!, s[3]!, p) / before) : 0;
    },
  },
];

export const fits: readonly FitSpec[] = [
  {
    // If momentum is conserved, the line is p after = p before: slope 1.
    id: 'momentum',
    label: 'data.collisions.fit',
    x: { key: 'pBefore', power: 1 },
    y: { key: 'pAfter', power: 1 },
    result: { label: 'data.collisions.slope', unit: '', digits: 3, from: (slope) => slope },
  },
];
