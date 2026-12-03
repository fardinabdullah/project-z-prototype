import { describe, expect, it } from 'vitest';
import { DT } from '../src/core/simulation';
import { collisions } from '../src/experiments/collisions';
import { CART, kineticEnergy, momentum } from '../src/experiments/collisions/physics';

const base = { massA: 1, massB: 2, vA: 1, vB: -0.5, restitution: 1 };

function finish(params: typeof base, dt = DT) {
  let state = collisions.initialState(params);
  for (let i = 0; i * dt < 100 && !collisions.isFinished!(state); i++) {
    state = collisions.step(state, params, i * dt, dt);
    expect(state[1]! - state[0]!).toBeGreaterThan(CART - 1e-9); // never overlap
  }
  const [xA, xB, vA, vB, impactAt, finished] = state as [number, number, number, number, number, number];
  return { xA, xB, vA, vB, impactAt, finished };
}

const setups = [
  base,
  { ...base, massA: 5, massB: 0.1, vA: 3, vB: -3 },
  { ...base, massA: 0.1, massB: 5, vA: 2, vB: 1 },
  { ...base, vA: -0.5, vB: -2 },
];

describe('collision physics', () => {
  it.each(setups.flatMap((s) => [1, 0.5, 0].map((restitution) => ({ ...s, restitution }))))(
    'conserves momentum for %o',
    (params) => {
      const { vA, vB } = finish(params);
      const before = momentum(params.vA, params.vB, params);
      expect(Math.abs(momentum(vA, vB, params) - before)).toBeLessThan(1e-9);
    },
  );

  it.each(setups)('conserves kinetic energy when elastic for %o', (params) => {
    const { vA, vB } = finish(params);
    const before = kineticEnergy(params.vA, params.vB, params);
    expect(Math.abs(kineticEnergy(vA, vB, params) / before - 1)).toBeLessThan(1e-9);
  });

  it('separates at e times the approach speed', () => {
    const { vA, vB } = finish({ ...base, restitution: 0.4 });
    expect(vB - vA).toBeCloseTo(0.4 * 1.5, 9);
  });

  it('leaves the carts stuck together when perfectly inelastic', () => {
    const { xA, xB, vA, vB } = finish({ ...base, vB: 0, restitution: 0 });
    expect(vA).toBeCloseTo(1 / 3, 9);
    expect(vB).toBeCloseTo(vA, 9);
    expect(xB - xA).toBeCloseTo(CART, 9);
  });

  it('finds the exact moment of impact whatever the step size', () => {
    // The gap between the carts is 1.2 m, closing at 1.5 m/s.
    expect(finish(base).impactAt).toBeCloseTo(0.8, 9);
    expect(finish(base, 0.07).impactAt).toBeCloseTo(0.8, 9);
  });

  it('ends without an impact if the carts never meet', () => {
    const { impactAt, finished } = finish({ ...base, vA: -1, vB: 1 });
    expect(impactAt).toBe(-1);
    expect(finished).toBe(1);
  });

  it('ends after two carts stop each other dead', () => {
    expect(finish({ ...base, massB: 1, vB: -1, restitution: 0 }).finished).toBe(1);
  });
});
