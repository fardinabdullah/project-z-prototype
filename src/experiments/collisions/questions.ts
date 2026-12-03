import type { Params, PredictionQuestion, SimState } from '../../core/types';
import { kineticEnergy } from './physics';

/** Wait for the end of the run, so the student sees what happens after impact. */
const velocityOfA = (state: SimState) => (state[5] ? state[2]! : null);

const energyLeft = (state: SimState, p: Params) =>
  state[5]
    ? (100 * kineticEnergy(state[2]!, state[3]!, p)) / kineticEnergy(p.vA!, p.vB!, p)
    : null;

/** What cart A, arriving from the left, does after the impact. */
function outcomeForA([v]: readonly number[]): string {
  if (Math.abs(v!) < 0.01) return 'stops';
  return v! > 0 ? 'forward' : 'back';
}

const outcomes = [
  { id: 'forward', label: 'collisions.q.forward' },
  { id: 'stops', label: 'collisions.q.stops' },
  { id: 'back', label: 'collisions.q.back' },
] as const;

export const questions: readonly PredictionQuestion[] = [
  {
    id: 'equal',
    prompt: 'collisions.equal.prompt',
    runs: [{ label: 'collisions.elastic', params: { massA: 1, massB: 1, vA: 1, vB: 0, restitution: 1 } }],
    measured: { label: 'collisions.measuredVA', unit: 'm/s', digits: 2 },
    measure: velocityOfA,
    answer: { kind: 'choice', options: outcomes, resolve: outcomeForA },
    why: {
      prompt: 'collisions.equal.why',
      options: [
        { label: 'collisions.equal.why1', reply: 'collisions.equal.reply1', correct: true },
        { label: 'collisions.equal.why2', reply: 'collisions.equal.reply2' },
        { label: 'collisions.equal.why3', reply: 'collisions.equal.reply3' },
      ],
    },
    explanation: 'collisions.equal.explanation',
  },
  {
    id: 'heavy',
    prompt: 'collisions.heavy.prompt',
    runs: [{ label: 'collisions.elastic', params: { massA: 1, massB: 5, vA: 2, vB: 0, restitution: 1 } }],
    measured: { label: 'collisions.measuredVA', unit: 'm/s', digits: 2 },
    measure: velocityOfA,
    answer: { kind: 'choice', options: outcomes, resolve: outcomeForA },
    why: {
      prompt: 'collisions.heavy.why',
      options: [
        { label: 'collisions.heavy.why1', reply: 'collisions.heavy.reply1' },
        { label: 'collisions.heavy.why2', reply: 'collisions.heavy.reply2' },
        { label: 'collisions.heavy.why3', reply: 'collisions.heavy.reply3', correct: true },
      ],
    },
    explanation: 'collisions.heavy.explanation',
  },
  {
    id: 'stick',
    prompt: 'collisions.stick.prompt',
    runs: [
      {
        label: 'collisions.perfectlyInelastic',
        params: { massA: 2, massB: 1, vA: 1.5, vB: 0, restitution: 0 },
      },
    ],
    measured: { label: 'collisions.measuredTogether', unit: 'm/s', digits: 2 },
    measure: velocityOfA,
    answer: { kind: 'number', tolerance: 0.05 },
    why: {
      prompt: 'collisions.stick.why',
      options: [
        { label: 'collisions.stick.why1', reply: 'collisions.stick.reply1' },
        { label: 'collisions.stick.why2', reply: 'collisions.stick.reply2', correct: true },
        { label: 'collisions.stick.why3', reply: 'collisions.stick.reply3' },
      ],
    },
    explanation: 'collisions.stick.explanation',
  },
  {
    id: 'energy',
    prompt: 'collisions.loss.prompt',
    runs: [
      {
        label: 'collisions.perfectlyInelastic',
        params: { massA: 1, massB: 1, vA: 1.5, vB: 0, restitution: 0 },
      },
    ],
    measured: { label: 'collisions.measuredLeft', unit: '%', digits: 1 },
    measure: energyLeft,
    answer: {
      kind: 'choice',
      options: [
        { id: 'all', label: 'collisions.loss.all' },
        { id: 'half', label: 'collisions.loss.half' },
        { id: 'none', label: 'collisions.loss.none' },
      ],
      resolve([left]) {
        if (left! > 99) return 'all';
        return left! < 1 ? 'none' : 'half';
      },
    },
    why: {
      prompt: 'collisions.loss.why',
      options: [
        { label: 'collisions.loss.why1', reply: 'collisions.loss.reply1' },
        { label: 'collisions.loss.why2', reply: 'collisions.loss.reply2' },
        { label: 'collisions.loss.why3', reply: 'collisions.loss.reply3', correct: true },
      ],
    },
    explanation: 'collisions.loss.explanation',
  },
];
