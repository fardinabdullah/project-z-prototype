# Project Z: Mechanics Lab

A free classical mechanics lab that runs entirely in the browser. There is no
sign-up, server or tracking.

**Status:** Phase 1 of 5. The simple pendulum works, with live graphs of
position, velocity and acceleration. Projectiles, collisions, predictions, lab
data tools, the mentor and challenges are still to come.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm test` | Checks the physics against analytic results |
| `npm run build` | Type-checks, then writes the static site to `dist/` |
| `npm run preview` | Serves the built site locally |

## Deploy

Every push to `main` runs the tests and publishes to GitHub Pages. This needs one
setting, once: **Settings → Pages → Source → GitHub Actions**.

For Netlify or Cloudflare Pages, use build command `npm run build` and output
folder `dist`.

## How it works

```
src/core/         integrator, fixed-step simulation, experiment interface
src/experiments/  one folder per experiment
src/features/     live graphs (more to come)
src/ui/           layout, controls, canvas
src/i18n/         all user-visible text
tests/            physics and simulation tests
```

1. A slider or drag sends an **action** to the `Simulation`.
2. The simulation advances the physics in fixed steps of 1/240 s, using 4th-order
   Runge-Kutta. The screen's frame rate does not affect the result.
3. The canvases read the state directly every frame. React only re-renders the
   buttons and numbers, which keeps slow phones smooth.

Changing a parameter restarts the run, so each measurement belongs to one setup.

### The pendulum model

A point mass on a light rigid rod, with optional linear air drag:

θ″ = −(g/L) sin θ − (c/m) θ′

The small-angle formula 2π√(L/g) is shown beside the measured period. They agree
within 0.2% at 10° and differ by 18% at 90°.

## Add an experiment

1. Create `src/experiments/<name>/index.ts` exporting an `ExperimentModule`
   (see `src/core/types.ts`). It supplies the parameters, physics step, drawing,
   dragging and readouts. Use `pendulum/` as a model.
2. Add its text to `src/i18n/en.ts`.
3. Register it in `src/experiments/index.ts`.
4. Add tests comparing it with a known analytic result.

The page currently opens the first registered experiment. A switcher arrives with
the second one in Phase 2.

## Libraries

React, Vite, TypeScript and Vitest (MIT or Apache 2.0). The IBM Plex fonts are
under the SIL Open Font License.
