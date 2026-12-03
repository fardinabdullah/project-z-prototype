/** Returns d(state)/dt. Must be a pure function. */
export type Derivative = (state: readonly number[]) => number[];

/**
 * One classical 4th-order Runge-Kutta step.
 *
 * Euler's method uses only the slope at the start of the step, so a pendulum
 * steadily gains energy. RK4 samples the slope four times (start, middle twice,
 * end) and averages them; the error per step shrinks like dt^5.
 *
 * Why not a symplectic method? Those conserve energy beautifully, but only for
 * forces that depend on position alone. Damping and drag depend on velocity.
 */
export function rk4(state: readonly number[], dt: number, f: Derivative): number[] {
  const nudge = (k: readonly number[], h: number) => state.map((s, i) => s + h * k[i]!);
  const k1 = f(state);
  const k2 = f(nudge(k1, dt / 2));
  const k3 = f(nudge(k2, dt / 2));
  const k4 = f(nudge(k3, dt));
  return state.map((s, i) => s + (dt / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
}
