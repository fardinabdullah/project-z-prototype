import type { PredictionQuestion, SimState } from '../../core/types';
import { NONE, trend } from '../shared/params';

const measured = { label: 'projectile.range', unit: 'm', digits: 2 } as const;
const range = (state: SimState) => (state[5] === NONE ? null : state[0]!);

export const questions: readonly PredictionQuestion[] = [
  {
    id: 'complementary',
    prompt: 'projectile.pair.prompt',
    runs: [
      { label: 'projectile.pair.run1', params: { speed: 15, angle: 30 } },
      { label: 'projectile.pair.run2', params: { speed: 15, angle: 60 } },
    ],
    measured,
    measure: range,
    answer: {
      kind: 'choice',
      options: [
        { id: 'less', label: 'projectile.pair.run1' },
        { id: 'more', label: 'projectile.pair.run2' },
        { id: 'same', label: 'projectile.q.same' },
      ],
      resolve: trend,
    },
    why: {
      prompt: 'projectile.pair.why',
      options: [
        { label: 'projectile.pair.why1', reply: 'projectile.pair.reply1' },
        { label: 'projectile.pair.why2', reply: 'projectile.pair.reply2', correct: true },
        { label: 'projectile.pair.why3', reply: 'projectile.pair.reply3' },
      ],
    },
    explanation: 'projectile.pair.explanation',
  },
  {
    id: 'height',
    prompt: 'projectile.tower.prompt',
    runs: [
      { label: 'projectile.tower.run1', params: { speed: 10, angle: 45, height: 10 } },
      { label: 'projectile.tower.run2', params: { speed: 10, angle: 30, height: 10 } },
    ],
    measured,
    measure: range,
    answer: {
      kind: 'choice',
      options: [
        { id: 'less', label: 'projectile.tower.run1' },
        { id: 'more', label: 'projectile.tower.run2' },
        { id: 'same', label: 'projectile.q.same' },
      ],
      resolve: trend,
    },
    why: {
      prompt: 'projectile.tower.why',
      options: [
        { label: 'projectile.tower.why1', reply: 'projectile.tower.reply1', correct: true },
        { label: 'projectile.tower.why2', reply: 'projectile.tower.reply2' },
        { label: 'projectile.tower.why3', reply: 'projectile.tower.reply3' },
      ],
    },
    explanation: 'projectile.tower.explanation',
  },
  {
    id: 'drag',
    prompt: 'projectile.air.prompt',
    runs: [
      { label: 'projectile.air.run1', params: { speed: 30, angle: 45, drag: 0.1 } },
      { label: 'projectile.air.run2', params: { speed: 30, angle: 35, drag: 0.1 } },
    ],
    measured,
    measure: range,
    answer: {
      kind: 'choice',
      options: [
        { id: 'less', label: 'projectile.air.run1' },
        { id: 'more', label: 'projectile.air.run2' },
        { id: 'same', label: 'projectile.q.same' },
      ],
      resolve: trend,
    },
    why: {
      prompt: 'projectile.air.why',
      options: [
        { label: 'projectile.air.why1', reply: 'projectile.air.reply1' },
        { label: 'projectile.air.why2', reply: 'projectile.air.reply2' },
        { label: 'projectile.air.why3', reply: 'projectile.air.reply3', correct: true },
      ],
    },
    explanation: 'projectile.air.explanation',
  },
  {
    id: 'range',
    prompt: 'projectile.range.prompt',
    runs: [{ label: 'common.earth', params: { speed: 14, angle: 45 } }],
    measured,
    measure: range,
    answer: { kind: 'number', tolerance: 0.05 },
    why: {
      prompt: 'projectile.range.why',
      options: [
        { label: 'projectile.range.why1', reply: 'projectile.range.reply1' },
        { label: 'projectile.range.why2', reply: 'projectile.range.reply2', correct: true },
        { label: 'projectile.range.why3', reply: 'projectile.range.reply3' },
      ],
    },
    explanation: 'projectile.range.explanation',
  },
];
