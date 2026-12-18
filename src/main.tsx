import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import { StrictMode, useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { getLanguage, subscribeToLanguage } from './i18n';
import { App } from './app/App';
import { registerOffline } from './pwa/register';
import './styles/index.css';

/** Changing language rebuilds the page, so every canvas redraws in the new text. */
function Root() {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return <App key={language} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

registerOffline();
