import { describe, expect, it } from 'vitest';
import { DT, Simulation } from '../src/core/simulation';
import { projectile } from '../src/experiments/projectile';
import { flight, levelRange } from '../src/experiments/projectile/physics';

const base = { speed: 15, angle: 45, height: 0, gravity: 9.81, drag: 0 };

function land(params: typeof base) {
  let state = projectile.initialState(params);
  for (let i = 0; !projectile.isFinished!(state); i++) {
    state = projectile.step(state, params, i * DT, DT);
    if (i > 1e6) throw new Error('never landed');
  }
  const [range, y, , , peak, time] = state as [number, number, number, number, number, number];
  return { range, y, peak, time };
}

const relativeError = (actual: number, expected: number) => Math.abs(actual / expected - 1);

describe('projectile physics', () => {
  it.each([
    [1, 45, 9.81],
    [15, 10, 9.81],
    [15, 80, 1.62],
    [30, 45, 24.79],
    [30, 60, 0.5],
  ])('has range v²·sin(2θ)/g for %d m/s at %d° with g=%d', (speed, angle, gravity) => {
    const params = { ...base, speed, angle, gravity };
    expect(relativeError(land(params).range, levelRange(params))).toBeLessThan(0.0001);
  });

  it('matches the analytic flight from a height', () => {
    const { range, peak, time } = land({ ...base, speed: 10, angle: 30, height: 10 });
    const expectedTime = (5 + Math.sqrt(25 + 2 * 9.81 * 10)) / 9.81;
    expect(relativeError(time, expectedTime)).toBeLessThan(0.0001);
    expect(relativeError(range, 10 * Math.cos(Math.PI / 6) * expectedTime)).toBeLessThan(0.0001);
    expect(relativeError(peak, 10 + 25 / (2 * 9.81))).toBeLessThan(0.0001);
  });

  it('reaches terminal speed √(g/k) in a long fall with drag', () => {
    const params = { ...base, speed: 1, angle: 0, height: 50, drag: 0.1 };
    let state = projectile.initialState(params);
    for (let i = 0; state[1]! > 1; i++) state = projectile.step(state, params, i * DT, DT);
    expect(relativeError(-state[3]!, Math.sqrt(9.81 / 0.1))).toBeLessThan(0.01);
  });

  it('flies less far with drag', () => {
    expect(land({ ...base, drag: 0.02 }).range).toBeLessThan(land(base).range);
  });

  it.each([
    { angle: 0, height: 0 },
    { angle: 90, height: 0 },
    { angle: 0, height: 50 },
  ])('copes with the extreme launch %o', (extreme) => {
    const { range, y } = land({ ...base, ...extreme });
    expect(y).toBe(0);
    expect(range).toBeGreaterThanOrEqual(0);
  });

  it('sizes the view with a coarse flight that matches the real one', () => {
    const params = { ...base, speed: 30, height: 20, drag: 0.1 };
    expect(relativeError(flight(params).range, land(params).range)).toBeLessThan(0.01);
  });
});

describe('a run that ends', () => {
  it('stops at landing and starts again on play', () => {
    const sim = new Simulation(projectile);
    sim.dispatch({ type: 'play' });
    for (let i = 0; i < 60 * 5; i++) sim.advance(1 / 60);
    expect(sim.running).toBe(false);
    expect(sim.finished).toBe(true);
    sim.dispatch({ type: 'play' });
    expect(sim.time).toBe(0);
    expect(sim.finished).toBe(false);
  });
});
