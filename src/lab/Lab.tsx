import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Simulation } from '../core/simulation';
import type { ExperimentModule } from '../core/types';
import { Challenges } from '../features/challenges/Challenges';
import type { ChallengeLink } from '../features/challenges/link';
import { ChallengeRunner } from '../features/challenges/runner';
import { DataTools } from '../features/data/DataTools';
import { Exam } from '../features/exam/Exam';
import { Graphs } from '../features/graphs/Graphs';
import { Mentor } from '../features/mentor/Mentor';
import { Minds } from '../features/minds/Minds';
import { Predict, useRunner } from '../features/predict/Predict';
import { PredictionRunner } from '../features/predict/runner';
import { record } from '../features/progress/store';
import { formatNumber, t } from '../i18n';
import { Controls, Transport } from './Controls';
import { useAnimationLoop } from '../ui/hooks';
import { Readouts } from './Readouts';
import { SimCanvas } from './SimCanvas';

type Mode = 'explore' | 'predict' | 'challenge' | 'exam';
const MODES: readonly Mode[] = ['explore', 'predict', 'challenge', 'exam'];

interface Props {
  experiment: ExperimentModule;
  /** A challenge opened from a share link. */
  link?: ChallengeLink | null;
}

export function Lab({ experiment, link = null }: Props) {
  const [sim] = useState(() => new Simulation(experiment));
  const [runner] = useState(() => new PredictionRunner(sim));
  const [challenges] = useState(
    () =>
      new ChallengeRunner(sim, (challenge, tries) =>
        record({ type: 'challenge', experiment: experiment.id, challenge: challenge.id, tries }),
      ),
  );
  const linked = experiment.challenges?.find((c) => c.id === link?.challenge) ?? null;
  const [mode, setMode] = useState<Mode>(linked ? 'challenge' : 'explore');
  // Phones show either the side panel or the graphs; wide screens show both.
  const [tab, setTab] = useState<'panel' | 'graphs'>('panel');
  useAnimationLoop(sim);
  useRunner(runner);
  useSyncExternalStore(challenges.subscribe, () => challenges.version);

  // Start moving at once, unless the visitor's system asks for less motion.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sim.dispatch({ type: 'play' });
    }
  }, [sim]);

  const predicting = mode === 'predict';
  useEffect(() => (predicting ? runner.attach() : undefined), [predicting, runner]);

  // A shared link starts its challenge once; after that the student picks freely.
  const pendingLink = useRef(linked);
  useEffect(() => {
    if (mode !== 'challenge') return;
    const detach = challenges.attach();
    if (pendingLink.current && link) {
      challenges.start(pendingLink.current, link.seed);
      pendingLink.current = null;
    }
    return detach;
  }, [mode, challenges, link]);

  // Each finished Predict, Run, Compare, Explain loop earns XP once.
  const awarded = useRef(-1);
  useEffect(
    () =>
      runner.subscribe(() => {
        if (runner.explained && awarded.current !== runner.attempt) {
          awarded.current = runner.attempt;
          record({
            type: 'loop',
            experiment: experiment.id,
            question: runner.question.id,
            correct: runner.correct,
          });
        }
      }),
    [runner, experiment.id],
  );

  // Before the run, measurements and graph axes would give the answer away.
  const secret = predicting && runner.stage === 'predict';
  const { runs } = runner.question;
  const runLabel =
    predicting && runs.length > 1
      ? t('predict.runningOf', {
          n: formatNumber(runner.runIndex + 1, 0),
          total: formatNumber(runs.length, 0),
          label: t(runs[runner.runIndex]!.label),
        })
      : null;

  const choose = (next: Mode) => {
    setMode(next);
    setTab('panel');
  };

  return (
    <main className="lab" id="main" tabIndex={-1} data-tab={tab}>
      <div className="intro">
        <h1>{t(experiment.title)}</h1>
        <p>{t(experiment.summary)}</p>
      </div>
      <div className="bench">
        <SimCanvas sim={sim} locked={predicting} runLabel={runLabel} />
        {!predicting && <Transport sim={sim} />}
        {!secret && <Readouts sim={sim} />}
      </div>
      <div className="side">
        <div className="modes" role="group" aria-label={t('mode.label')}>
          {MODES.filter((name) => name !== 'challenge' || experiment.challenges?.length).map((name) => (
            <button
              key={name}
              aria-pressed={mode === name && tab === 'panel'}
              onClick={() => choose(name)}
            >
              {t(`mode.${name}`)}
            </button>
          ))}
          <button
            className="graphs-tab"
            aria-pressed={tab === 'graphs'}
            onClick={() => setTab('graphs')}
          >
            {t('mode.graphs')}
          </button>
        </div>
        <Mentor sim={sim} runner={runner} mode={mode} />
        {mode === 'predict' && <Predict runner={runner} />}
        {mode === 'challenge' && <Challenges sim={sim} runner={challenges} friend={link} />}
        {(mode === 'explore' || (mode === 'challenge' && challenges.challenge)) && <Controls sim={sim} />}
        {mode === 'exam' && <Exam sim={sim} />}
      </div>
      {secret ? (
        <section className="graphs" aria-label={t('graphs.title')}>
          <p className="caption">{t('graphs.secret')}</p>
        </section>
      ) : (
        <>
          <Graphs sim={sim} />
          <DataTools sim={sim} />
        </>
      )}
      <Minds experiment={experiment} />
    </main>
  );
}
