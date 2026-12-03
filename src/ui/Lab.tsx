import { useEffect, useState } from 'react';
import { Simulation } from '../core/simulation';
import type { ExperimentModule } from '../core/types';
import { Graphs } from '../features/graphs/Graphs';
import { t } from '../i18n';
import { Controls, Transport } from './Controls';
import { useAnimationLoop } from './hooks';
import { Readouts } from './Readouts';
import { SimCanvas } from './SimCanvas';

type Tab = 'controls' | 'graphs';

export function Lab({ experiment }: { experiment: ExperimentModule }) {
  const [sim] = useState(() => new Simulation(experiment));
  const [tab, setTab] = useState<Tab>('controls');
  useAnimationLoop(sim);

  // Start moving at once, unless the visitor's system asks for less motion.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sim.dispatch({ type: 'play' });
    }
  }, [sim]);

  return (
    <>
      <header className="masthead">
        <p className="brand">
          <strong>{t('app.name')}</strong> {t('app.tagline')}
        </p>
      </header>
      <main className="lab" data-tab={tab}>
        <div className="intro">
          <h1>{t(experiment.title)}</h1>
          <p>{t(experiment.summary)}</p>
        </div>
        <div className="bench">
          <SimCanvas sim={sim} />
          <Transport sim={sim} />
          <Readouts sim={sim} />
        </div>
        {/* Phones show one panel at a time; wide screens show both and hide this. */}
        <div className="tabs" role="group">
          <button aria-pressed={tab === 'controls'} onClick={() => setTab('controls')}>
            {t('controls.title')}
          </button>
          <button aria-pressed={tab === 'graphs'} onClick={() => setTab('graphs')}>
            {t('graphs.title')}
          </button>
        </div>
        <Controls sim={sim} />
        <Graphs sim={sim} />
      </main>
    </>
  );
}
