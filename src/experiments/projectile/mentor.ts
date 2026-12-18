import type { MentorContent } from '../../features/mentor/types';

/** Kinetic's notes for projectiles. The words live in i18n/en/mentor.ts and i18n/bn/mentor.ts. */
export const mentor: MentorContent = {
  idle: { text: 'mentor.projectile.idle', whatIf: 'mentor.projectile.idle.whatIf' },
  tips: [
    {
      // "45° always goes farthest" is only true from level ground with no air.
      id: 'best45Height',
      kind: 'misconception',
      when: [
        { param: 'angle', min: 44, max: 46 },
        { param: 'height', min: 1 },
      ],
      text: 'mentor.projectile.best45Height',
      whatIf: 'mentor.projectile.best45Height.whatIf',
    },
    {
      id: 'best45Drag',
      kind: 'misconception',
      when: [
        { param: 'angle', min: 44, max: 46 },
        { param: 'drag', min: 0.005 },
      ],
      text: 'mentor.projectile.best45Drag',
      whatIf: 'mentor.projectile.best45Drag.whatIf',
    },
    {
      id: 'drag',
      kind: 'observation',
      when: [{ param: 'drag', min: 0.005 }],
      text: 'mentor.projectile.drag',
      whatIf: 'mentor.projectile.drag.whatIf',
    },
    {
      id: 'steep',
      kind: 'observation',
      when: [{ param: 'angle', min: 70 }],
      text: 'mentor.projectile.steep',
      whatIf: 'mentor.projectile.steep.whatIf',
    },
    {
      id: 'weakGravity',
      kind: 'observation',
      when: [{ param: 'gravity', max: 2 }],
      text: 'mentor.projectile.moon',
      whatIf: 'mentor.projectile.moon.whatIf',
    },
  ],
  questions: {
    complementary: {
      hints: ['mentor.projectile.pair.hint1', 'mentor.projectile.pair.hint2', 'mentor.projectile.pair.hint3'],
      misconceptions: { less: 'mentor.projectile.pair.less', more: 'mentor.projectile.pair.more' },
      whatIf: 'mentor.projectile.pair.whatIf',
    },
    height: {
      hints: ['mentor.projectile.tower.hint1', 'mentor.projectile.tower.hint2', 'mentor.projectile.tower.hint3'],
      misconceptions: { less: 'mentor.projectile.tower.less', same: 'mentor.projectile.tower.same' },
      whatIf: 'mentor.projectile.tower.whatIf',
    },
    drag: {
      hints: ['mentor.projectile.air.hint1', 'mentor.projectile.air.hint2', 'mentor.projectile.air.hint3'],
      misconceptions: { less: 'mentor.projectile.air.less', same: 'mentor.projectile.air.same' },
      whatIf: 'mentor.projectile.air.whatIf',
    },
    range: {
      hints: ['mentor.projectile.range.hint1', 'mentor.projectile.range.hint2', 'mentor.projectile.range.hint3'],
      misconceptions: { low: 'mentor.projectile.range.low', high: 'mentor.projectile.range.high' },
      whatIf: 'mentor.projectile.range.whatIf',
    },
  },
};

export const minds = { galileo: 'minds.projectile.galileo', newton: 'minds.projectile.newton' } as const;
