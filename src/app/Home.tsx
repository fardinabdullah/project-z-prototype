import { useEffect, useState } from 'react';
import { Simulation } from '../core/simulation';
import { experiments } from '../experiments';
import { pendulum } from '../experiments/pendulum';
import { t, type TextKey } from '../i18n';
import { SimCanvas } from '../lab/SimCanvas';
import { useAnimationLoop } from '../ui/hooks';

const FEATURES: readonly [TextKey, TextKey][] = [
  ['home.f.predict', 'home.f.predict.text'],
  ['home.f.exam', 'home.f.exam.text'],
  ['home.f.mentor', 'home.f.mentor.text'],
  ['home.f.challenge', 'home.f.challenge.text'],
  ['home.f.data', 'home.f.data.text'],
  ['home.f.offline', 'home.f.offline.text'],
];

/** The front page: a pendulum already swinging, which the visitor can grab at once. */
export function Home() {
  const [sim] = useState(() => new Simulation(pendulum));
  useAnimationLoop(sim);
  useEffect(() => {
    sim.dispatch({ type: 'setParams', values: { angle: 50 } });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) sim.dispatch({ type: 'play' });
  }, [sim]);

  return (
    <main className="home" id="main" tabIndex={-1}>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">{t('home.eyebrow')}</p>
          <h1>{t('home.title')}</h1>
          <p className="lead">{t('home.lead')}</p>
          <div className="actions">
            <a className="button primary" href="#/pendulum">
              {t('home.open')}
            </a>
            <a className="button" href="#/computer">
              {t('home.computer')}
            </a>
          </div>
        </div>
        <div className="hero-stage">
          <SimCanvas sim={sim} locked={false} runLabel={null} />
        </div>
      </section>

      <section aria-labelledby="labs-title">
        <h2 id="labs-title">{t('home.labs')}</h2>
        <ul className="cards">
          {experiments.map((e) => (
            <li key={e.id}>
              <a href={`#/${e.id}`}>
                <b>{t(e.title)}</b>
                <span>{t(e.summary)}</span>
              </a>
            </li>
          ))}
          <li>
            <a href="#/computer">
              <b>{t('computer.title')}</b>
              <span>{t('computer.summary')}</span>
            </a>
          </li>
        </ul>
      </section>

      <section aria-labelledby="features-title">
        <h2 id="features-title">{t('home.features')}</h2>
        <dl className="features">
          {FEATURES.map(([title, text]) => (
            <div key={title}>
              <dt>{t(title)}</dt>
              <dd>{t(text)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
