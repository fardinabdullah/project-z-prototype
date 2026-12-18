import type { Simulation } from '../../core/simulation';
import type { Challenge, ChallengeResult } from './types';

/**
 * Runs one challenge: loads its setup, locks what the student may not change,
 * and counts every run that produces a result as one try. Knows nothing about
 * React, so tests can drive it headless.
 */
export class ChallengeRunner {
  challenge: Challenge | null = null;
  seed = 0;
  results: ChallengeResult[] = [];
  solved = false;
  version = 0;
  /** The simulation run that was last counted, so one run is never counted twice. */
  private counted = -1;
  private listeners = new Set<() => void>();

  constructor(
    private readonly sim: Simulation,
    private readonly onSolved: (challenge: Challenge, tries: number) => void = () => {},
  ) {}

  get tries(): number {
    return this.results.length;
  }

  start(challenge: Challenge, seed: number): void {
    this.challenge = challenge;
    this.seed = seed;
    this.results = [];
    this.solved = false;
    this.sim.dispatch({ type: 'lock', keys: [] });
    this.sim.dispatch({ type: 'load', values: challenge.setup(seed) });
    this.sim.dispatch({ type: 'lock', keys: challenge.locked });
    // Running the starting setup as it is also counts as a try.
    this.counted = -1;
    this.emit();
  }

  stop(): void {
    this.challenge = null;
    this.sim.dispatch({ type: 'lock', keys: [] });
    this.emit();
  }

  /**
   * Watch the simulation. Returns a function that stops watching and unlocks,
   * but remembers the challenge, so coming back to challenge mode resumes it.
   */
  attach(): () => void {
    if (this.challenge) {
      // Put back anything changed while away, so the challenge stays fair.
      const fixed = this.challenge.setup(this.seed);
      const values = Object.fromEntries(this.challenge.locked.filter((k) => k in fixed).map((k) => [k, fixed[k]!]));
      this.sim.dispatch({ type: 'setParams', values });
      this.sim.dispatch({ type: 'lock', keys: this.challenge.locked });
    }
    const offTick = this.sim.subscribe('tick', () => this.check());
    const offChange = this.sim.subscribe('change', () => this.check());
    return () => {
      offTick();
      offChange();
      this.sim.dispatch({ type: 'lock', keys: [] });
    };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Called often; acts only when a new run has produced its result. */
  check(): void {
    const { challenge, sim } = this;
    if (!challenge || this.solved || sim.run === this.counted || sim.time === 0) return;
    const result = challenge.check(sim.state, sim.params);
    if (!result) return;
    this.counted = sim.run;
    this.results = [...this.results, result];
    if (result.success) {
      this.solved = true;
      sim.dispatch({ type: 'pause' });
      this.onSolved(challenge, this.tries);
    }
    this.emit();
  }

  private emit(): void {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }
}
