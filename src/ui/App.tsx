import { useEffect, useSyncExternalStore } from 'react';
import { experiments } from '../experiments';
import { getLanguage, setLanguage, t } from '../i18n';
import { Lab } from './Lab';

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/**
 * The address is #/pendulum and so on. Everything after # stays in the browser,
 * so any static host can serve a link to any experiment.
 */
export function App() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash);
  const experiment = experiments.find((e) => hash === `#/${e.id}`) ?? experiments[0];

  useEffect(() => {
    document.title = `${t(experiment.title)} | ${t('app.name')}`;
  }, [experiment]);

  return (
    <>
      <header className="masthead">
        <p className="brand">
          <strong>{t('app.name')}</strong> {t('app.tagline')}
        </p>
        <nav aria-label={t('app.nav')}>
          {experiments.map((e) => (
            <a key={e.id} href={`#/${e.id}`} aria-current={e === experiment ? 'page' : undefined}>
              {t(e.navTitle)}
            </a>
          ))}
        </nav>
        <button
          className="language"
          lang={getLanguage() === 'bn' ? 'en' : 'bn'}
          aria-label={t('app.switchLabel')}
          onClick={() => setLanguage(getLanguage() === 'bn' ? 'en' : 'bn')}
        >
          {t('app.switchLanguage')}
        </button>
      </header>
      {/* The key gives each experiment a fresh lab. */}
      <Lab key={experiment.id} experiment={experiment} />
    </>
  );
}
