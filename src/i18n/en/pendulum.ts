export const pendulum = {
  'pendulum.title': 'Simple pendulum',
  'pendulum.nav': 'Pendulum',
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

  'pendulum.q.shorter': 'It gets shorter',
  'pendulum.q.same': 'It stays the same',
  'pendulum.q.longer': 'It gets longer',

  'pendulum.mass.prompt':
    'You swap a 1 kg bob for a 5 kg bob and change nothing else. What happens to the period, the time for one full swing?',
  'pendulum.mass.run1': '1 kg bob',
  'pendulum.mass.run2': '5 kg bob',
  'pendulum.mass.why': 'Why does the mass behave this way?',
  'pendulum.mass.why1': 'Gravity pulls equally hard on both bobs',
  'pendulum.mass.reply1':
    'Not quite. Gravity pulls five times harder on the 5 kg bob. So why doesn’t it speed up more?',
  'pendulum.mass.why2': 'The heavier bob is pulled harder, but is also harder to accelerate',
  'pendulum.mass.reply2': 'Yes. The two effects cancel exactly.',
  'pendulum.mass.why3': 'The change in mass was too small to notice',
  'pendulum.mass.reply3':
    'Try it in Explore with 0.1 kg and 5 kg, a factor of fifty. The period still won’t change.',
  'pendulum.mass.explanation':
    'The force along the arc is mg sin θ, and Newton’s second law says it equals ma. The m appears on both sides and cancels, leaving a = g sin θ. Air damping breaks this: it does not grow with mass, so a light bob dies down sooner.',

  'pendulum.len.prompt': 'You double the length from 1 m to 2 m. What happens to the period?',
  'pendulum.len.run1': '1 m long',
  'pendulum.len.run2': '2 m long',
  'pendulum.len.some': 'It grows, but less than double',
  'pendulum.len.double': 'It doubles',
  'pendulum.len.more': 'It more than doubles',
  'pendulum.len.why': 'The path is twice as long. Why isn’t the time simply doubled?',
  'pendulum.len.why1': 'The bob reaches a higher speed on the longer path',
  'pendulum.len.reply1': 'Yes. It travels twice as far, but about 1.4 times faster.',
  'pendulum.len.why2': 'Gravity is stronger on a longer pendulum',
  'pendulum.len.reply2': 'g is 9.81 m/s² in both runs. Think about how fast each bob gets.',
  'pendulum.len.why3': 'The longer pendulum swings through a smaller angle',
  'pendulum.len.reply3': 'Both were released from 10°. Think about how fast each bob gets.',
  'pendulum.len.explanation':
    'At the same angle both bobs have the same acceleration. With constant acceleration, distance grows with time squared, so twice the distance takes √2 ≈ 1.41 times as long. The exact motion follows the same rule: T = 2π√(L/g). To double the period you need four times the length.',

  'pendulum.amp.prompt':
    'You release the pendulum from 120° instead of 10°. What happens to the period?',
  'pendulum.amp.run1': 'From 10°',
  'pendulum.amp.run2': 'From 120°',
  'pendulum.amp.why': 'The formula 2π√(L/g) has no angle in it. Why does it fail here?',
  'pendulum.amp.why1': 'Air slows the wider swing down',
  'pendulum.amp.reply1': 'There is no air in this run: damping is zero. Look at the force instead.',
  'pendulum.amp.why2': 'Gravity gets weaker higher up',
  'pendulum.amp.reply2':
    'Over a metre or two, g hardly changes. But how much of it points along the arc?',
  'pendulum.amp.why3': 'The pull back to the centre does not keep growing with the angle',
  'pendulum.amp.reply3': 'Yes. It follows sin θ, which falls behind θ as the angle grows.',
  'pendulum.amp.explanation':
    'The textbook formula assumes sin θ ≈ θ. At 10° that is off by 0.5%. At 120°, θ is 2.09 but sin θ is only 0.87, so the bob is pulled back much more weakly than the formula assumes. It lingers near the top and the period is 37% longer. Galileo believed the period was the same for every swing. It is only nearly true, and only for small ones.',

  'pendulum.moon.prompt':
    'A 1 m pendulum takes about 2.0 s for a full swing on Earth. On the Moon, g is 1.62 m/s², about one sixth as strong. How long does one swing take there?',
  'pendulum.moon.why': 'How does the period depend on gravity?',
  'pendulum.moon.why1': 'One sixth of the gravity means six times the period',
  'pendulum.moon.reply1':
    'That would give 12 s. Compare it with the measured value: what power of 6 fits?',
  'pendulum.moon.why2': 'The period grows with the square root: √6 ≈ 2.5 times longer',
  'pendulum.moon.reply2': 'Yes. 2.0 s × 2.46 ≈ 4.9 s.',
  'pendulum.moon.why3': 'Gravity makes no difference',
  'pendulum.moon.reply3':
    'It does matter: the measured period is well over double the one on Earth.',
  'pendulum.moon.explanation':
    'From T = 2π√(L/g), the period depends on 1/√g. Earth’s g is 6.06 times the Moon’s, so the period is √6.06 ≈ 2.46 times longer. Turned around, timing a pendulum measures g. This is a classic lab experiment.',

  'pendulum.exam.stem':
    'A simple pendulum {L} m long is pulled aside to {angle}° and released, where g = {g} m/s².',
  'pendulum.exam.period': 'Find the period of the pendulum.',
  'pendulum.exam.seconds': 'How long must a seconds pendulum (period 2 s) be at this place?',
  'pendulum.exam.secondsTry':
    'Check it in the lab: set the length to {Ls} m and the angle to 5°, then run.',
  'pendulum.exam.mass': 'If the bob were twice as heavy, would the period change? Explain.',
  'pendulum.exam.massAnswer':
    'No. The period T = 2π√(L/g) contains only the length and g, not the mass. A heavier bob is pulled harder by gravity, but it is just as much harder to accelerate. Change the mass in Explore and watch the measured period stay the same.',
  'pendulum.exam.largeAngle':
    'The formula assumes a small swing. At {angle}° the real period is longer, which is why the lab disagrees. Try 5° to see them match.',
} as const;
