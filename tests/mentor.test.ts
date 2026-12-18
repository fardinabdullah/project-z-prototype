import { describe, expect, it } from 'vitest';
import { experiments } from '../src/experiments';
import { getMentorResponse, holds } from '../src/features/mentor/engine';
import type { MentorState } from '../src/features/mentor/types';
import { t } from '../src/i18n';

const defaults = (id: string) =>
  Object.fromEntries(experiments.find((e) => e.id === id)!.params.map((p) => [p.key, p.default]));

const base = (experiment: string, extra: Partial<MentorState> = {}): MentorState => ({
  experiment,
  mode: 'explore',
  params: defaults(experiment),
  introSeen: true,
  hintLevel: 0,
  dismissed: [],
  ...extra,
});

/** The option the lab produces for each question; see predict.test.ts. */
const LAB_ANSWER: Record<string, string> = {
  'pendulum/mass': 'same',
  'pendulum/length': 'some',
  'pendulum/amplitude': 'more',
  'projectile/complementary': 'same',
  'projectile/height': 'more',
  'projectile/drag': 'more',
  'collisions/equal': 'stops',
  'collisions/heavy': 'back',
  'collisions/energy': 'half',
};

describe('mentor Kinetic', () => {
  it('introduces itself first, with the words from the brief', () => {
    const response = getMentorResponse(base('pendulum', { introSeen: false }));
    expect(response.kind).toBe('intro');
    expect(response.text).toMatch(/^I'm Kinetic, a learning guide inspired by the work of Sir Isaac Newton/);
    expect(response.text).toContain("I'm not a replica of Newton.");
  });

  it('gives the same answer for the same state', () => {
    const state = base('projectile', { params: { ...defaults('projectile'), angle: 45, height: 20 } });
    expect(getMentorResponse(state)).toEqual(getMentorResponse(structuredClone(state)));
  });

  it('catches "heavier pendulums swing faster"', () => {
    const response = getMentorResponse(
      base('pendulum', {
        mode: 'predict',
        predict: { question: 'mass', stage: 'compare', prediction: 'less', outcome: 'same', correct: false },
      }),
    );
    expect(response.kind).toBe('misconception');
    expect(response.text).toBe(t('mentor.pendulum.mass.less'));
    expect(response.whatIf).toBe(t('mentor.pendulum.mass.whatIf'));
  });

  it('catches "45° always goes farthest" from a height or with drag', () => {
    const fromTower = getMentorResponse(
      base('projectile', { params: { ...defaults('projectile'), angle: 45, height: 20 } }),
    );
    expect(fromTower).toMatchObject({ kind: 'misconception', id: 'best45Height' });
    expect(fromTower.text).toContain('20 m');

    const withDrag = getMentorResponse(
      base('projectile', { params: { ...defaults('projectile'), angle: 45, drag: 0.05 } }),
    );
    expect(withDrag).toMatchObject({ kind: 'misconception', id: 'best45Drag' });

    const level = getMentorResponse(base('projectile', { params: { ...defaults('projectile'), angle: 45 } }));
    expect(level.id).not.toMatch(/^best45/);
  });

  it('warns about a large swing, whichever side it starts on', () => {
    const left = getMentorResponse(base('pendulum', { params: { ...defaults('pendulum'), angle: -60 } }));
    expect(left.id).toBe('largeAngle');
    expect(left.text).toContain('60°');
    const small = getMentorResponse(base('pendulum', { params: { ...defaults('pendulum'), angle: 10 } }));
    expect(small.kind).toBe('idle');
  });

  it('moves on to the next tip once one is closed', () => {
    const params = { ...defaults('pendulum'), angle: 60, damping: 0.2 };
    expect(getMentorResponse(base('pendulum', { params })).id).toBe('largeAngle');
    expect(getMentorResponse(base('pendulum', { params, dismissed: ['largeAngle'] })).id).toBe('damping');
  });

  it('notices carts that will never meet', () => {
    const params = { ...defaults('collisions'), vA: 0.5, vB: 1 };
    expect(getMentorResponse(base('collisions', { params })).id).toBe('noImpact');
  });

  it('climbs the hint ladder from nudge to explanation', () => {
    const at = (hintLevel: number) =>
      getMentorResponse(
        base('collisions', {
          mode: 'predict',
          hintLevel,
          predict: { question: 'stick', stage: 'predict', prediction: null },
        }),
      );
    expect(at(0)).toMatchObject({ kind: 'hint', hints: { shown: 0, total: 3 } });
    expect(at(1).text).toBe(t('mentor.collisions.stick.hint1'));
    expect(at(3).text).toBe(t('mentor.collisions.stick.hint3'));
    expect(at(9).hints).toEqual({ shown: 3, total: 3 });
  });

  it('tells a number answer that was too low from one too high', () => {
    const answer = (prediction: number) =>
      getMentorResponse(
        base('pendulum', {
          mode: 'predict',
          predict: { question: 'moon', stage: 'compare', prediction, outcome: 4.95, correct: false },
        }),
      ).text;
    expect(answer(2)).toBe(t('mentor.pendulum.moon.low'));
    expect(answer(12)).toBe(t('mentor.pendulum.moon.high'));
  });

  it('coaches every prediction question, with a reply for every wrong answer', () => {
    for (const experiment of experiments) {
      for (const question of experiment.questions) {
        const coaching = experiment.mentor?.questions[question.id];
        expect(coaching, `${experiment.id}/${question.id}`).toBeDefined();
        const wrong =
          question.answer.kind === 'number'
            ? ['low', 'high']
            : question.answer.options
                .map((o) => o.id)
                .filter((id) => id !== LAB_ANSWER[`${experiment.id}/${question.id}`]);
        for (const id of wrong) {
          // The length question has a near miss ('some' vs 'more'/'double') that each get a reply.
          expect(coaching!.misconceptions[id], `${experiment.id}/${question.id}/${id}`).toBeDefined();
        }
      }
    }
  });

  it('only refers to parameters that exist', () => {
    for (const experiment of experiments) {
      const keys = experiment.params.map((p) => p.key);
      for (const tip of experiment.mentor!.tips) {
        for (const condition of tip.when) {
          const names = 'param' in condition ? [condition.param] : 'atMost' in condition ? condition.atMost : condition.same;
          for (const name of names) expect(keys, `${experiment.id}/${tip.id}`).toContain(name);
        }
      }
    }
  });

  it('evaluates conditions', () => {
    expect(holds({ param: 'x', min: 1, max: 2 }, { x: 1 })).toBe(true);
    expect(holds({ param: 'x', min: 1, max: 2 }, { x: 2.5 })).toBe(false);
    expect(holds({ param: 'x', min: 30, abs: true }, { x: -40 })).toBe(true);
    expect(holds({ atMost: ['a', 'b'] }, { a: 1, b: 1 })).toBe(true);
    expect(holds({ same: ['a', 'b'] }, { a: 1, b: 2 })).toBe(false);
    expect(holds({ param: 'missing', min: 0 }, {})).toBe(false);
  });
});
