import type { Simulation } from '../../core/simulation';
import type { PredictionQuestion } from '../../core/types';

export const STAGES = ['predict', 'run', 'compare', 'explain'] as const;
export type Stage = (typeof STAGES)[number];

/**
 * Takes one question at a time through Predict, Run, Compare, Explain. It drives
 * the simulation but knows nothing about React, so tests can run it headless.
 */
export class PredictionRunner {
  stage: Stage = 'predict';
  /** A number, or the id of the chosen option. */
  prediction: number | string | null = null;
  /** One measurement per finished run. */
  results: number[] = [];
  /** Index of the chosen reason in the Explain stage. */
  reason: number | null = null;
  explained = false;
  /** Counts loaded questions, so each attempt is rewarded once. */
  attempt = 0;
  /** Bumped on every change; React compares it to know when to re-render. */
  version = 0;
  private index = 0;
  private listeners = new Set<() => void>();

  constructor(private readonly sim: Simulation) {}

  get question(): PredictionQuestion {
    return this.sim.experiment.questions[this.index]!;
  }

  /** The run on show: the current one, or the last once all are finished. */
  get runIndex(): number {
    return Math.min(this.results.length, this.question.runs.length - 1);
  }

  /** What the lab found, in the same form as `prediction`. */
  get outcome(): number | string {
    const { answer } = this.question;
    return answer.kind === 'number' ? this.results.at(-1)! : answer.resolve(this.results);
  }

  /** Relative error of a numeric prediction. */
  get error(): number {
    return Math.abs(Number(this.prediction) / Number(this.outcome) - 1);
  }

  get correct(): boolean {
    const { answer } = this.question;
    return answer.kind === 'number'
      ? this.error <= answer.tolerance
      : this.prediction === this.outcome;
  }

  /** Take control of the simulation. Returns a function that lets go. */
  attach(): () => void {
    const detach = this.sim.subscribe('tick', () => this.check());
    this.sim.dispatch({ type: 'setSpeed', value: 1 });
    this.load(this.index);
    return () => {
      detach();
      this.sim.dispatch({ type: 'pause' });
    };
  }

  next(): void {
    this.load((this.index + 1) % this.sim.experiment.questions.length);
  }

  run(prediction: number | string): void {
    if (this.stage !== 'predict') return;
    this.prediction = prediction;
    this.stage = 'run';
    this.sim.dispatch({ type: 'play' });
    this.emit();
  }

  explain(): void {
    if (this.stage !== 'compare') return;
    this.stage = 'explain';
    this.emit();
  }

  chooseReason(index: number): void {
    this.reason = index;
    if (this.question.why.options[index]?.correct) this.explained = true;
    this.emit();
  }

  showExplanation(): void {
    this.explained = true;
    this.emit();
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private load(index: number): void {
    this.attempt += 1;
    this.index = index;
    this.stage = 'predict';
    this.prediction = null;
    this.results = [];
    this.reason = null;
    this.explained = false;
    this.sim.dispatch({ type: 'load', values: this.question.runs[0]!.params });
    this.emit();
  }

  /** Has the current run produced its measurement yet? */
  private check(): void {
    if (this.stage !== 'run') return;
    const result = this.question.measure(this.sim.state, this.sim.params);
    if (result === null) return;

    this.results = [...this.results, result];
    const following = this.question.runs[this.results.length];
    if (following) {
      this.sim.dispatch({ type: 'load', values: following.params });
      this.sim.dispatch({ type: 'play' });
    } else {
      this.stage = 'compare';
      this.sim.dispatch({ type: 'pause' });
    }
    this.emit();
  }

  private emit(): void {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }
}
