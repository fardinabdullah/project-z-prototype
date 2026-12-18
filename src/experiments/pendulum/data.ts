import type { FitSpec, ResultSpec } from '../../features/data/types';
import { NONE } from '../shared/params';

export const results: readonly ResultSpec[] = [
  {
    key: 'period',
    label: 'pendulum.measured',
    unit: 's',
    digits: 3,
    get: (state) => (state[4] === NONE ? null : state[4]!),
  },
];

export const fits: readonly FitSpec[] = [
  {
    // T = 2π√(L/g), so T² = (4π²/g) L: a straight line whose slope gives g.
    id: 'periodLength',
    label: 'data.pendulum.fit',
    x: { key: 'length', power: 1 },
    y: { key: 'period', power: 2 },
    result: {
      label: 'data.pendulum.g',
      unit: 'm/s²',
      digits: 2,
      from: (slope) => (slope > 0 ? (4 * Math.PI ** 2) / slope : null),
    },
    note: 'data.pendulum.note',
  },
];
