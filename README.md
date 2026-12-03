# Project Z: Mechanics Lab

A free classical mechanics lab that runs entirely in the browser. There is no
sign-up, server or tracking.

**Live:** https://fardinabdullah.github.io/project-z-prototype/

**Status:** Phase 2 of 5. Three experiments work: pendulum, projectile and
collisions. Each has live calculus graphs and prediction questions. Lab data
tools, the mentor and challenges are still to come.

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
src/features/     live graphs, prediction questions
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

### The physics

| Experiment | Model | Method |
| --- | --- | --- |
| Pendulum | Point mass on a light rigid rod, optional linear drag: θ″ = −(g/L) sin θ − (c/m) θ′ | RK4 |
| Projectile | Point mass over flat ground, optional quadratic drag: a = −g − k·|v|·v | RK4, with the landing time solved exactly |
| Collisions | Two carts, no friction. Momentum is conserved and the carts separate at e times their approach speed | Exact |

The tests compare each one with analytic results: the pendulum's period at small
and large angles, v² sin(2θ)/g for the range, and conservation of momentum and
energy.

### Predict, Run, Compare, Explain

Each question is data: a setup, a way to measure the result, and text. The app
does not store the right answer. It runs the simulation and judges the prediction
by what was measured. `tests/predict.test.ts` runs every question and checks that
the written explanation agrees with the simulation.

## Add an experiment

1. Create `src/experiments/<name>/index.ts` exporting an `ExperimentModule`
   (see `src/core/types.ts`). It supplies the parameters, physics step, drawing,
   dragging, readouts and prediction questions. Use `projectile/` as a model.
2. Add its text in `src/i18n/en/<name>.ts` and include it in `src/i18n/en.ts`.
3. Register it in `src/experiments/index.ts`. The menu and its address,
   `#/<id>`, follow from that.
4. Add tests comparing it with a known analytic result, and add its questions to
   the table in `tests/predict.test.ts`.

## Libraries

React, Vite, TypeScript and Vitest (MIT or Apache 2.0). The IBM Plex fonts are
under the SIL Open Font License.
