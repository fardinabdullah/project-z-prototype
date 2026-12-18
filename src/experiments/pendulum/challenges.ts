import type { Challenge } from '../../features/challenges/types';
import { NONE } from '../shared/params';
import { smallAnglePeriod } from './physics';

const measured = { label: 'pendulum.measured', unit: 's', digits: 3 } as const;
const period = (state: readonly number[]) => (state[4] === NONE ? null : state[4]!);

/** A 1 m pendulum on Earth, the clock to match on the Moon. */
const EARTH_METRE = smallAnglePeriod(1, 9.81);

export const challenges: readonly Challenge[] = [
  {
    id: 'period2',
    title: 'challenge.pendulum.period2',
    goal: 'challenge.pendulum.period2.goal',
    setup: () => ({ length: 0.5, angle: 20, gravity: 9.81, damping: 0 }),
    locked: ['gravity', 'damping'],
    measured,
    check(state) {
      const value = period(state);
      return value === null ? null : { value, success: Math.abs(value - 2) <= 0.01 };
    },
  },
  {
    id: 'moonTwin',
    title: 'challenge.pendulum.moonTwin',
    goal: 'challenge.pendulum.moonTwin.goal',
    setup: () => ({ length: 1, angle: 10, gravity: 1.62, damping: 0 }),
    locked: ['gravity', 'damping'],
    measured,
    check(state) {
      const value = period(state);
      return value === null ? null : { value, success: Math.abs(value - EARTH_METRE) <= 0.02 };
    },
  },
];
