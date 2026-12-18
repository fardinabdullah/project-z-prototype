/**
 * Turn on offline use. Only in the built site: in development a service worker
 * would serve stale files while you edit.
 */
export function registerOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline use is a bonus; the lab works the same without it.
    });
  });
}
