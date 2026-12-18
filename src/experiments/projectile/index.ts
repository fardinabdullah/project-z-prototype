import type { ExperimentModule } from '../../core/types';
import { gravity, NONE } from '../shared/params';
import { drag, draw, grab } from './draw';
import { flight, initialState, levelRange, sample, step } from './physics';
import { challenges } from './challenges';
import { fits, results } from './data';
import { exam } from './exam';
import { mentor, minds } from './mentor';
import { questions } from './questions';

export const projectile: ExperimentModule = {
  id: 'projectile',
  title: 'projectile.title',
  navTitle: 'projectile.nav',
  summary: 'projectile.summary',
  canvasLabel: 'projectile.canvasLabel',
  dragHint: 'projectile.dragHint',
  params: [
    { key: 'speed', label: 'projectile.speed', unit: 'm/s', min: 1, max: 30, step: 0.5, default: 15 },
    { key: 'angle', label: 'projectile.angle', unit: '°', min: 0, max: 90, step: 1, default: 50 },
    { key: 'height', label: 'projectile.height', unit: 'm', min: 0, max: 50, step: 0.5, default: 0 },
    gravity,
    { key: 'drag', label: 'projectile.drag', unit: '1/m', min: 0, max: 0.1, step: 0.001, default: 0 },
    // Centre of a target zone on the ground, used by challenges; 0 means no target.
    { key: 'target', label: 'projectile.target', unit: 'm', min: 0, max: 300, step: 0.5, default: 0, hidden: true },
  ],
  channels: [
    {
      name: 'projectile.vertical',
      labels: { x: 'projectile.graphY', v: 'projectile.graphVy', a: 'projectile.graphAy' },
    },
    {
      name: 'projectile.horizontal',
      labels: { x: 'projectile.graphX', v: 'projectile.graphVx', a: 'projectile.graphAx' },
    },
  ],
  questions,

  initialState,
  step,
  sample,
  isFinished: (state) => state[5] !== NONE,
  graphRanges: (params, channel) => flight(params).ranges[channel]!,
  graphSpan: (params) => Math.max(0.2, flight(params).duration * 1.12),

  readouts(state, params, t) {
    const [x, , vx, vy, peak, landedAt] = state as [number, number, number, number, number, number];
    const landed = landedAt !== NONE;
    return [
      { label: 'projectile.range', value: landed ? x : null, unit: 'm', digits: 2, emphasis: true },
      { label: 'projectile.formula', value: levelRange(params), unit: 'm', digits: 2 },
      { label: 'projectile.peak', value: landed || vy <= 0 ? peak : null, unit: 'm', digits: 2 },
      { label: 'projectile.speedNow', value: Math.hypot(vx, vy), unit: 'm/s', digits: 2 },
      { label: 'projectile.time', value: landed ? landedAt : t, unit: 's', digits: 2 },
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
