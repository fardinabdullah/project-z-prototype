import { describe, expect, it } from 'vitest';
import { EMPTY, XP, apply, parse, shift, streak } from '../src/features/progress/progress';

const day = '2026-12-18';

describe('progress', () => {
  it('gives full XP the first time and a little for repeats', () => {
    const first = apply(EMPTY, { type: 'loop', experiment: 'pendulum', question: 'mass', correct: true }, day);
    expect(first.gained).toBe(XP.loop + XP.loopCorrect);
    expect(first.newBadges).toEqual(['firstLoop']);
    const again = apply(first.progress, { type: 'loop', experiment: 'pendulum', question: 'mass', correct: false }, day);
    expect(again.gained).toBe(XP.repeat);
    expect(again.newBadges).toEqual([]);
    expect(again.progress.xp).toBe(first.gained + XP.repeat);
  });

  it("awards Galileo's Eye for the large-angle discovery", () => {
    const { newBadges } = apply(EMPTY, { type: 'loop', experiment: 'pendulum', question: 'amplitude', correct: false }, day);
    expect(newBadges).toContain('galileosEye');
  });

  it('keeps the fewest tries for each challenge', () => {
    const solve = (p = EMPTY, tries: number) =>
      apply(p, { type: 'challenge', experiment: 'projectile', challenge: 'marsTarget', tries }, day);
    const first = solve(EMPTY, 5);
    expect(first.gained).toBe(XP.challenge + XP.challengeBonus - 8);
    expect(first.newBadges).toEqual(['challenger']);
    const better = solve(first.progress, 2);
    expect(better.progress.challenges['projectile/marsTarget']).toBe(2);
    expect(better.newBadges).toEqual(['sharpshooter']);
    expect(solve(better.progress, 4).progress.challenges['projectile/marsTarget']).toBe(2);
  });

  it('counts a streak of consecutive days, across month ends', () => {
    expect(shift('2026-03-01', -1)).toBe('2026-02-28');
    expect(streak(['2026-02-27', '2026-02-28', '2026-03-01'], '2026-03-01')).toBe(3);
    // Today not yet used: the streak from yesterday still stands.
    expect(streak(['2026-02-27', '2026-02-28'], '2026-03-01')).toBe(2);
    expect(streak(['2026-02-26'], '2026-03-01')).toBe(0);
  });

  it('earns the three-day badge on the third day', () => {
    let p = EMPTY;
    for (const d of ['2026-12-16', '2026-12-17']) p = apply(p, { type: 'fit' }, d).progress;
    expect(apply(p, { type: 'walkthrough' }, day).newBadges).toContain('streak3');
  });

  it('survives damaged saved data', () => {
    expect(parse('not json')).toEqual(EMPTY);
    expect(parse(null)).toEqual(EMPTY);
    const odd = parse(JSON.stringify({ xp: 'lots', badges: [1, 'challenger'], days: ['yesterday', day], challenges: { a: -1, b: 3 } }));
    expect(odd).toEqual({ xp: 0, badges: ['challenger'], days: [day], done: [], challenges: { b: 3 } });
  });
});
