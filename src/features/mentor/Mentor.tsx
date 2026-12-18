import { useState } from 'react';
import type { Simulation } from '../../core/simulation';
import { formatNumber, t } from '../../i18n';
import { useSimulation } from '../../ui/hooks';
import { useRunner } from '../predict/Predict';
import type { PredictionRunner } from '../predict/runner';
import { getMentorResponse } from './engine';
import type { MentorState } from './types';

const ENABLED_KEY = 'projectz.mentor';
const INTRO_KEY = 'projectz.mentorIntro';

function read(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key);
  } catch {
    return null; // Private browsing can block storage; the mentor still works.
  }
}

function write(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value);
  } catch {
    // Nothing to do: the choice just won't be remembered.
  }
}

interface Props {
  sim: Simulation;
  runner: PredictionRunner;
  mode: MentorState['mode'];
}

/** The mentor's card. All decisions come from getMentorResponse; this only shows them. */
export function Mentor({ sim, runner, mode }: Props) {
  useSimulation(sim, 'change');
  useRunner(runner);
  const [enabled, setEnabled] = useState(() => read(() => localStorage, ENABLED_KEY) !== 'off');
  // The introduction is shown once per visit, not on every experiment.
  const [introSeen, setIntroSeen] = useState(() => read(() => sessionStorage, INTRO_KEY) === '1');
  const [dismissed, setDismissed] = useState<string[]>([]);

  const predict =
    mode === 'predict'
      ? {
          question: runner.question.id,
          stage: runner.stage,
          prediction: runner.prediction,
          ...(runner.stage === 'compare' || runner.stage === 'explain'
            ? { outcome: runner.outcome, correct: runner.correct }
            : {}),
        }
      : undefined;

  // Hints start again for each new question.
  const situation = predict ? `${predict.question}` : mode;
  const [hints, setHints] = useState({ situation, level: 0 });
  const hintLevel = hints.situation === situation ? hints.level : 0;

  const toggle = (on: boolean) => {
    setEnabled(on);
    write(() => localStorage, ENABLED_KEY, on ? 'on' : 'off');
  };

  if (!enabled) {
    return (
      <button className="quiet mentor-on panel" onClick={() => toggle(true)}>
        <Mark /> {t('mentor.turnOn')}
      </button>
    );
  }

  const response = getMentorResponse({
    experiment: sim.experiment.id,
    mode,
    params: sim.params,
    introSeen,
    hintLevel,
    dismissed,
    predict,
  });

  return (
    <section className={`mentor panel ${response.kind}`} aria-label={t('mentor.name')}>
      <header>
        <Mark />
        <strong>{t('mentor.name')}</strong>
        <button className="quiet" onClick={() => toggle(false)}>
          {t('mentor.turnOff')}
        </button>
      </header>
      <div aria-live="polite">
        {(response.kind === 'misconception' || response.kind === 'observation') && response.dismissible && (
          <p className="mentor-kind">{t(`mentor.kind.${response.kind}`)}</p>
        )}
        <p>{response.text}</p>
        {response.whatIf && (
          <p className="what-if">
            <b>{t('mentor.whatIf')}</b> {response.whatIf}
          </p>
        )}
      </div>
      <div className="mentor-actions">
        {response.kind === 'intro' && (
          <button
            className="primary"
            onClick={() => {
              setIntroSeen(true);
              write(() => sessionStorage, INTRO_KEY, '1');
            }}
          >
            {t('mentor.begin')}
          </button>
        )}
        {response.hints && response.hints.shown < response.hints.total && (
          <button onClick={() => setHints({ situation, level: hintLevel + 1 })}>
            {t(`mentor.hint${response.hints.shown + 1}` as 'mentor.hint1')}
          </button>
        )}
        {response.hints && response.hints.shown > 0 && (
          <span className="muted">
            {t('mentor.hintCount', {
              n: formatNumber(response.hints.shown, 0),
              total: formatNumber(response.hints.total, 0),
            })}
          </span>
        )}
        {response.dismissible && (
          <button className="quiet" onClick={() => setDismissed((d) => [...d, response.id])}>
            {t('mentor.next')}
          </button>
        )}
      </div>
    </section>
  );
}

/** Kinetic's mark: a body in orbit. */
function Mark() {
  return (
    <svg className="mentor-mark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)" />
      <circle cx="20.2" cy="8.4" r="1.8" className="moon" />
    </svg>
  );
}
