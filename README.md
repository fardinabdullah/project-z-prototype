# Project Z: Science Lab

A free science lab that runs entirely in the browser, in Bangla and
English. There is no sign-up, server or tracking.

It is built first for SSC and HSC students in Bangladesh, then for university lab
courses.

**Live:** https://fardinabdullah.github.io/project-z-prototype/

**Status:** Phase 4 of 6. Three experiments work: pendulum, projectile and
collisions. Each has live calculus graphs, prediction questions and a board-exam
style problem built from the student's own run. The whole app is in Bangla, with
English one click away. The mentor Kinetic coaches students through each
experiment, and a Minds Behind the Field panel connects it to Galileo and Newton.

A **Computer** section follows one keypress from the key switch to light on the
screen, in 11 steps, for the SSC and HSC ICT syllabus.

| Phase | Contents | |
| --- | --- | --- |
| 1 | Pendulum, live graphs, physics tests, deployment | Done |
| 2 | Projectile, collisions, Predict → Run → Compare → Explain | Done |
| 3 | Bangla, exam problems built from each run | Done |
| 3b | Computer: from key to screen | Done |
| 4 | Mentor Kinetic, Minds Behind the Field | Done |
| 5 | Challenges and share links, XP and badges, landing page, offline app | Next |
| 6 | Lab data tools: data table, CSV and PNG export, fits | |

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
src/features/     live graphs, prediction questions, exam problems, mentor, Minds
src/topics/       sections that are not simulations, such as computer/
src/ui/           layout, controls, canvas
src/i18n/         all user-visible text: en/ English, bn/ Bangla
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

### Bangla

Bangla is the default; the choice is saved in the browser. Every key in
`src/i18n/en.ts` must also exist in `src/i18n/bn.ts`, or the build fails, and a test
checks that both use the same {placeholders}. Numbers appear in Bangla digits,
except inside general formulas such as T = 2π√(L/g), where ৪ could be misread
as 8. Physics terms follow the NCTB textbooks.

### Exam problems

Each experiment can supply an `exam` function. It writes a problem in the style of
a board exam using the current setup, solves it step by step with the textbook
formulas, and puts each answer beside the value the lab measured. Where the two
differ, a note explains which assumption broke (a large angle, launch height, air
drag). `tests/exam.test.ts` checks that they agree whenever the assumptions hold.

### Predict, Run, Compare, Explain

Each question is data: a setup, a way to measure the result, and text. The app
does not store the right answer. It runs the simulation and judges the prediction
by what was measured. `tests/predict.test.ts` runs every question and checks that
the written explanation agrees with the simulation.

### The mentor Kinetic

Kinetic is rule-based: no AI service and no network. Each experiment's
`mentor.ts` holds plain data:

- **tips** for Explore, each with conditions on the setup, e.g. "angle is 44–46°
  and launch height is at least 1 m" catches "45° always goes farthest";
- **coaching** for every prediction question: three hints (nudge, stronger hint,
  explanation), a reply for each wrong answer, and a "what if" question.

The words are in `src/i18n/en/mentor.ts` and `src/i18n/bn/mentor.ts`.
`getMentorResponse(state)` in `src/features/mentor/engine.ts` is a pure
function: the state is plain data (experiment, mode, parameters, the current
prediction), so an AI mentor can later replace it behind the same signature.
Students can hide Kinetic; the choice is remembered. The introduction appears once
per visit. `tests/mentor.test.ts` checks that every question has three hints and
a reply for every wrong answer.

### From key to screen

`src/topics/computer/keystroke.ts` holds the whole journey as data: 11 steps,
which parts of the computer each one uses, and a typical time for each. The total
is about 27 ms on a desktop with a 60 Hz monitor; most of it is waiting for the
next USB poll and the next screen refresh. For any letter, digit or space it
works out the real USB HID key number, the 8-byte report, the Unicode number and
the bytes in memory. The letter's pixels are rasterised from the font in the
browser. Students can step through, play it slowly, or run it at real speed.
`tests/computer.test.ts` checks the key numbers against the USB standard.

Simplifications, stated so a teacher can explain them: the key grid uses the
visible rows (real keyboards wire keys in their own order), the USB picture shows
plain bits (real USB re-codes them), and the memory addresses are examples.

## Add an experiment

1. Create `src/experiments/<name>/index.ts` exporting an `ExperimentModule`
   (see `src/core/types.ts`). It supplies the parameters, physics step, drawing,
   dragging, readouts and prediction questions. Use `projectile/` as a model.
   Add a `mentor.ts` with Kinetic's tips and coaching, and the Minds connection.
2. Add its text in `src/i18n/en/<name>.ts` and `src/i18n/bn/<name>.ts`, and
   include both in `src/i18n/en.ts` and `src/i18n/bn.ts`. Mentor lines go in
   `en/mentor.ts` and `bn/mentor.ts`.
3. Register it in `src/experiments/index.ts`. The menu and its address,
   `#/<id>`, follow from that.
4. Add tests comparing it with a known analytic result, and add its questions to
   the tables in `tests/predict.test.ts` and `tests/mentor.test.ts`.

## Libraries

React, Vite, TypeScript and Vitest (MIT or Apache 2.0). The IBM Plex fonts are
under the SIL Open Font License.
