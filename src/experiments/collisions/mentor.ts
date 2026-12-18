import type { MentorContent } from '../../features/mentor/types';

/** Kinetic's notes for collisions. The words live in i18n/en/mentor.ts and i18n/bn/mentor.ts. */
export const mentor: MentorContent = {
  idle: { text: 'mentor.collisions.idle', whatIf: 'mentor.collisions.idle.whatIf' },
  tips: [
    {
      // A behind B and no faster: they never meet.
      id: 'noImpact',
      kind: 'misconception',
      when: [{ atMost: ['vA', 'vB'] }],
      text: 'mentor.collisions.noImpact',
      whatIf: 'mentor.collisions.noImpact.whatIf',
    },
    {
      id: 'stick',
      kind: 'misconception',
      when: [{ param: 'restitution', max: 0 }],
      text: 'mentor.collisions.stick',
      whatIf: 'mentor.collisions.stick.whatIf',
    },
    {
      id: 'swap',
      kind: 'observation',
      when: [{ same: ['massA', 'massB'] }, { param: 'restitution', min: 1 }],
      text: 'mentor.collisions.swap',
      whatIf: 'mentor.collisions.swap.whatIf',
    },
    {
      id: 'elastic',
      kind: 'observation',
      when: [{ param: 'restitution', min: 1 }],
      text: 'mentor.collisions.elastic',
      whatIf: 'mentor.collisions.elastic.whatIf',
    },
  ],
  questions: {
    equal: {
      hints: ['mentor.collisions.equal.hint1', 'mentor.collisions.equal.hint2', 'mentor.collisions.equal.hint3'],
      misconceptions: { forward: 'mentor.collisions.equal.forward', back: 'mentor.collisions.equal.back' },
      whatIf: 'mentor.collisions.equal.whatIf',
    },
    heavy: {
      hints: ['mentor.collisions.heavy.hint1', 'mentor.collisions.heavy.hint2', 'mentor.collisions.heavy.hint3'],
      misconceptions: { forward: 'mentor.collisions.heavy.forward', stops: 'mentor.collisions.heavy.stops' },
      whatIf: 'mentor.collisions.heavy.whatIf',
    },
    stick: {
      hints: ['mentor.collisions.stick.hint1', 'mentor.collisions.stick.hint2', 'mentor.collisions.stick.hint3'],
      misconceptions: { low: 'mentor.collisions.stickq.low', high: 'mentor.collisions.stickq.high' },
      whatIf: 'mentor.collisions.stickq.whatIf',
    },
    energy: {
      hints: ['mentor.collisions.loss.hint1', 'mentor.collisions.loss.hint2', 'mentor.collisions.loss.hint3'],
      misconceptions: { all: 'mentor.collisions.loss.all', none: 'mentor.collisions.loss.none' },
      whatIf: 'mentor.collisions.loss.whatIf',
    },
  },
};

export const minds = { galileo: 'minds.collisions.galileo', newton: 'minds.collisions.newton' } as const;
