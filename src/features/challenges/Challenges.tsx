import { useState, useSyncExternalStore } from 'react';
import type { Simulation } from '../../core/simulation';
import { formatNumber, t } from '../../i18n';
import { useProgress } from '../progress/store';
import { challengeUrl, type ChallengeLink } from './link';
import type { ChallengeRunner } from './runner';

interface Props {
  sim: Simulation;
  runner: ChallengeRunner;
  /** A score a friend shared, shown as the number to beat. */
  friend: ChallengeLink | null;
}

export function Challenges({ sim, runner, friend }: Props) {
  useSyncExternalStore(runner.subscribe, () => runner.version);
  const progress = useProgress();
  const [shared, setShared] = useState<'idle' | 'copied' | 'failed'>('idle');
  const experiment = sim.experiment;
  const list = experiment.challenges ?? [];
  const { challenge } = runner;

  if (!challenge) {
    return (
      <section className="challenges panel" aria-label={t('mode.challenge')}>
        <h2>{t('challenge.pick')}</h2>
        <p className="caption">{t('challenge.howTries')}</p>
        <ul className="challenge-list">
          {list.map((c) => {
            const best = progress.challenges[`${experiment.id}/${c.id}`];
            return (
              <li key={c.id}>
                <div>
                  <b>{t(c.title)}</b>
                  {best !== undefined && (
                    <span className="muted">{t('challenge.best', { tries: formatNumber(best, 0) })}</span>
                  )}
                </div>
                <button className="primary" onClick={() => runner.start(c, Math.floor(Math.random() * 1000))}>
                  {t('challenge.start')}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const last = runner.results.at(-1);
  const { digits, unit, label } = challenge.measured;
  const values = Object.fromEntries(
    Object.entries(challenge.values?.(sim.params) ?? {}).map(([k, v]) => [k, formatNumber(v, 0)]),
  );
  const tries = formatNumber(runner.tries, 0);

  const share = async () => {
    const base = window.location.href.split('#')[0]!;
    const url = challengeUrl(base, experiment.id, {
      challenge: challenge.id,
      seed: runner.seed,
      tries: runner.tries,
    });
    const text = t('challenge.shareText', { tries });
    try {
      if (navigator.share) {
        await navigator.share({ title: t(challenge.title), text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShared('copied');
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name !== 'AbortError') setShared('failed');
    }
  };

  return (
    <section className="challenges panel" aria-label={t('mode.challenge')}>
      <h2>{t(challenge.title)}</h2>
      <p>{t(challenge.goal, values)}</p>
      {friend?.challenge === challenge.id && friend.tries !== undefined && (
        <p className="reply">{t('challenge.friend', { tries: formatNumber(friend.tries, 0) })}</p>
      )}
      <dl className="comparison">
        <div>
          <dt>{t('challenge.tries')}</dt>
          <dd className="number">{tries}</dd>
        </div>
        <div className="actual">
          <dt>{t(label)}</dt>
          <dd className="number">
            {last ? `${formatNumber(last.value, digits)} ${unit}` : t('challenge.runIt')}
          </dd>
        </div>
      </dl>
      <div aria-live="polite">
        {runner.solved ? (
          <p className="reply success">{t('challenge.solved', { tries })}</p>
        ) : (
          last && <p className="note">{t('challenge.notYet')}</p>
        )}
      </div>
      <div className="actions">
        {runner.solved && (
          <button className="primary" onClick={share}>
            {t('challenge.share')}
          </button>
        )}
        <button onClick={() => runner.start(challenge, runner.seed)}>{t('challenge.again')}</button>
        <button className="quiet" onClick={() => runner.stop()}>
          {t('challenge.other')}
        </button>
      </div>
      {shared === 'copied' && <p className="note">{t('challenge.copied')}</p>}
      {shared === 'failed' && <p className="note">{t('challenge.copyFailed')}</p>}
    </section>
  );
}
