import type { TextKey } from '../i18n';

/** Parameter values, in the units declared by each ParamSpec. */
export type Params = Readonly<Record<string, number>>;

/** Plain numbers only, so it can be copied, saved or sent to another device. */
export type SimState = readonly number[];

export interface ParamSpec {
  key: string;
  label: TextKey;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
  /** Optional one-click values, e.g. gravity on the Moon. */
  presets?: readonly { label: TextKey; value: number }[];
}

/** What the live graphs plot: position, velocity, acceleration. */
export interface MotionSample {
  t: number;
  x: number;
  v: number;
  a: number;
}

export interface Readout {
  label: TextKey;
  /** null means "not measured yet". */
  value: number | null;
  unit: string;
  digits: number;
  emphasis?: boolean;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Everything the lab needs to know about one experiment. The shell never
 * mentions pendulums: to add an experiment, write one of these and register it
 * in experiments/index.ts.
 */
export interface ExperimentModule {
  id: string;
  title: TextKey;
  summary: TextKey;
  canvasLabel: TextKey;
  dragHint: TextKey;
  params: readonly ParamSpec[];
  graphLabels: { x: TextKey; v: TextKey; a: TextKey };

  initialState(params: Params): SimState;
  /** Advance by dt. Pure: the same inputs always give the same output. */
  step(state: SimState, params: Params, t: number, dt: number): SimState;
  sample(state: SimState, params: Params): Omit<MotionSample, 't'>;
  /** Largest expected |x|, |v|, |a|, so graph axes do not jump around. */
  graphLimits(params: Params): { x: number; v: number; a: number };
  readouts(state: SimState, params: Params, t: number): Readout[];

  draw(ctx: CanvasRenderingContext2D, view: Viewport, state: SimState, params: Params): void;
  /** Can a drag start here? */
  canGrab(point: Point, view: Viewport, state: SimState, params: Params): boolean;
  /** Parameter change produced by dragging to this point. */
  drag(point: Point, view: Viewport, params: Params): { key: string; value: number };
}
