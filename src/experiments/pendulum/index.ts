import type { ExperimentModule } from '../../core/types';
import { canGrab, drag, draw } from './draw';
import { angularAcceleration, initialState, NONE, setup, smallAnglePeriod, step } from './physics';

export const pendulum: ExperimentModule = {
  id: 'pendulum',
  title: 'pendulum.title',
  summary: 'pendulum.summary',
  canvasLabel: 'pendulum.canvasLabel',
  dragHint: 'pendulum.dragHint',
  params: [
    { key: 'length', label: 'pendulum.length', unit: 'm', min: 0.1, max: 3, step: 0.01, default: 1 },
    { key: 'angle', label: 'pendulum.angle', unit: '°', min: -170, max: 170, step: 1, default: 40 },
    { key: 'mass', label: 'pendulum.mass', unit: 'kg', min: 0.1, max: 5, step: 0.1, default: 1 },
    {
      key: 'gravity',
      label: 'common.gravity',
      unit: 'm/s²',
      min: 0.5,
      max: 25,
      step: 0.01,
      default: 9.81,
      presets: [
        { label: 'common.earth', value: 9.81 },
        { label: 'common.moon', value: 1.62 },
        { label: 'common.mars', value: 3.71 },
        { label: 'common.jupiter', value: 24.79 },
      ],
    },
    { key: 'damping', label: 'pendulum.damping', unit: 'kg/s', min: 0, max: 1, step: 0.01, default: 0 },
  ],
  graphLabels: { x: 'pendulum.graphX', v: 'pendulum.graphV', a: 'pendulum.graphA' },

  initialState,
  step,

  // Position is measured along the arc (x = Lθ), so v and a are its true
  // derivatives in m/s and m/s².
  sample(state, params) {
    const s = setup(params);
    const [theta, omega] = state as [number, number];
    return { x: s.L * theta, v: s.L * omega, a: s.L * angularAcceleration(theta, omega, s) };
  },

  graphLimits(params) {
    const { L, g, theta0 } = setup(params);
    const reach = Math.abs(theta0);
    return {
      x: L * reach,
      v: Math.sqrt(2 * g * L * (1 - Math.cos(reach))), // from energy conservation
      a: g * Math.sin(Math.min(reach, Math.PI / 2)),
    };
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

  draw,
  canGrab,
  drag,
};
