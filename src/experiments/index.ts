import type { ExperimentModule } from '../core/types';
import { collisions } from './collisions';
import { pendulum } from './pendulum';
import { projectile } from './projectile';

/** Register new experiments here. The first one is the default page. */
export const experiments: readonly [ExperimentModule, ...ExperimentModule[]] = [
  pendulum,
  projectile,
  collisions,
];
