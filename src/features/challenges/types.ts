import type { Params, SimState } from '../../core/types';
import type { TextKey } from '../../i18n';

export interface ChallengeResult {
  value: number;
  success: boolean;
}

/**
 * A goal to reach in as few runs as possible. Every run that produces a result
 * counts as one try. Defined as data in each experiment's challenges.ts.
 */
export interface Challenge {
  id: string;
  title: TextKey;
  /** The goal; may quote values from `values`, e.g. {target}. */
  goal: TextKey;
  /** The starting setup. The seed varies it for challenges with a random target. */
  setup(seed: number): Params;
  /** Parameters the student may not change. */
  locked: readonly string[];
  measured: { label: TextKey; unit: string; digits: number };
  /** The result of the current run once it is known, else null. */
  check(state: SimState, params: Params): ChallengeResult | null;
  /** Numbers for the goal text. */
  values?(params: Params): Record<string, number>;
}
