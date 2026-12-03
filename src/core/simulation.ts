import type { ExperimentModule, MotionSample, Params, SimState } from './types';

/** Physics always advances in steps of this size, whatever the screen's frame rate. */
export const DT = 1 / 240;
/** Keep one graph point every N steps (60 per second). */
const SAMPLE_EVERY = 4;
export const HISTORY_SECONDS = 10;
const MAX_SAMPLES = (HISTORY_SECONDS + 1) * 60;
/** After a long stall (e.g. a hidden tab), drop time rather than race to catch up. */
const MAX_FRAME = 0.1;
/** How often numeric readouts refresh; faster is unreadable. */
const TICK_INTERVAL = 0.1;

/**
 * Every user change goes through one of these. Keeping them small and
 * serializable means a future multiplayer mode can send them to a peer.
 */
export type Action =
  | { type: 'setParam'; key: string; value: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'step' }
  | { type: 'restart' }
  | { type: 'defaults' }
  | { type: 'setSpeed'; value: number };

export interface Snapshot {
  experiment: string;
  params: Params;
  state: SimState;
  steps: number;
}

export class Simulation {
  params: Params;
  state: SimState;
  running = false;
  speed = 1;
  history: MotionSample[] = [];
  /** Bumped on each event; React compares these to know when to re-render. */
  versions = { change: 0, tick: 0 };
  private steps = 0;
  private accumulator = 0;
  private sinceTick = 0;
  private listeners = { change: new Set<() => void>(), tick: new Set<() => void>() };

  constructor(readonly experiment: ExperimentModule) {
    this.params = defaultParams(experiment);
    this.state = experiment.initialState(this.params);
    this.record();
  }

  /** Derived from the step count, so rounding errors never pile up. */
  get time(): number {
    return this.steps * DT;
  }

  get current(): MotionSample {
    return { t: this.time, ...this.experiment.sample(this.state, this.params) };
  }

  dispatch(action: Action): void {
    switch (action.type) {
      case 'setParam': {
        const spec = this.experiment.params.find((p) => p.key === action.key);
        if (!spec || !Number.isFinite(action.value)) return;
        const value = Math.min(spec.max, Math.max(spec.min, action.value));
        if (value === this.params[action.key]) return;
        this.params = { ...this.params, [action.key]: value };
        // A changed parameter starts a fresh run, so one run never mixes two
        // setups and its measurements stay meaningful.
        this.restart();
        break;
      }
      case 'play':
        this.running = true;
        break;
      case 'pause':
        this.running = false;
        break;
      case 'step':
        this.running = false;
        for (let i = 0; i < SAMPLE_EVERY; i++) this.stepOnce();
        break;
      case 'restart':
        this.restart();
        break;
      case 'defaults':
        this.params = defaultParams(this.experiment);
        this.restart();
        break;
      case 'setSpeed':
        this.speed = action.value;
        break;
    }
    this.emit('change');
    this.emit('tick');
  }

  /**
   * Called once per rendered frame with the real time elapsed. Runs however many
   * fixed steps fit and carries the remainder over, so a 30 Hz phone and a
   * 144 Hz monitor compute exactly the same motion.
   */
  advance(realSeconds: number): void {
    if (!this.running) return;
    this.accumulator += Math.min(realSeconds, MAX_FRAME) * this.speed;
    while (this.accumulator >= DT) {
      this.stepOnce();
      this.accumulator -= DT;
    }
    this.sinceTick += realSeconds;
    if (this.sinceTick >= TICK_INTERVAL) {
      this.sinceTick = 0;
      this.emit('tick');
    }
  }

  snapshot(): Snapshot {
    const { params, state, steps } = this;
    return { experiment: this.experiment.id, params: { ...params }, state: [...state], steps };
  }

  restore(snapshot: Snapshot): void {
    if (snapshot.experiment !== this.experiment.id) {
      throw new Error('Snapshot is for another experiment');
    }
    this.params = { ...snapshot.params };
    this.state = [...snapshot.state];
    this.steps = snapshot.steps;
    this.accumulator = 0;
    this.history = [];
    this.record();
    this.emit('change');
    this.emit('tick');
  }

  subscribe(channel: 'change' | 'tick', listener: () => void): () => void {
    this.listeners[channel].add(listener);
    return () => {
      this.listeners[channel].delete(listener);
    };
  }

  private stepOnce(): void {
    this.state = this.experiment.step(this.state, this.params, this.time, DT);
    this.steps += 1;
    if (this.steps % SAMPLE_EVERY === 0) this.record();
  }

  private restart(): void {
    this.state = this.experiment.initialState(this.params);
    this.steps = 0;
    this.accumulator = 0;
    this.history = [];
    this.record();
  }

  private record(): void {
    this.history.push(this.current);
    if (this.history.length > MAX_SAMPLES) this.history.shift();
  }

  private emit(channel: 'change' | 'tick'): void {
    this.versions[channel] += 1;
    this.listeners[channel].forEach((listener) => listener());
  }
}

function defaultParams(experiment: ExperimentModule): Params {
  return Object.fromEntries(experiment.params.map((p) => [p.key, p.default]));
}
