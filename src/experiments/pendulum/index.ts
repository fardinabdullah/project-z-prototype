import type { ExperimentModule } from '../../core/types';
import { gravity, NONE } from '../shared/params';
import { drag, draw, grab } from './draw';
import { angularAcceleration, initialState, setup, smallAnglePeriod, step } from './physics';
import { challenges } from './challenges';
import { fits, results } from './data';
import { exam } from './exam';
import { mentor, minds } from './mentor';
import { questions } from './questions';

export const pendulum: ExperimentModule = {
  id: 'pendulum',
  title: 'pendulum.title',
  navTitle: 'pendulum.nav',
  summary: 'pendulum.summary',
  canvasLabel: 'pendulum.canvasLabel',
  dragHint: 'pendulum.dragHint',
  params: [
    { key: 'length', label: 'pendulum.length', unit: 'm', min: 0.1, max: 3, step: 0.01, default: 1 },
    { key: 'angle', label: 'pendulum.angle', unit: '°', min: -170, max: 170, step: 1, default: 40 },
    { key: 'mass', label: 'pendulum.mass', unit: 'kg', min: 0.1, max: 5, step: 0.1, default: 1 },
    gravity,
    { key: 'damping', label: 'pendulum.damping', unit: 'kg/s', min: 0, max: 1, step: 0.01, default: 0 },
  ],
  channels: [
    {
      name: 'pendulum.nav',
      labels: { x: 'pendulum.graphX', v: 'pendulum.graphV', a: 'pendulum.graphA' },
    },
  ],
  questions,

  initialState,
  step,

  // Position is measured along the arc (x = Lθ), so v and a are its true
  // derivatives in m/s and m/s².
  sample(state, params) {
    const s = setup(params);
    const [theta, omega] = state as [number, number];
    return [{ x: s.L * theta, v: s.L * omega, a: s.L * angularAcceleration(theta, omega, s) }];
  },

  graphRanges(params) {
    const { L, g, theta0 } = setup(params);
    const reach = Math.abs(theta0);
    const x = L * reach;
    const v = Math.sqrt(2 * g * L * (1 - Math.cos(reach))); // from energy conservation
    const a = g * Math.sin(Math.min(reach, Math.PI / 2));
    return { x: [-x, x], v: [-v, v], a: [-a, a] };
  },

  readouts(state, params, t) {
    const { L, g } = setup(params);
    const [theta, , , , period] = state as [number, number, number, number, number];
    const predicted = smallAnglePeriod(L, g);
    const measured = period === NONE ? null : period;
    return [
      { label: 'pendulum.measured', value: measured, unit: 's', digits: 3, emphasis: true },
      { label: 'pendulum.formula', value: predicted, unit: 's', digits: 3 },
      {
        label: 'pendulum.difference',
        value: measured === null ? null : (measured / predicted - 1) * 100,
        unit: '%',
        digits: 2,
      },
      { label: 'pendulum.currentAngle', value: (theta * 180) / Math.PI, unit: '°', digits: 1 },
      { label: 'common.time', value: t, unit: 's', digits: 2 },
    ];
  },

  exam,
  mentor,
  challenges,
  results,
  fits,
  minds,
  draw,
  grab,
  drag,
};
