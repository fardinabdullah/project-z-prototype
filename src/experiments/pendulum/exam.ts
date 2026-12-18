import type { ExamSheet, Params, SimState } from '../../core/types';
import { NONE } from '../shared/params';
import { line, num } from '../shared/exam';
import { setup, smallAnglePeriod } from './physics';

/** Above this the small-angle formula is off by more than about 0.4%. */
const SMALL_ANGLE = 15;

export function exam(state: SimState, p: Params): ExamSheet {
  const { L, g } = setup(p);
  const angle = Math.abs(p.angle!);
  const period = smallAnglePeriod(L, g);
  const measured = state[4] === NONE ? null : state[4]!;
  // Seconds pendulum: T = 2 s, so L = gT²/4π².
  const secondsLength = (g * 4) / (4 * Math.PI ** 2);

  return {
    stem: 'pendulum.exam.stem',
    values: { L: num(L), g: num(g), angle: num(angle, 0), Ls: num(secondsLength, 3) },
    parts: [
      {
        question: 'pendulum.exam.period',
        steps: [
          'T = 2π√(L/g)',
          line(`= 2 × π × √(${num(L)} ÷ ${num(g)})`),
          `= ${num(period, 3)} s`,
        ],
        results: [{ book: period, lab: measured, unit: 's', digits: 3 }],
        note: angle > SMALL_ANGLE ? 'pendulum.exam.largeAngle' : undefined,
      },
      {
        question: 'pendulum.exam.seconds',
        steps: [
          'T = 2π√(L/g)  ⇒  L = gT² ÷ 4π²',
          line(`= ${num(g)} × 2² ÷ (4 × π²)`),
          `= ${num(secondsLength, 3)} m`,
        ],
        results: [{ book: secondsLength, unit: 'm', digits: 3 }],
        note: 'pendulum.exam.secondsTry',
      },
      { question: 'pendulum.exam.mass', steps: [], results: [], answer: 'pendulum.exam.massAnswer' },
    ],
  };
}
