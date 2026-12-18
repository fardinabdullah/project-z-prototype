import type { Params } from '../../core/types';
import type { TextKey } from '../../i18n';

/**
 * One test on the setup. All the fields given must hold.
 * `min` and `max` are inclusive; `abs` compares the size of the value, ignoring sign.
 */
export type Condition =
  | { param: string; min?: number; max?: number; abs?: boolean }
  /** The first parameter is at most the second. */
  | { atMost: [string, string] }
  | { same: [string, string] };

/**
 * Something Kinetic notices in Explore: a misconception the setup invites, or an
 * observation worth making. Text may use any parameter as a placeholder, e.g. {angle}.
 */
export interface MentorTip {
  id: string;
  kind: 'misconception' | 'observation';
  when: readonly Condition[];
  text: TextKey;
  whatIf?: TextKey;
}

/** Coaching for one prediction question. */
export interface QuestionCoaching {
  /** Nudge, stronger hint, explanation. */
  hints: readonly [TextKey, TextKey, TextKey];
  /**
   * What to say after a wrong prediction, keyed by the option the student chose,
   * or by 'low' / 'high' for number answers.
   */
  misconceptions: Readonly<Record<string, TextKey>>;
  whatIf: TextKey;
}

/** Everything Kinetic knows about one experiment. Plain data: no code runs from here. */
export interface MentorContent {
  /** What to say in Explore when no tip applies. */
  idle: { text: TextKey; whatIf: TextKey };
  /** Checked in order; the first that matches and has not been dismissed wins. */
  tips: readonly MentorTip[];
  questions: Readonly<Record<string, QuestionCoaching>>;
}

/** What the mentor can see. Serialisable, so an AI mentor could receive the same thing. */
export interface MentorState {
  experiment: string;
  mode: 'explore' | 'predict' | 'challenge' | 'exam';
  params: Params;
  introSeen: boolean;
  /** How many hints the student has asked for in this situation. */
  hintLevel: number;
  /** Tips the student has closed. */
  dismissed: readonly string[];
  predict?: {
    question: string;
    stage: 'predict' | 'run' | 'compare' | 'explain';
    prediction: number | string | null;
    /** What the lab found; known from the Compare stage on. */
    outcome?: number | string;
    correct?: boolean;
  };
}

export interface MentorResponse {
  kind: 'intro' | 'hint' | 'misconception' | 'observation' | 'praise' | 'idle';
  /** Stable name of what was said, for closing a tip. */
  id: string;
  text: string;
  whatIf?: string;
  /** Present while hints are on offer: how many have been shown, out of how many. */
  hints?: { shown: number; total: number };
  /** True if the student can close this and see the next tip. */
  dismissible?: boolean;
}
