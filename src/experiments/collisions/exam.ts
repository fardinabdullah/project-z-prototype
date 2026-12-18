import type { ExamSheet, Params, SimState } from '../../core/types';
import { NONE } from '../shared/params';
import { line, num, term } from '../shared/exam';
import { kineticEnergy, momentum } from './physics';

export function exam(state: SimState, p: Params): ExamSheet {
  const [mA, vA, mB, vB, e] = [p.massA!, p.vA!, p.massB!, p.vB!, p.restitution!];
  const [, , nowA, nowB, impactAt] = state as [number, number, number, number, number];
  const collided = impactAt !== NONE;
  const total = mA + mB;
  const p0 = momentum(vA, vB, p);
  const before = kineticEnergy(vA, vB, p);

  // Perfectly inelastic: one common velocity.
  const common = p0 / total;
  const lost = before - 0.5 * total * common ** 2;

  // Elastic: momentum and kinetic energy both conserved.
  const elasticA = ((mA - mB) * vA + 2 * mB * vB) / total;
  const elasticB = ((mB - mA) * vB + 2 * mA * vA) / total;

  /** The lab can check a part only when the bounciness matches it. */
  const lab = (matches: boolean, value: number) => (matches ? (collided ? value : null) : undefined);
  const stuck = e === 0;
  const elastic = e === 1;

  return {
    stem: 'collisions.exam.stem',
    values: { mA: num(mA, 1), vA: num(vA, 1), mB: num(mB, 1), vB: num(vB, 1) },
    note: vA <= vB ? 'collisions.exam.noImpact' : undefined,
    parts: [
      {
        question: 'collisions.exam.momentum',
        steps: [
          'p = mA·vA + mB·vB',
          line(`= ${num(mA, 1)} × ${term(vA, 1)} + ${num(mB, 1)} × ${term(vB, 1)}`),
          `= ${num(p0)} kg·m/s`,
        ],
        results: [
          {
            label: 'collisions.exam.total',
            book: p0,
            lab: momentum(nowA, nowB, p),
            unit: 'kg·m/s',
            digits: 2,
          },
        ],
      },
      {
        question: 'collisions.exam.stick',
        steps: [
          'v = (mA·vA + mB·vB) ÷ (mA + mB)',
          line(`= ${num(p0)} ÷ ${num(total, 1)} = ${num(common)} m/s`),
          line(`Eₖ = ½ × ${num(mA, 1)} × ${term(vA, 1)}² + ½ × ${num(mB, 1)} × ${term(vB, 1)}² = ${num(before)} J`),
          line(`Eₖ' = ½ × ${num(total, 1)} × ${term(common)}² = ${num(before - lost)} J`),
          `ΔEₖ = ${num(lost)} J`,
        ],
        results: [
          { label: 'collisions.exam.common', book: common, lab: lab(stuck, nowA), unit: 'm/s', digits: 2 },
          {
            label: 'collisions.exam.lostEnergy',
            book: lost,
            lab: lab(stuck, before - kineticEnergy(nowA, nowB, p)),
            unit: 'J',
            digits: 2,
          },
        ],
        note: stuck ? undefined : 'collisions.exam.tryStick',
      },
      {
        question: 'collisions.exam.elastic',
        steps: [
          "vA' = [(mA − mB)vA + 2mB·vB] ÷ (mA + mB)",
          line(`= [${term(mA - mB, 1)} × ${term(vA, 1)} + 2 × ${num(mB, 1)} × ${term(vB, 1)}] ÷ ${num(total, 1)} = ${num(elasticA)} m/s`),
          "vB' = [(mB − mA)vB + 2mA·vA] ÷ (mA + mB)",
          line(`= [${term(mB - mA, 1)} × ${term(vB, 1)} + 2 × ${num(mA, 1)} × ${term(vA, 1)}] ÷ ${num(total, 1)} = ${num(elasticB)} m/s`),
        ],
        results: [
          { label: 'collisions.exam.vA', book: elasticA, lab: lab(elastic, nowA), unit: 'm/s', digits: 2 },
          { label: 'collisions.exam.vB', book: elasticB, lab: lab(elastic, nowB), unit: 'm/s', digits: 2 },
        ],
        note: elastic ? undefined : 'collisions.exam.tryElastic',
      },
    ],
  };
}
