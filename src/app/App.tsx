import { useEffect, useSyncExternalStore } from 'react';
import { experiments } from '../experiments';
import { parseChallenge } from '../features/challenges/link';
import { ProgressChip, ProgressPage, Toasts } from '../features/progress/ProgressUI';
import { getLanguage, setLanguage, t } from '../i18n';
import { Lab } from '../lab/Lab';
import { Computer } from '../topics/computer/Computer';
import { Home } from './Home';

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/**
 * Pages live after the #, e.g. #/pendulum or #/projectile?challenge=marsTarget&seed=57.
 * Everything after # stays in the browser, so any static host can serve every link.
 */
export function App() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash);
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const experiment = experiments.find((e) => e.id === path);
  const page = experiment ? 'lab' : path === 'computer' || path === 'progress' ? path : 'home';

  const title =
    page === 'lab'
      ? t(experiment!.title)
      : page === 'computer'
        ? t('computer.title')
        : page === 'progress'
          ? t('progress.title')
          : t('app.tagline');

  useEffect(() => {
    document.title = `${title} | ${t('app.name')}`;
  }, [title]);

  // A new page starts at the top, as a normal website would.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => {
        e.preventDefault();
        document.querySelector('main')?.focus();
      }}>
        {t('app.skip')}
      </a>
      <header className="masthead">
        <a className="brand" href="#/">
          <strong>{t('app.name')}</strong> {t('app.tagline')}
        </a>
        <nav aria-label={t('app.nav')}>
          {experiments.map((e) => (
            <a key={e.id} href={`#/${e.id}`} aria-current={e === experiment ? 'page' : undefined}>
              {t(e.navTitle)}
            </a>
          ))}
          <a href="#/computer" aria-current={page === 'computer' ? 'page' : undefined}>
            {t('computer.nav')}
          </a>
        </nav>
        <ProgressChip />
        <button
          className="language"
          lang={getLanguage() === 'bn' ? 'en' : 'bn'}
          aria-label={t('app.switchLabel')}
          onClick={() => setLanguage(getLanguage() === 'bn' ? 'en' : 'bn')}
        >
          {t('app.switchLanguage')}
        </button>
      </header>
      {page === 'lab' && (
        // The key gives each experiment, and each shared challenge, a fresh lab.
        <Lab key={`${experiment!.id}?${query}`} experiment={experiment!} link={parseChallenge(query)} />
      )}
      {page === 'computer' && <Computer />}
      {page === 'progress' && <ProgressPage />}
      {page === 'home' && <Home />}
      <Toasts />
    </>
  );
}
