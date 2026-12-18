import { useEffect, useState } from 'react';
import { Simulation } from '../core/simulation';
import type { ExperimentModule } from '../core/types';
import { Exam } from '../features/exam/Exam';
import { Graphs } from '../features/graphs/Graphs';
import { Mentor } from '../features/mentor/Mentor';
import { Minds } from '../features/minds/Minds';
import { Predict, useRunner } from '../features/predict/Predict';
import { PredictionRunner } from '../features/predict/runner';
import { formatNumber, t } from '../i18n';
import { Controls, Transport } from './Controls';
import { useAnimationLoop } from './hooks';
import { Readouts } from './Readouts';
import { SimCanvas } from './SimCanvas';

type Mode = 'explore' | 'predict' | 'exam';

export function Lab({ experiment }: { experiment: ExperimentModule }) {
  const [sim] = useState(() => new Simulation(experiment));
  const [runner] = useState(() => new PredictionRunner(sim));
  const [mode, setMode] = useState<Mode>('explore');
  // Phones show either the side panel or the graphs; wide screens show both.
  const [tab, setTab] = useState<'panel' | 'graphs'>('panel');
  useAnimationLoop(sim);
  useRunner(runner);

  // Start moving at once, unless the visitor's system asks for less motion.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sim.dispatch({ type: 'play' });
    }
  }, [sim]);

  const predicting = mode === 'predict';
  useEffect(() => (predicting ? runner.attach() : undefined), [predicting, runner]);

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
    <main className="lab" data-tab={tab}>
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
          {(['explore', 'predict', 'exam'] as const).map((name) => (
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
        {mode === 'explore' && <Controls sim={sim} />}
        {mode === 'exam' && <Exam sim={sim} />}
      </div>
      {secret ? (
        <section className="graphs" aria-label={t('graphs.title')}>
          <p className="caption">{t('graphs.secret')}</p>
        </section>
      ) : (
        <Graphs sim={sim} />
      )}
      <Minds experiment={experiment} />
    </main>
  );
}
