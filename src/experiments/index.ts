import type { ExperimentModule } from '../core/types';
import { pendulum } from './pendulum';

/** Register new experiments here. */
export const experiments = [pendulum] as const satisfies readonly ExperimentModule[];
