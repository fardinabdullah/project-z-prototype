import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/simulation';
import { experiments } from '../src/experiments';
import { PredictionRunner } from '../src/features/predict/runner';

/**
 * The answers the written explanations rely on. The app never uses this table:
 * it resolves each answer from the simulation, and this checks the two agree.
 */
const expected: Record<string, string | number> = {
  'pendulum/mass': 'same',
  'pendulum/length': 'some',
  'pendulum/amplitude': 'more',
  'pendulum/moon': 4.95,
  'projectile/complementary': 'same',
  'projectile/height': 'more',
  'projectile/drag': 'more',
  'projectile/range': 19.98,
  'collisions/equal': 'stops',
  'collisions/heavy': 'back',
  'collisions/stick': 1,
  'collisions/energy': 'half',
};

const cases = experiments.flatMap((e) => e.questions.map((q, i) => ({ e, q, i, id: `${e.id}/${q.id}` })));

function start(index: number, experiment: (typeof experiments)[number]) {
  const sim = new Simulation(experiment);
  const runner = new PredictionRunner(sim);
  const detach = runner.attach();
  for (let i = 0; i < index; i++) runner.next();
  const runToCompare = () => {
    for (let i = 0; i < 60 * 30 && runner.stage === 'run'; i++) sim.advance(1 / 60);
  };
  return { sim, runner, detach, runToCompare };
}

describe('prediction questions', () => {
  it('has an expected answer for every question', () => {
    expect(cases.map((c) => c.id).sort()).toEqual(Object.keys(expected).sort());
  });

  it.each(cases)('$id: the lab finds the expected answer', ({ e, i, id }) => {
    const { runner, runToCompare } = start(i, e);
    const answer = expected[id]!;
    runner.run(answer);
    runToCompare();
    expect(runner.stage).toBe('compare');
    if (typeof answer === 'number') expect(runner.error).toBeLessThan(0.01);
    else expect(runner.outcome).toBe(answer);
    expect(runner.correct).toBe(true);
  });

  it.each(cases)('$id: has exactly one correct reason', ({ q }) => {
    expect(q.why.options.filter((o) => o.correct)).toHaveLength(1);
  });
});

describe('prediction runner', () => {
  it('goes through all four stages and on to a clean next question', () => {
    const { sim, runner, runToCompare } = start(0, experiments[0]);
    expect(runner.stage).toBe('predict');
    expect(sim.running).toBe(false);

    runner.run('more');
    runToCompare();
    expect(runner.results).toHaveLength(2);
    expect(runner.correct).toBe(false);
    expect(sim.running).toBe(false);

    runner.explain();
    runner.chooseReason(0);
    expect(runner.explained).toBe(false);
    runner.chooseReason(1);
    expect(runner.explained).toBe(true);

    runner.next();
    expect(runner).toMatchObject({ stage: 'predict', prediction: null, results: [], reason: null });
    expect(sim.time).toBe(0);
  });

  it('marks a numeric prediction outside the tolerance as wrong', () => {
    const { runner, runToCompare } = start(3, experiments[0]);
    runner.run(12);
    runToCompare();
    expect(runner.correct).toBe(false);
  });

  it('leaves the simulation alone once detached', () => {
    const { sim, runner, detach } = start(0, experiments[0]);
    runner.run('same');
    detach();
    sim.dispatch({ type: 'play' });
    for (let i = 0; i < 600; i++) sim.advance(1 / 60);
    expect(runner.results).toEqual([]);
  });
});
