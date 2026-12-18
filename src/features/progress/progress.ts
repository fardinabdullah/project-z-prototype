import { experiments } from '../../experiments';
import type { TextKey } from '../../i18n';

/**
 * Everything the app remembers about a student, kept in their own browser.
 * Plain data, so it can be saved as JSON and tested without a browser.
 */
export interface Progress {
  xp: number;
  /** Badge ids, in the order they were earned. */
  badges: string[];
  /** Days with activity, as YYYY-MM-DD in the student's time zone. */
  days: string[];
  /** Things finished at least once: 'pendulum/mass', 'computer/walkthrough', 'data/fit'. */
  done: string[];
  /** Fewest tries for each solved challenge, keyed 'experiment/challenge'. */
  challenges: Record<string, number>;
}

export const EMPTY: Progress = { xp: 0, badges: [], days: [], done: [], challenges: {} };

export type ProgressEvent =
  /** A Predict, Run, Compare, Explain loop finished. */
  | { type: 'loop'; experiment: string; question: string; correct: boolean }
  | { type: 'challenge'; experiment: string; challenge: string; tries: number }
  | { type: 'walkthrough' }
  | { type: 'fit' };

export interface Badge {
  id: string;
  name: TextKey;
  description: TextKey;
  earned(progress: Progress, today: string): boolean;
}

const allQuestions = (id: string) =>
  experiments.find((e) => e.id === id)!.questions.map((q) => `${id}/${q.id}`);
const doneAll = (p: Progress, id: string) => allQuestions(id).every((q) => p.done.includes(q));

export const BADGES: readonly Badge[] = [
  {
    id: 'firstLoop',
    name: 'badge.firstLoop',
    description: 'badge.firstLoop.how',
    earned: (p) => p.done.some((d) => !d.startsWith('computer/') && !d.startsWith('data/')),
  },
  {
    // Discovering that the period grows at large angles.
    id: 'galileosEye',
    name: 'badge.galileosEye',
    description: 'badge.galileosEye.how',
    earned: (p) => p.done.includes('pendulum/amplitude'),
  },
  {
    id: 'timekeeper',
    name: 'badge.timekeeper',
    description: 'badge.timekeeper.how',
    earned: (p) => doneAll(p, 'pendulum'),
  },
  {
    id: 'trajectory',
    name: 'badge.trajectory',
    description: 'badge.trajectory.how',
    earned: (p) => doneAll(p, 'projectile'),
  },
  {
    id: 'momentum',
    name: 'badge.momentum',
    description: 'badge.momentum.how',
    earned: (p) => doneAll(p, 'collisions'),
  },
  {
    id: 'challenger',
    name: 'badge.challenger',
    description: 'badge.challenger.how',
    earned: (p) => Object.keys(p.challenges).length > 0,
  },
  {
    id: 'sharpshooter',
    name: 'badge.sharpshooter',
    description: 'badge.sharpshooter.how',
    earned: (p) => (p.challenges['projectile/marsTarget'] ?? Infinity) <= 3,
  },
  {
    id: 'streak3',
    name: 'badge.streak3',
    description: 'badge.streak3.how',
    earned: (p, today) => streak(p.days, today) >= 3,
  },
  {
    id: 'signalTracer',
    name: 'badge.signalTracer',
    description: 'badge.signalTracer.how',
    earned: (p) => p.done.includes('computer/walkthrough'),
  },
  {
    id: 'measuredG',
    name: 'badge.measuredG',
    description: 'badge.measuredG.how',
    earned: (p) => p.done.includes('data/fit'),
  },
];

/** XP for each kind of work. Repeating something still counts, but less. */
export const XP = {
  loop: 10,
  loopCorrect: 5,
  repeat: 2,
  challenge: 20,
  /** Extra for a challenge solved in few tries: this much, less 2 per extra try. */
  challengeBonus: 10,
  challengeImproved: 5,
  walkthrough: 10,
  fit: 10,
} as const;

/** Apply one event. Pure: returns the new progress and what changed. */
export function apply(
  progress: Progress,
  event: ProgressEvent,
  today: string,
): { progress: Progress; gained: number; newBadges: string[] } {
  const next: Progress = {
    ...progress,
    days: progress.days.includes(today) ? progress.days : [...progress.days, today].slice(-400),
    done: [...progress.done],
    challenges: { ...progress.challenges },
  };
  let gained = 0;

  const finish = (key: string, firstTime: number) => {
    if (next.done.includes(key)) {
      gained += XP.repeat;
    } else {
      next.done.push(key);
      gained += firstTime;
    }
  };

  switch (event.type) {
    case 'loop':
      finish(`${event.experiment}/${event.question}`, XP.loop + (event.correct ? XP.loopCorrect : 0));
      break;
    case 'walkthrough':
      finish('computer/walkthrough', XP.walkthrough);
      break;
    case 'fit':
      finish('data/fit', XP.fit);
      break;
    case 'challenge': {
      const key = `${event.experiment}/${event.challenge}`;
      const best = next.challenges[key];
      if (best === undefined) {
        gained += XP.challenge + Math.max(0, XP.challengeBonus - 2 * (event.tries - 1));
        next.challenges[key] = event.tries;
      } else if (event.tries < best) {
        gained += XP.challengeImproved;
        next.challenges[key] = event.tries;
      } else {
        gained += XP.repeat;
      }
      break;
    }
  }

  next.xp = progress.xp + gained;
  const newBadges = BADGES.filter((b) => !progress.badges.includes(b.id) && b.earned(next, today)).map(
    (b) => b.id,
  );
  next.badges = [...progress.badges, ...newBadges];
  return { progress: next, gained, newBadges };
}

/** Days in a row with activity, ending today, or yesterday if today has none yet. */
export function streak(days: readonly string[], today: string): number {
  const set = new Set(days);
  let day = set.has(today) ? today : shift(today, -1);
  let count = 0;
  while (set.has(day)) {
    count += 1;
    day = shift(day, -1);
  }
  return count;
}

/** Move a YYYY-MM-DD date by whole days. Uses UTC arithmetic so daylight saving cannot skip a day. */
export function shift(day: string, by: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

/** Today in the student's own time zone. */
export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Accept only well-formed saved data; anything else starts fresh rather than crashing. */
export function parse(saved: string | null): Progress {
  try {
    const data = JSON.parse(saved ?? '') as Partial<Progress>;
    return {
      xp: Number.isFinite(data.xp) ? Number(data.xp) : 0,
      badges: Array.isArray(data.badges) ? data.badges.filter((b) => typeof b === 'string') : [],
      days: Array.isArray(data.days) ? data.days.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)) : [],
      done: Array.isArray(data.done) ? data.done.filter((d) => typeof d === 'string') : [],
      challenges:
        data.challenges && typeof data.challenges === 'object'
          ? Object.fromEntries(
              Object.entries(data.challenges).filter(([, v]) => Number.isInteger(v) && Number(v) > 0),
            )
          : {},
    };
  } catch {
    return EMPTY;
  }
}
