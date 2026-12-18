import { describe, expect, it } from 'vitest';
import { DT, Simulation } from '../src/core/simulation';
import type { Params } from '../src/core/types';
import { pendulum } from '../src/experiments/pendulum';
import {
  energy,
  exactPeriod,
  smallAnglePeriod,
  toRadians,
} from '../src/experiments/pendulum/physics';
import { NONE } from '../src/experiments/shared/params';

const base = { length: 1, angle: 5, mass: 1, gravity: 9.81, damping: 0 };

function run(params: Params, seconds: number) {
  let state = pendulum.initialState(params);
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i++) state = pendulum.step(state, params, i * DT, DT);
  return state;
}

function measuredPeriod(params: typeof base): number {
  const expected = exactPeriod(params.length, params.gravity, toRadians(params.angle));
  const period = run(params, 4 * expected)[4]!;
  expect(period).not.toBe(NONE);
  return period;
}

const relativeError = (actual: number, expected: number) => Math.abs(actual / expected - 1);

describe('pendulum physics', () => {
  it.each([
    [0.1, 24.79],
    [1, 9.81],
    [1, 1.62],
    [2, 3.71],
    [3, 0.5],
  ])('matches 2π√(L/g) at 5° for L=%d m, g=%d m/s²', (length, gravity) => {
    const period = measuredPeriod({ ...base, length, gravity });
    expect(relativeError(period, smallAnglePeriod(length, gravity))).toBeLessThan(0.01);
  });

  it.each([-120, 30, 90, 150, 170])('matches the exact period at %d°', (angle) => {
    const period = measuredPeriod({ ...base, angle });
    expect(relativeError(period, exactPeriod(1, 9.81, toRadians(angle)))).toBeLessThan(0.001);
  });

  it.each([-40, 40])('has a first measurement after 1.25 swings from %d°', (angle) => {
    const period = exactPeriod(1, 9.81, toRadians(angle));
    expect(run({ ...base, angle }, 1.2 * period)[4]).toBe(NONE);
    expect(run({ ...base, angle }, 1.3 * period)[4]).toBeCloseTo(period, 3);
  });

  it('departs from the small-angle formula at 90° by the known 18%', () => {
    const ratio = measuredPeriod({ ...base, angle: 90 }) / smallAnglePeriod(1, 9.81);
    expect(ratio).toBeCloseTo(1.18, 2);
  });

  it('conserves energy without damping for two minutes', () => {
    const params = { ...base, angle: 120 };
    const before = energy(pendulum.initialState(params), params);
    expect(relativeError(energy(run(params, 120), params), before)).toBeLessThan(0.0001);
  });

  it('has a period independent of mass in vacuum', () => {
    expect(measuredPeriod({ ...base, mass: 5 })).toBe(measuredPeriod({ ...base, mass: 0.1 }));
  });

  it('matches the analytic damped oscillator at small angles', () => {
    const params = { ...base, angle: 2, damping: 0.3 };
    const t = 5;
    const decay = params.damping / (2 * params.mass);
    const w = Math.sqrt(9.81 - decay ** 2);
    const theta0 = toRadians(2);
    const expected =
      theta0 * Math.exp(-decay * t) * (Math.cos(w * t) + (decay / w) * Math.sin(w * t));
    expect(Math.abs(run(params, t)[0]! - expected)).toBeLessThan(0.01 * theta0);
  });

  it('plots v and a that really are the slopes of x and v', () => {
    const params = { ...base, angle: 60, damping: 0.2 };
    const before = pendulum.sample(run(params, 1 - DT), params)[0]!;
    const now = pendulum.sample(run(params, 1), params)[0]!;
    const after = pendulum.sample(run(params, 1 + DT), params)[0]!;
    expect(Math.abs((after.x - before.x) / (2 * DT) - now.v)).toBeLessThan(0.001);
    expect(Math.abs((after.v - before.v) / (2 * DT) - now.a)).toBeLessThan(0.001);
  });
});

describe('simulation runner', () => {
  it('gives identical motion at different frame rates', () => {
    const at = (fps: number) => {
      const sim = new Simulation(pendulum);
      sim.dispatch({ type: 'play' });
      while (sim.time < 3) sim.advance(1 / fps);
      return sim.history.filter((s) => s.t <= 3);
    };
    expect(at(30)).toEqual(at(144));
  });

  it('continues identically from a snapshot sent as JSON', () => {
    const a = new Simulation(pendulum);
    a.dispatch({ type: 'play' });
    for (let i = 0; i < 100; i++) a.advance(1 / 60);
    const b = new Simulation(pendulum);
    b.restore(JSON.parse(JSON.stringify(a.snapshot())));
    a.dispatch({ type: 'step' });
    b.dispatch({ type: 'step' });
    expect(b.snapshot()).toEqual(a.snapshot());
  });

  it('clamps parameters, ignores invalid ones and restarts on change', () => {
    const sim = new Simulation(pendulum);
    sim.dispatch({ type: 'step' });
    sim.dispatch({ type: 'setParams', values: { length: NaN } });
    expect(sim.params.length).toBe(1);
    expect(sim.time).toBeGreaterThan(0);
    sim.dispatch({ type: 'setParams', values: { length: 99 } });
    expect(sim.params.length).toBe(3);
    expect(sim.time).toBe(0);
  });

  it('keeps the graph history bounded', () => {
    const sim = new Simulation(pendulum);
    sim.dispatch({ type: 'play' });
    for (let i = 0; i < 60 * 30; i++) sim.advance(1 / 60);
    expect(sim.history.length).toBe(660);
  });
});
