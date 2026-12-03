/** All user-visible text. To add Bangla, create bn.ts with the same keys. */
export const en = {
  'app.name': 'Project Z',
  'app.tagline': 'Mechanics Lab',

  'common.gravity': 'Gravity',
  'common.earth': 'Earth',
  'common.moon': 'Moon',
  'common.mars': 'Mars',
  'common.jupiter': 'Jupiter',
  'common.time': 'Time',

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
  'graphs.slopes': 'Show slopes',
  'graphs.slopesOff': 'Turn on slopes to see how each graph is built from the one above it.',
  'graphs.slopesOn':
    'Slope of position = velocity: {v} m/s. Slope of velocity = acceleration: {a} m/s².',
  'graphs.timeAxis': 'time (s)',
  'graphs.canvasLabel': 'Live graphs of position, velocity and acceleration against time',

  'pendulum.title': 'Simple pendulum',
  'pendulum.summary': 'What sets the time of one swing? Change one thing at a time and find out.',
  'pendulum.canvasLabel':
    'Pendulum swinging on a light rigid rod. Use the Starting angle control to set it by keyboard.',
  'pendulum.dragHint': 'Drag the bob and let go',
  'pendulum.length': 'Length',
  'pendulum.angle': 'Starting angle',
  'pendulum.mass': 'Mass',
  'pendulum.damping': 'Air damping',
  'pendulum.graphX': 'Position along arc, x (m)',
  'pendulum.graphV': 'Velocity, v (m/s)',
  'pendulum.graphA': 'Acceleration along arc, a (m/s²)',
  'pendulum.measured': 'Measured period',
  'pendulum.formula': 'Small-angle formula, 2π√(L/g)',
  'pendulum.difference': 'Measured vs formula',
  'pendulum.currentAngle': 'Angle now',
} as const;
