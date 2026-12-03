import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths work both at a domain root (Netlify, Cloudflare) and
  // under a sub-path (https://user.github.io/repo/), with no per-host config.
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
});
