import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/simulation';
import { collisions } from '../src/experiments/collisions';
import { pendulum } from '../src/experiments/pendulum';
import { projectile } from '../src/experiments/projectile';
import { challengeUrl, parseChallenge } from '../src/features/challenges/link';
import { ChallengeRunner } from '../src/features/challenges/runner';
import type { ExperimentModule, Params } from '../src/core/types';

/** Start a challenge, apply the student's changes, and run until a result. */
function attempt(experiment: ExperimentModule, id: string, changes: Params, seed = 0) {
  const sim = new Simulation(experiment);
  const solved: number[] = [];
  const runner = new ChallengeRunner(sim, (_c, tries) => solved.push(tries));
  runner.attach();
  runner.start(experiment.challenges!.find((c) => c.id === id)!, seed);
  sim.dispatch({ type: 'setParams', values: changes });
  sim.dispatch({ type: 'play' });
  for (let i = 0; i < 2000 && runner.tries === 0; i++) sim.advance(0.05);
  return { sim, runner, solved };
}

/** The angle that gives the best range from the 20 m tower, to the nearest 0.1°. */
function towerAngle(): number {
  let [best, angle] = [0, 0];
  for (let a = 0; a <= 90; a += 0.1) {
    const rad = (a * Math.PI) / 180;
    const vy = 15 * Math.sin(rad);
    const range = (15 * Math.cos(rad) * (vy + Math.sqrt(vy * vy + 2 * 9.81 * 20))) / 9.81;
    if (range > best) [best, angle] = [range, a];
  }
  return angle;
}

describe('challenges', () => {
  it.each([
    [pendulum, 'period2', { length: 0.994, angle: 5 }],
    [pendulum, 'moonTwin', { length: 0.165, angle: 5 }],
    [projectile, 'marsTarget', { angle: 45, speed: Math.sqrt(20 * 3.71) }],
    [projectile, 'towerBest', { angle: towerAngle() }],
    [collisions, 'stopBoth', { massA: 2, massB: 1, vA: 1, vB: -2, restitution: 0 }],
    [collisions, 'halfEnergy', { massA: 1, massB: 1, vA: 1, vB: 0, restitution: 0 }],
  ] as const)('%s / %s can be solved', (experiment, id, changes) => {
    const { runner, solved } = attempt(experiment, id, changes);
    expect(runner.results.at(-1)).toMatchObject({ success: true });
    expect(solved).toEqual([1]);
  });

  it('counts a wrong run as a try, and only once', () => {
    const { sim, runner } = attempt(pendulum, 'period2', { length: 0.5 });
    expect(runner.tries).toBe(1);
    expect(runner.solved).toBe(false);
    for (let i = 0; i < 100; i++) sim.advance(0.05); // more half-swings, same run
    expect(runner.tries).toBe(1);
    sim.dispatch({ type: 'restart' });
    sim.dispatch({ type: 'play' });
    for (let i = 0; i < 100 && runner.tries === 1; i++) sim.advance(0.05);
    expect(runner.tries).toBe(2);
  });

  it('locks what the challenge fixes', () => {
    const { sim } = attempt(projectile, 'marsTarget', { gravity: 9.81, target: 5, drag: 0.05 }, 57);
    expect(sim.params).toMatchObject({ gravity: 3.71, target: 77, drag: 0 });
    sim.dispatch({ type: 'defaults' });
    expect(sim.params).toMatchObject({ gravity: 3.71, target: 77, speed: 15 });
  });

  it('puts the target where the seed says, the same on every device', () => {
    const marsTarget = projectile.challenges!.find((c) => c.id === 'marsTarget')!;
    expect(marsTarget.setup(57).target).toBe(77);
    expect(marsTarget.setup(57)).toEqual(marsTarget.setup(57));
  });

  it('round-trips share links and rejects bad ones', () => {
    const url = challengeUrl('https://example.org/lab/', 'projectile', { challenge: 'marsTarget', seed: 57, tries: 3 });
    expect(url).toBe('https://example.org/lab/#/projectile?challenge=marsTarget&seed=57&tries=3');
    expect(parseChallenge(url.split('?')[1]!)).toEqual({ challenge: 'marsTarget', seed: 57, tries: 3 });
    expect(parseChallenge('challenge=marsTarget&seed=-4')).toBeNull();
    expect(parseChallenge('challenge=<script>&seed=1')).toBeNull();
    expect(parseChallenge('seed=1')).toBeNull();
    expect(parseChallenge('challenge=period2&seed=2&tries=abc')).toEqual({ challenge: 'period2', seed: 2 });
  });
});

describe('challenge runner across visits', () => {
  it('resumes the challenge and restores fixed values after leaving challenge mode', () => {
    const sim = new Simulation(projectile);
    const runner = new ChallengeRunner(sim);
    const detach = runner.attach();
    runner.start(projectile.challenges!.find((c) => c.id === 'marsTarget')!, 57);
    detach();
    sim.dispatch({ type: 'setParams', values: { gravity: 9.81 } });
    expect(sim.params.gravity).toBe(9.81);
    runner.attach();
    expect(runner.challenge?.id).toBe('marsTarget');
    expect(sim.params).toMatchObject({ gravity: 3.71, target: 77 });
    expect(sim.locked.has('gravity')).toBe(true);
  });
});
