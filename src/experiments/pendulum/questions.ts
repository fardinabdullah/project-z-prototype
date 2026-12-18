import type { PredictionQuestion, SimState } from '../../core/types';
import { NONE, trend } from '../shared/params';

const measured = { label: 'pendulum.measured', unit: 's', digits: 3 } as const;
const period = (state: SimState) => (state[4] === NONE ? null : state[4]!);

const longerOrShorter = [
  { id: 'less', label: 'pendulum.q.shorter' },
  { id: 'same', label: 'pendulum.q.same' },
  { id: 'more', label: 'pendulum.q.longer' },
] as const;

export const questions: readonly PredictionQuestion[] = [
  {
    id: 'mass',
    prompt: 'pendulum.mass.prompt',
    runs: [
      { label: 'pendulum.mass.run1', params: { angle: 10, mass: 1 } },
      { label: 'pendulum.mass.run2', params: { angle: 10, mass: 5 } },
    ],
    measured,
    measure: period,
    answer: { kind: 'choice', options: longerOrShorter, resolve: trend },
    why: {
      prompt: 'pendulum.mass.why',
      options: [
        { label: 'pendulum.mass.why1', reply: 'pendulum.mass.reply1' },
        { label: 'pendulum.mass.why2', reply: 'pendulum.mass.reply2', correct: true },
        { label: 'pendulum.mass.why3', reply: 'pendulum.mass.reply3' },
      ],
    },
    explanation: 'pendulum.mass.explanation',
  },
  {
    id: 'length',
    prompt: 'pendulum.len.prompt',
    runs: [
      { label: 'pendulum.len.run1', params: { angle: 10, length: 1 } },
      { label: 'pendulum.len.run2', params: { angle: 10, length: 2 } },
    ],
    measured,
    measure: period,
    answer: {
      kind: 'choice',
      options: [
        { id: 'same', label: 'pendulum.q.same' },
        { id: 'some', label: 'pendulum.len.some' },
        { id: 'double', label: 'pendulum.len.double' },
        { id: 'more', label: 'pendulum.len.more' },
      ],
      resolve([first, second]) {
        const ratio = second! / first!;
        if (ratio < 1.01) return 'same';
        if (ratio < 1.98) return 'some';
        return ratio < 2.02 ? 'double' : 'more';
      },
    },
    why: {
      prompt: 'pendulum.len.why',
      options: [
        { label: 'pendulum.len.why1', reply: 'pendulum.len.reply1', correct: true },
        { label: 'pendulum.len.why2', reply: 'pendulum.len.reply2' },
        { label: 'pendulum.len.why3', reply: 'pendulum.len.reply3' },
      ],
    },
    explanation: 'pendulum.len.explanation',
  },
  {
    id: 'amplitude',
    prompt: 'pendulum.amp.prompt',
    runs: [
      { label: 'pendulum.amp.run1', params: { angle: 10 } },
      { label: 'pendulum.amp.run2', params: { angle: 120 } },
    ],
    measured,
    measure: period,
    answer: { kind: 'choice', options: longerOrShorter, resolve: trend },
    why: {
      prompt: 'pendulum.amp.why',
      options: [
        { label: 'pendulum.amp.why1', reply: 'pendulum.amp.reply1' },
        { label: 'pendulum.amp.why2', reply: 'pendulum.amp.reply2' },
        { label: 'pendulum.amp.why3', reply: 'pendulum.amp.reply3', correct: true },
      ],
    },
    explanation: 'pendulum.amp.explanation',
  },
  {
    id: 'moon',
    prompt: 'pendulum.moon.prompt',
    runs: [{ label: 'common.moon', params: { angle: 10, length: 1, gravity: 1.62 } }],
    measured,
    measure: period,
    answer: { kind: 'number', tolerance: 0.05 },
    why: {
      prompt: 'pendulum.moon.why',
      options: [
        { label: 'pendulum.moon.why1', reply: 'pendulum.moon.reply1' },
        { label: 'pendulum.moon.why2', reply: 'pendulum.moon.reply2', correct: true },
        { label: 'pendulum.moon.why3', reply: 'pendulum.moon.reply3' },
      ],
    },
    explanation: 'pendulum.moon.explanation',
  },
];
