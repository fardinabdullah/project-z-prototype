import type { MentorContent } from '../../features/mentor/types';

/** Kinetic's notes for the pendulum. The words live in i18n/en/mentor.ts and i18n/bn/mentor.ts. */
export const mentor: MentorContent = {
  idle: { text: 'mentor.pendulum.idle', whatIf: 'mentor.pendulum.idle.whatIf' },
  tips: [
    {
      id: 'largeAngle',
      kind: 'misconception',
      when: [{ param: 'angle', min: 30, abs: true }],
      text: 'mentor.pendulum.largeAngle',
      whatIf: 'mentor.pendulum.largeAngle.whatIf',
    },
    {
      id: 'damping',
      kind: 'observation',
      when: [{ param: 'damping', min: 0.01 }],
      text: 'mentor.pendulum.damping',
      whatIf: 'mentor.pendulum.damping.whatIf',
    },
    {
      id: 'mass',
      kind: 'misconception',
      when: [{ param: 'mass', min: 2 }],
      text: 'mentor.pendulum.heavy',
      whatIf: 'mentor.pendulum.heavy.whatIf',
    },
    {
      id: 'gravity',
      kind: 'observation',
      when: [{ param: 'gravity', max: 5 }],
      text: 'mentor.pendulum.weakGravity',
      whatIf: 'mentor.pendulum.weakGravity.whatIf',
    },
    {
      id: 'length',
      kind: 'misconception',
      when: [{ param: 'length', min: 2 }],
      text: 'mentor.pendulum.long',
      whatIf: 'mentor.pendulum.long.whatIf',
    },
  ],
  questions: {
    mass: {
      hints: ['mentor.pendulum.mass.hint1', 'mentor.pendulum.mass.hint2', 'mentor.pendulum.mass.hint3'],
      misconceptions: { less: 'mentor.pendulum.mass.less', more: 'mentor.pendulum.mass.more' },
      whatIf: 'mentor.pendulum.mass.whatIf',
    },
    length: {
      hints: ['mentor.pendulum.len.hint1', 'mentor.pendulum.len.hint2', 'mentor.pendulum.len.hint3'],
      misconceptions: {
        same: 'mentor.pendulum.len.same',
        double: 'mentor.pendulum.len.double',
        more: 'mentor.pendulum.len.more',
      },
      whatIf: 'mentor.pendulum.len.whatIf',
    },
    amplitude: {
      hints: ['mentor.pendulum.amp.hint1', 'mentor.pendulum.amp.hint2', 'mentor.pendulum.amp.hint3'],
      misconceptions: { same: 'mentor.pendulum.amp.same', less: 'mentor.pendulum.amp.less' },
      whatIf: 'mentor.pendulum.amp.whatIf',
    },
    moon: {
      hints: ['mentor.pendulum.moon.hint1', 'mentor.pendulum.moon.hint2', 'mentor.pendulum.moon.hint3'],
      misconceptions: { low: 'mentor.pendulum.moon.low', high: 'mentor.pendulum.moon.high' },
      whatIf: 'mentor.pendulum.moon.whatIf',
    },
  },
};

export const minds = { galileo: 'minds.pendulum.galileo', newton: 'minds.pendulum.newton' } as const;
