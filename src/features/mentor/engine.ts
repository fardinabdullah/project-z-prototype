import type { Params } from '../../core/types';
import { experiments } from '../../experiments';
import { formatNumber, t } from '../../i18n';
import type { Condition, MentorResponse, MentorState } from './types';

/**
 * Kinetic, the rule-based mentor. A pure function of what the student is doing:
 * the same state always gives the same answer. An AI mentor can later sit behind
 * this same signature and receive the same state.
 */
export function getMentorResponse(state: MentorState): MentorResponse {
  if (!state.introSeen) {
    return { kind: 'intro', id: 'intro', text: t('mentor.intro') };
  }

  const content = experiments.find((e) => e.id === state.experiment)?.mentor;
  const values = paramValues(state.params);

  if (state.mode === 'predict' && state.predict && content) {
    const { predict } = state;
    const coaching = content.questions[predict.question];
    if (coaching) {
      if (predict.stage === 'predict' || predict.stage === 'run') {
        const shown = Math.min(state.hintLevel, coaching.hints.length);
        const text =
          shown > 0
            ? t(coaching.hints[shown - 1]!)
            : t(predict.stage === 'run' ? 'mentor.predict.watch' : 'mentor.predict.think');
        return {
          kind: 'hint',
          id: `${predict.question}.hint${shown}`,
          text,
          hints: { shown, total: coaching.hints.length },
        };
      }
      const whatIf = t(coaching.whatIf);
      if (predict.correct) {
        return { kind: 'praise', id: `${predict.question}.right`, text: t('mentor.predict.right'), whatIf };
      }
      const misconception = coaching.misconceptions[mistakeKey(predict.prediction, predict.outcome)];
      return misconception
        ? { kind: 'misconception', id: `${predict.question}.wrong`, text: t(misconception), whatIf }
        : { kind: 'observation', id: `${predict.question}.wrong`, text: t('mentor.predict.wrong'), whatIf };
    }
  }

  // Tips could give a challenge away, so Kinetic only gives advice on method.
  if (state.mode === 'challenge') {
    return { kind: 'observation', id: 'challenge', text: t('mentor.challenge') };
  }

  if (state.mode === 'exam') {
    return { kind: 'observation', id: 'exam', text: t('mentor.exam') };
  }

  if (!content) return { kind: 'idle', id: 'idle', text: t('mentor.idle') };

  const tip = content.tips.find(
    (tip) => !state.dismissed.includes(tip.id) && tip.when.every((c) => holds(c, state.params)),
  );
  if (tip) {
    return {
      kind: tip.kind,
      id: tip.id,
      text: t(tip.text, values),
      whatIf: tip.whatIf && t(tip.whatIf, values),
      dismissible: true,
    };
  }
  return {
    kind: 'idle',
    id: 'idle',
    text: t(content.idle.text, values),
    whatIf: t(content.idle.whatIf, values),
  };
}

/** Which misconception a wrong answer points to: the option chosen, or too low / too high. */
function mistakeKey(prediction: number | string | null, outcome: number | string | undefined): string {
  if (typeof prediction === 'number' && typeof outcome === 'number') {
    return prediction < outcome ? 'low' : 'high';
  }
  return String(prediction);
}

const EPSILON = 1e-9;

export function holds(condition: Condition, params: Params): boolean {
  if ('atMost' in condition) {
    const [a, b] = condition.atMost;
    return params[a]! <= params[b]! + EPSILON;
  }
  if ('same' in condition) {
    const [a, b] = condition.same;
    return Math.abs(params[a]! - params[b]!) < EPSILON;
  }
  const raw = params[condition.param];
  if (raw === undefined) return false;
  const value = condition.abs ? Math.abs(raw) : raw;
  if (condition.min !== undefined && value < condition.min - EPSILON) return false;
  if (condition.max !== undefined && value > condition.max + EPSILON) return false;
  return true;
}

/** Parameters as text, so tips can quote the student's own numbers. */
function paramValues(params: Params): Record<string, string> {
  return Object.fromEntries(
    Object.entries(params).map(([name, value]) => [
      name,
      formatNumber(Math.abs(value), Number.isInteger(value) ? 0 : 2),
    ]),
  );
}

