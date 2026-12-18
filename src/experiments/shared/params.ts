import type { ParamSpec } from '../../core/types';

/** Marks a time or measurement that has not happened yet. */
export const NONE = -1;

export const gravity: ParamSpec = {
  key: 'gravity',
  label: 'common.gravity',
  unit: 'm/s²',
  min: 0.5,
  max: 25,
  step: 0.01,
  default: 9.81,
  presets: [
    { label: 'common.earth', value: 9.81 },
    { label: 'common.moon', value: 1.62 },
    { label: 'common.mars', value: 3.71 },
    { label: 'common.jupiter', value: 24.79 },
  ],
};

/** Compare a second measurement with the first; under 1% apart counts as the same. */
export function trend(results: readonly number[]): 'less' | 'same' | 'more' {
  const ratio = results[1]! / results[0]!;
  if (Math.abs(ratio - 1) < 0.01) return 'same';
  return ratio > 1 ? 'more' : 'less';
}
