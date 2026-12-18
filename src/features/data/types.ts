import type { Params, SimState } from '../../core/types';
import type { TextKey } from '../../i18n';

/** A result worth writing in the lab notebook, known once a run has produced it. */
export interface ResultSpec {
  key: string;
  label: TextKey;
  unit: string;
  digits: number;
  get(state: SimState, params: Params): number | null;
}

/** One recorded run: every parameter and every result, by key. */
export type Row = Readonly<Record<string, number>>;

/**
 * A straight-line fit of y against x, where each axis is a column raised to a
 * power (T² against L, say). `result` turns the slope into a physical quantity.
 */
export interface FitSpec {
  id: string;
  label: TextKey;
  x: { key: string; power: 1 | 2 };
  y: { key: string; power: 1 | 2 };
  result?: {
    label: TextKey;
    unit: string;
    digits: number;
    from(slope: number, intercept: number, rows: readonly Row[]): number | null;
  };
  /** When the fit means something, e.g. "only with no drag". */
  note?: TextKey;
}
