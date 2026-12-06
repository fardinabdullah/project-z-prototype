import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/simulation';
import type { ExamResult, ExperimentModule, Params } from '../src/core/types';
import { collisions } from '../src/experiments/collisions';
import { pendulum } from '../src/experiments/pendulum';
import { projectile } from '../src/experiments/projectile';

/** Run a setup until it ends (or for `seconds`), then return the exam results. */
function examAfterRun(experiment: ExperimentModule, values: Params, seconds = 30) {
  const sim = new Simulation(experiment);
  sim.dispatch({ type: 'load', values });
  sim.dispatch({ type: 'play' });
  for (let i = 0; i < seconds * 60 && sim.running; i++) sim.advance(1 / 60);
  return experiment.exam!(sim.state, sim.params);
}

const measured = (results: ExamResult[]) => results.filter((r) => typeof r.lab === 'number');

function expectAgreement(results: ExamResult[], tolerance: number) {
  expect(results.length).toBeGreaterThan(0);
  for (const r of results) expect(Math.abs(r.lab! - r.book)).toBeLessThan(tolerance);
}

describe('exam problems agree with the lab', () => {
  it('pendulum: textbook period matches a small swing within 0.1%', () => {
    const sheet = examAfterRun(pendulum, { length: 0.8, angle: 5, gravity: 3.71 }, 8);
    const [result] = sheet.parts[0]!.results;
    expect(Math.abs(result!.lab! / result!.book - 1)).toBeLessThan(0.001);
    expect(sheet.parts[0]!.note).toBeUndefined();
  });

  it('pendulum: warns that the formula fails at large angles', () => {
    expect(examAfterRun(pendulum, { angle: 60 }, 0).parts[0]!.note).toBe('pendulum.exam.largeAngle');
  });

  it('pendulum: the seconds pendulum really has a 2 s period', () => {
    const sheet = examAfterRun(pendulum, { angle: 5 }, 0);
    const length = sheet.parts[1]!.results[0]!.book;
    const check = examAfterRun(pendulum, { length, angle: 3 }, 6);
    expect(check.parts[0]!.results[0]!.lab).toBeCloseTo(2, 2);
  });

  it('projectile: height, time and range all match from the ground with no air', () => {
    const sheet = examAfterRun(projectile, { speed: 18, angle: 35, gravity: 9.81 });
    expect(sheet.note).toBeUndefined();
    expectAgreement(sheet.parts.flatMap((part) => measured(part.results)), 0.001);
  });

  it('projectile: flags the formulas when launched from a height', () => {
    expect(examAfterRun(projectile, { height: 5 }, 0).note).toBe('projectile.exam.assumptions');
  });

  it.each([
    [0, 'stick'],
    [1, 'elastic'],
  ])('collisions: with e = %d the %s answers match the lab exactly', (restitution) => {
    const sheet = examAfterRun(collisions, { massA: 3, vA: 2, massB: 1.5, vB: -1, restitution });
    const results = sheet.parts.flatMap((part) => measured(part.results));
    expectAgreement(results, 1e-9);
    // Momentum, plus the two quantities of the matching part.
    expect(results).toHaveLength(3);
  });

  it('collisions: says so when the carts never meet', () => {
    expect(examAfterRun(collisions, { vA: -1, vB: 1 }, 0).note).toBe('collisions.exam.noImpact');
  });
});
