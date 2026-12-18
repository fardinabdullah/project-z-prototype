import { collisions } from './en/collisions';
import { computer } from './en/computer';
import { mentor } from './en/mentor';
import { play } from './en/play';
import { pendulum } from './en/pendulum';
import { projectile } from './en/projectile';

/**
 * All user-visible text. To add Bangla, create bn.ts with the same keys.
 * Each experiment keeps its own text in en/.
 */
export const en = {
  'app.name': 'Project Z',
  'app.tagline': 'Science Lab',
  'app.nav': 'Labs',

  'common.gravity': 'Gravity',
  'common.earth': 'Earth',
  'common.moon': 'Moon',
  'common.mars': 'Mars',
  'common.jupiter': 'Jupiter',
  'common.time': 'Time',

  'mode.label': 'What to show',
  'mode.explore': 'Explore',
  'mode.predict': 'Predict',
  'mode.graphs': 'Graphs',

  'controls.title': 'Setup',
  'controls.play': 'Play',
  'controls.pause': 'Pause',
  'controls.restart': 'Restart',
  'controls.step': 'Step',
  'controls.defaults': 'Reset setup',
  'controls.speed': 'Speed',
  'controls.exactValue': '{name}, exact value in {unit}',

  'readouts.title': 'Measurements',
  'readouts.pending': 'measuring',

  'graphs.title': 'Calculus in motion',
  'graphs.secret': 'The graphs appear when you run the experiment.',
  'graphs.channel': 'Motion to plot',
  'graphs.slopes': 'Show slopes',
  'graphs.slopesOff': 'Turn on slopes to see how each graph is built from the one above it.',
  'graphs.slopesOn':
    'Slope of position = velocity: {v} m/s. Slope of velocity = acceleration: {a} m/s².',
  'graphs.impact': 'Impact: velocity jumps by {dv} m/s at once',
  'graphs.timeAxis': 'time (s)',
  'graphs.canvasLabel': 'Live graphs of position, velocity and acceleration against time',

  'predict.steps': 'Progress',
  'predict.step.predict': 'Predict',
  'predict.step.run': 'Run',
  'predict.step.compare': 'Compare',
  'predict.step.explain': 'Explain',
  'predict.answer': 'Your prediction in {unit}',
  'predict.run': 'Run the experiment',
  'predict.skip': 'Another question',
  'predict.running': 'Running. Watch what happens.',
  'predict.runningOf': 'Run {n} of {total}: {label}',
  'predict.right': 'The lab agrees with you.',
  'predict.wrong': 'The lab disagrees. This is where the learning starts.',
  'predict.close': 'Very close: {error}% off.',
  'predict.far': 'You were {error}% off. Let’s find out why.',
  'predict.yours': 'You predicted',
  'predict.lab': 'The lab measured',
  'predict.why': 'Explain why',
  'predict.next': 'Next question',
  'predict.showExplanation': 'Show the explanation',
  'predict.explanation': 'The full picture',

  ...pendulum,
  ...projectile,
  ...collisions,
  ...computer,
  ...mentor,
  ...play,

  'app.switchLanguage': 'বাংলা',
  'app.switchLabel': 'Switch to Bangla',
  'mode.exam': 'Exam',
  'exam.title': 'Board-exam style problem',
  'exam.hint':
    'The numbers come from your current setup. Change it in Explore or drag in the lab, and the solution updates.',
  'exam.part.0': '(a)',
  'exam.part.1': '(b)',
  'exam.part.2': '(c)',
  'exam.part.3': '(d)',
  'exam.quantity': 'Quantity',
  'exam.book': 'By formula',
  'exam.lab': 'Lab',
  'exam.runToCompare': 'run to compare',
  'exam.notInSetup': 'not in this setup',
  'exam.difference': '{value}% apart',
  'exam.answer': 'Answer',
} as const;
