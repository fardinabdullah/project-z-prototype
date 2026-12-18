import react from '@vitejs/plugin-react';
import { readFileSync, readdirSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Writes sw.js with the exact list of files this build produced, so the service
 * worker can save all of them on the first visit and the lab then works offline.
 * A new build gets a new version, which replaces the old saved files.
 */
function offline(): Plugin {
  return {
    name: 'project-z-offline',
    apply: 'build',
    generateBundle(_options, bundle) {
      const publicFiles = ['icon.svg', 'manifest.webmanifest', ...readdirSync('public/icons').map((f) => `icons/${f}`)];
      // Browsers that run service workers all read woff2, so the older .woff copies are skipped.
      const built = Object.keys(bundle).filter((f) => f !== 'index.html' && !f.endsWith('.woff'));
      const files = ['./', './index.html', ...built, ...publicFiles];
      const source = readFileSync('src/pwa/sw.js', 'utf8')
        .replace('__VERSION__', JSON.stringify(Date.now().toString(36)))
        .replace('__PRECACHE__', JSON.stringify(files.map((f) => (f.startsWith('./') ? f : `./${f}`))));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // Relative asset paths work both at a domain root (Netlify, Cloudflare) and
  // under a sub-path (https://user.github.io/repo/), with no per-host config.
  base: './',
  plugins: [react(), offline()],
  test: { include: ['tests/**/*.test.ts'] },
});
