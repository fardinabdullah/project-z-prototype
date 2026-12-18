import type { ExamSheet, Params, SimState } from '../../core/types';
import { NONE } from '../shared/params';
import { line, num } from '../shared/exam';

export function exam(state: SimState, p: Params): ExamSheet {
  const [v, angle, g] = [p.speed!, p.angle!, p.gravity!];
  const theta = (angle * Math.PI) / 180;
  const height = (v * Math.sin(theta)) ** 2 / (2 * g);
  const time = (2 * v * Math.sin(theta)) / g;
  const range = (v ** 2 * Math.sin(2 * theta)) / g;
  const other = 90 - angle;

  const [x, , , vy, peak, landedAt] = state as [number, number, number, number, number, number];
  const landed = landedAt !== NONE;
  const show = (value: number, ready: boolean) => (ready ? value : null);

  return {
    stem: 'projectile.exam.stem',
    values: { v: num(v, 1), angle: num(angle, 0), g: num(g), other: num(other, 0) },
    note: p.height! > 0 || p.drag! > 0 ? 'projectile.exam.assumptions' : undefined,
    parts: [
      {
        question: 'projectile.exam.height',
        steps: [
          'H = v² sin²θ ÷ 2g',
          line(`= ${num(v, 1)}² × sin²(${num(angle, 0)}°) ÷ (2 × ${num(g)})`),
          `= ${num(height)} m`,
        ],
        results: [{ book: height, lab: show(peak, landed || vy <= 0), unit: 'm', digits: 2 }],
      },
      {
        question: 'projectile.exam.time',
        steps: [
          'T = 2v sinθ ÷ g',
          line(`= 2 × ${num(v, 1)} × sin(${num(angle, 0)}°) ÷ ${num(g)}`),
          `= ${num(time)} s`,
        ],
        results: [{ book: time, lab: show(landedAt, landed), unit: 's', digits: 2 }],
      },
      {
        question: 'projectile.exam.range',
        steps: [
          'R = v² sin2θ ÷ g',
          line(`= ${num(v, 1)}² × sin(2 × ${num(angle, 0)}°) ÷ ${num(g)}`),
          `= ${num(range)} m`,
        ],
        results: [{ book: range, lab: show(x, landed), unit: 'm', digits: 2 }],
      },
      angle === 45
        ? { question: 'projectile.exam.other', steps: [], results: [], answer: 'projectile.exam.only45' }
        : {
            question: 'projectile.exam.other',
            steps: [
              "θ' = 90° − θ",
              line(`R' = ${num(v, 1)}² × sin(2 × ${num(other, 0)}°) ÷ ${num(g)} = ${num(range)} m`),
            ],
            results: [],
            answer: 'projectile.exam.otherAnswer',
          },
    ],
  };
}
