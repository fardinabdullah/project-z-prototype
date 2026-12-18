import type { TextKey } from '../i18n';
import type { Challenge } from '../features/challenges/types';
import type { FitSpec, ResultSpec } from '../features/data/types';
import type { MentorContent } from '../features/mentor/types';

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
  /** Set by challenges, never shown as a control. */
  hidden?: boolean;
}

/** What the live graphs plot: position, velocity, acceleration. */
export interface Motion {
  x: number;
  v: number;
  a: number;
}

/** One moment of a run, with one Motion per channel (e.g. cart A and cart B). */
export interface MotionSample {
  t: number;
  channels: readonly Motion[];
}

export type Range = readonly [min: number, max: number];

export interface Channel {
  /** Shown in the graph's channel switch; unused if there is only one. */
  name: TextKey;
  labels: { x: TextKey; v: TextKey; a: TextKey };
}

/** The parts of a simulation an experiment needs in order to draw itself. */
export interface Scene {
  state: SimState;
  params: Params;
  history: readonly MotionSample[];
}

export interface DragInput {
  /** What `grab` returned when the drag began. */
  handle: string;
  from: Point;
  point: Point;
  view: Viewport;
  /** Parameters when the drag began. */
  params: Params;
}

/** One pass through Predict, Run, Compare, Explain. */
export interface PredictionQuestion {
  id: string;
  prompt: TextKey;
  /** One run, or two to compare. Unlisted parameters keep their defaults. */
  runs: readonly { label: TextKey; params: Params }[];
  measured: { label: TextKey; unit: string; digits: number };
  /** The measured value once the run has produced it, otherwise null. */
  measure(state: SimState, params: Params): number | null;
  answer:
    | { kind: 'number'; /** Allowed relative error, e.g. 0.05. */ tolerance: number }
    | {
        kind: 'choice';
        options: readonly { id: string; label: TextKey }[];
        /** Which option the measurements support. The lab decides, not a stored answer. */
        resolve(results: readonly number[]): string;
      };
  why: {
    prompt: TextKey;
    options: readonly { label: TextKey; reply: TextKey; correct?: boolean }[];
  };
  explanation: TextKey;
}

/** One quantity in an exam answer: the textbook result beside the lab's. */
export interface ExamResult {
  label?: TextKey;
  book: number;
  /** Measured value; null if not measured yet, undefined if this setup can't show it. */
  lab?: number | null;
  unit: string;
  digits: number;
}

export interface ExamPart {
  question: TextKey;
  /** Worked solution, one line each, numbers already filled in. */
  steps: string[];
  results: ExamResult[];
  /** A written answer, for parts that ask "explain". */
  answer?: TextKey;
  note?: TextKey;
}

/** A board-exam style problem built from the current setup and run. */
export interface ExamSheet {
  stem: TextKey;
  /** Fills the {placeholders} in every text of the sheet. */
  values: Record<string, string>;
  note?: TextKey;
  parts: ExamPart[];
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
  /** Short name for the experiment switcher. */
  navTitle: TextKey;
  summary: TextKey;
  canvasLabel: TextKey;
  dragHint: TextKey;
  /** Where the drawing leaves room for the hint. Default: the top left corner. */
  hintPosition?: 'middle';
  params: readonly ParamSpec[];
  channels: readonly Channel[];
  questions: readonly PredictionQuestion[];

  initialState(params: Params): SimState;
  /** Advance by dt. Pure: the same inputs always give the same output. */
  step(state: SimState, params: Params, t: number, dt: number): SimState;
  /** True once nothing more will happen; the run then stops by itself. */
  isFinished?(state: SimState): boolean;
  /** One Motion per channel, in the same order as `channels`. */
  sample(state: SimState, params: Params): Motion[];
  /** Expected range of each quantity, so graph axes do not jump around. */
  graphRanges(params: Params, channel: number): { x: Range; v: Range; a: Range };
  /** Length of a whole run in seconds. Omit for endless motion: the graph scrolls. */
  graphSpan?(params: Params): number;
  /** An instantaneous velocity change, whose acceleration cannot be plotted. */
  impact?(state: SimState, params: Params): { t: number; dv: readonly number[] } | null;
  readouts(state: SimState, params: Params, t: number): Readout[];
  exam?(state: SimState, params: Params): ExamSheet;
  /** What the mentor Kinetic knows about this experiment. */
  mentor?: MentorContent;
  /** Goals to reach in as few runs as possible, shareable by link. */
  challenges?: readonly Challenge[];
  /** Results the lab notebook can record from a finished run. */
  results?: readonly ResultSpec[];
  /** Straight-line fits that turn recorded runs into a law, e.g. T² against L. */
  fits?: readonly FitSpec[];
  /** How this experiment connects to Galileo's and Newton's work. */
  minds?: { galileo: TextKey; newton: TextKey };

  draw(ctx: CanvasRenderingContext2D, view: Viewport, scene: Scene): void;
  /** Name of the thing at this point that can be dragged, or null. */
  grab(point: Point, view: Viewport, scene: Scene): string | null;
  /** Parameter changes produced by a drag. */
  drag(input: DragInput): Params;
}
