import { Simulation } from '../src/core/simulation';
import type { ExperimentModule, Params } from '../src/core/types';

/** Run a fresh simulation with these settings until `done` says so, or give up. */
export function runUntil(
  experiment: ExperimentModule,
  values: Params,
  done: (sim: Simulation) => boolean,
  seconds = 60,
): Simulation {
  const sim = new Simulation(experiment);
  sim.dispatch({ type: 'load', values });
  sim.dispatch({ type: 'play' });
  for (let t = 0; t < seconds && !done(sim); t += 0.05) {
    if (!sim.running) sim.dispatch({ type: 'play' });
    sim.advance(0.05);
  }
  return sim;
}
