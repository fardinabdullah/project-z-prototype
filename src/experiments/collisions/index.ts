import type { ExperimentModule, Range } from '../../core/types';
import { NONE } from '../shared/params';
import { drag, draw, grab } from './draw';
import {
  collide,
  duration,
  HALF_TRACK,
  initialState,
  kineticEnergy,
  momentum,
  step,
} from './physics';
import { challenges } from './challenges';
import { fits, results } from './data';
import { exam } from './exam';
import { mentor, minds } from './mentor';
import { questions } from './questions';

const mass = { unit: 'kg', min: 0.1, max: 5, step: 0.1, default: 1 };
const velocity = { unit: 'm/s', min: -3, max: 3, step: 0.1 };

export const collisions: ExperimentModule = {
  id: 'collisions',
  title: 'collisions.title',
  navTitle: 'collisions.nav',
  summary: 'collisions.summary',
  canvasLabel: 'collisions.canvasLabel',
  dragHint: 'collisions.dragHint',
  hintPosition: 'middle',
  params: [
    {
      key: 'restitution',
      label: 'collisions.restitution',
      unit: '',
      min: 0,
      max: 1,
      step: 0.01,
      default: 1,
      presets: [
        { label: 'collisions.elastic', value: 1 },
        { label: 'collisions.inelastic', value: 0.5 },
        { label: 'collisions.perfectlyInelastic', value: 0 },
      ],
    },
    { key: 'massA', label: 'collisions.massA', ...mass, default: 2 },
    { key: 'vA', label: 'collisions.vA', ...velocity, default: 1 },
    { key: 'massB', label: 'collisions.massB', ...mass },
    { key: 'vB', label: 'collisions.vB', ...velocity, default: -1 },
  ],
  channels: (['collisions.cartA', 'collisions.cartB'] as const).map((name) => ({
    name,
    labels: { x: 'collisions.graphX', v: 'collisions.graphV', a: 'collisions.graphA' },
  })),
  questions,

  initialState,
  step,
  isFinished: (state) => state[5] === 1,

  // With no friction, acceleration is zero except at the instant of impact.
  sample: ([xA, xB, vA, vB]) => [
    { x: xA!, v: vA!, a: 0 },
    { x: xB!, v: vB!, a: 0 },
  ],

  graphRanges(params) {
    // Both carts share one scale, so switching between them is a fair comparison.
    const before = [params.vA!, params.vB!] as const;
    const speeds = [0, ...before, ...collide(...before, params)];
    const v: Range = [Math.min(...speeds), Math.max(...speeds)];
    return { x: [-HALF_TRACK, HALF_TRACK], v, a: [-1, 1] };
  },

  graphSpan: (params) => Math.max(1, duration(params) * 1.12),

  impact(state, params) {
    const [, , vA, vB, t] = state as [number, number, number, number, number];
    return t === NONE ? null : { t, dv: [vA - params.vA!, vB - params.vB!] };
  },

  readouts(state, params, t) {
    const [, , vA, vB, impactAt] = state as [number, number, number, number, number];
    const before = kineticEnergy(params.vA!, params.vB!, params);
    const now = kineticEnergy(vA, vB, params);
    const lost = before === 0 ? 0 : (1 - now / before) * 100;
    return [
      {
        label: 'collisions.lost',
        value: impactAt === NONE ? null : lost,
        unit: '%',
        digits: 1,
        emphasis: true,
      },
      { label: 'collisions.totalMomentum', value: momentum(vA, vB, params), unit: 'kg·m/s', digits: 2 },
      { label: 'collisions.totalEnergy', value: now, unit: 'J', digits: 2 },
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
