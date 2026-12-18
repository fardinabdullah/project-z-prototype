import { describe, expect, it } from 'vitest';
import { collisions } from '../src/experiments/collisions';
import { pendulum } from '../src/experiments/pendulum';
import { projectile } from '../src/experiments/projectile';
import { fitRows, leastSquares, rowFrom, toCsv } from '../src/features/data/data';
import type { Row } from '../src/features/data/types';
import { runUntil } from './helpers';

const recorded = (experiment: typeof pendulum, values: Record<string, number>) =>
  rowFrom(runUntil(experiment, values, (sim) => rowFrom(sim) !== null))!;

describe('lab notebook', () => {
  it('fits an exact line exactly', () => {
    const fit = leastSquares([1, 2, 3, 4].map((x) => ({ x, y: 3 * x - 2 })))!;
    expect(fit.slope).toBeCloseTo(3, 12);
    expect(fit.intercept).toBeCloseTo(-2, 12);
    expect(fit.r2).toBeCloseTo(1, 12);
    expect(leastSquares([{ x: 1, y: 1 }, { x: 1, y: 2 }])).toBeNull();
  });

  it('measures g from T² against L to within 1%', () => {
    const rows = [0.5, 1, 1.5, 2].map((length) => recorded(pendulum, { length, angle: 5 }));
    const spec = pendulum.fits![0]!;
    const fit = fitRows(spec, rows)!;
    expect(spec.result!.from(fit.slope, fit.intercept, rows)! / 9.81 - 1).toBeLessThan(0.01);
    expect(fit.r2).toBeGreaterThan(0.9999);
  });

  it('measures g from range against v² to within 1%', () => {
    const rows = [8, 12, 16, 20].map((speed) => recorded(projectile, { speed, angle: 30 }));
    const spec = projectile.fits!.find((f) => f.id === 'rangeSpeed')!;
    const fit = fitRows(spec, rows)!;
    expect(Math.abs(spec.result!.from(fit.slope, fit.intercept, rows)! / 9.81 - 1)).toBeLessThan(0.01);
  });

  it('shows momentum conserved: slope 1 in every kind of collision', () => {
    const setups: Record<string, number>[] = [
      { vA: 1, vB: -1, restitution: 1 },
      { vA: 1.5, vB: 0, restitution: 0.5 },
      { vA: 2, vB: 0.5, restitution: 0 },
      { vA: 0.5, vB: -1.5, massA: 4, restitution: 0.3 },
    ];
    const rows = setups.map((v) => recorded(collisions, v));
    const fit = fitRows(collisions.fits![0]!, rows)!;
    expect(fit.slope).toBeCloseTo(1, 6);
  });

  it('waits for a result before a run can be recorded', () => {
    const sim = runUntil(pendulum, { length: 1 }, () => true);
    expect(rowFrom(sim)).toBeNull();
  });

  it('writes CSV that spreadsheets read, in plain digits', () => {
    const rows: Row[] = [{ length: 1, period: 2.0064 }, { length: 0.5, period: 1.4187 }];
    const csv = toCsv(
      [
        { key: 'length', label: 'দৈর্ঘ্য', unit: 'm', digits: 2 },
        { key: 'period', label: 'Period, "T"', unit: 's', digits: 3 },
      ],
      rows,
    );
    expect(csv).toBe('দৈর্ঘ্য (m),"Period, ""T"" (s)"\r\n1,2.0064\r\n0.5,1.4187\r\n');
  });
});
