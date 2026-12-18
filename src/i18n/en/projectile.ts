export const projectile = {
  'projectile.title': 'Projectile motion',
  'projectile.nav': 'Projectile',
  'projectile.summary': 'One launch, two independent motions. Aim, fire and see where it lands.',
  'projectile.canvasLabel':
    'Projectile flying over flat ground. Use the Launch speed and Launch angle controls to aim by keyboard.',
  'projectile.dragHint': 'Drag the arrow to aim, let go to fire',
  'projectile.speed': 'Launch speed',
  'projectile.angle': 'Launch angle',
  'projectile.height': 'Launch height',
  'projectile.drag': 'Air drag, k',
  'projectile.target': 'Target',
  'projectile.landedAt': 'Landed at',
  'projectile.vertical': 'Vertical',
  'projectile.horizontal': 'Horizontal',
  'projectile.graphY': 'Height, y (m)',
  'projectile.graphVy': 'Vertical velocity (m/s)',
  'projectile.graphAy': 'Vertical acceleration (m/s²)',
  'projectile.graphX': 'Horizontal distance, x (m)',
  'projectile.graphVx': 'Horizontal velocity (m/s)',
  'projectile.graphAx': 'Horizontal acceleration (m/s²)',
  'projectile.range': 'Measured range',
  'projectile.formula': 'Level ground, no air: v² sin(2θ)/g',
  'projectile.peak': 'Maximum height',
  'projectile.speedNow': 'Speed now',
  'projectile.time': 'Time of flight',

  'projectile.q.same': 'They land in the same place',

  'projectile.pair.prompt':
    'Two shots at 15 m/s over level ground, with no air. One is launched at 30°, the other at 60°. Which goes farther?',
  'projectile.pair.run1': '30° launch',
  'projectile.pair.run2': '60° launch',
  'projectile.pair.why': 'The paths look completely different. What makes the ranges match?',
  'projectile.pair.why1': 'Both shots stay in the air for the same time',
  'projectile.pair.reply1':
    'Look at the height graphs: the 60° shot flies for much longer. So what must it lose?',
  'projectile.pair.why2': 'The steep shot flies longer but moves forward more slowly',
  'projectile.pair.reply2': 'Yes. Range is forward speed × flight time, and the two trade off.',
  'projectile.pair.why3': 'They have the same forward speed',
  'projectile.pair.reply3':
    'The forward speed is v cos θ: 13 m/s at 30° but only 7.5 m/s at 60°. What makes up for that?',
  'projectile.pair.explanation':
    'Forward speed is v cos θ and flight time is 2v sin θ/g. Multiply them and the range is v² sin(2θ)/g. Since sin 60° = sin 120°, launch angles of 30° and 60° give the same range. So does any pair that adds up to 90°.',

  'projectile.tower.prompt':
    'You throw a ball at 10 m/s from the top of a 10 m tower, with no air. Which launch angle lands farther away?',
  'projectile.tower.run1': '45° launch',
  'projectile.tower.run2': '30° launch',
  'projectile.tower.why': '45° is best on level ground. Why not from a tower?',
  'projectile.tower.why1': 'The fall gives extra flight time anyway, so forward speed matters more',
  'projectile.tower.reply1': 'Yes. Time from the fall is free, so spend more speed going forward.',
  'projectile.tower.why2': 'Gravity is weaker at the top of the tower',
  'projectile.tower.reply2':
    'Over 10 m, g changes by a few parts in a million. Think about the flight time instead.',
  'projectile.tower.why3': 'The 30° shot stays in the air longer',
  'projectile.tower.reply3':
    'The 45° shot flies slightly longer, because it starts with more upward speed. So what does the 30° shot have more of?',
  'projectile.tower.explanation':
    '45° is the best compromise between flight time and forward speed only when the landing is at launch height. From a tower, much of the flight time comes from the drop, whatever the angle. A flatter shot gives up a little time for more forward speed. The higher the tower, the flatter the best angle.',

  'projectile.air.prompt':
    'Now there is strong air drag, like on a very light ball. You launch at 30 m/s over level ground. Which angle goes farther?',
  'projectile.air.run1': '45° with drag',
  'projectile.air.run2': '35° with drag',
  'projectile.air.why': 'Why does drag favour the flatter shot?',
  'projectile.air.why1': 'Drag only acts sideways, so height is free',
  'projectile.air.reply1':
    'Drag always points against the motion, so it slows the climb too. What happens late in the flight?',
  'projectile.air.why2': 'A flatter shot feels no drag',
  'projectile.air.reply2': 'It does: drag depends on speed, and both shots start at 30 m/s.',
  'projectile.air.why3': 'Drag kills the forward speed, so extra time in the air gains little',
  'projectile.air.reply3': 'Yes. Late in the flight the ball is falling almost straight down.',
  'projectile.air.explanation':
    'Aiming higher buys flight time, which helps only if the ball keeps moving forward. With drag, the forward speed drains away, so the last part of a high flight covers little ground. The best angle drops below 45°. Run both in Explore and look at the horizontal velocity graph: without air it is flat, with drag it decays.',

  'projectile.range.prompt':
    'You launch at 14 m/s and 45° over level ground, with no air and g = 9.81 m/s². How far away does it land?',
  'projectile.range.why': 'Which pair of facts gives the range?',
  'projectile.range.why1': 'Launch speed × flight time',
  'projectile.range.reply1':
    'That gives the distance if it flew in a straight line. Only part of the speed points forward.',
  'projectile.range.why2': 'Forward speed × flight time',
  'projectile.range.reply2': 'Yes. The horizontal motion is steady, and gravity sets how long it lasts.',
  'projectile.range.why3': 'Maximum height × 2',
  'projectile.range.reply3':
    'At 45° the range is four times the maximum height, but that is a result, not a cause.',
  'projectile.range.explanation':
    'The forward speed is 14 cos 45° = 9.90 m/s and never changes. The upward speed is also 9.90 m/s, and gravity takes 9.90/9.81 = 1.01 s to cancel it, then as long again to bring the ball down. So the range is 9.90 × 2.02 ≈ 20 m.',

  'projectile.exam.stem':
    'A ball is thrown from the ground at {v} m/s, at {angle}° above the horizontal, where g = {g} m/s².',
  'projectile.exam.height': 'Find the maximum height.',
  'projectile.exam.time': 'Find the time of flight.',
  'projectile.exam.range': 'Find the horizontal range.',
  'projectile.exam.other':
    'At what other angle would the ball land at the same distance? Show it mathematically.',
  'projectile.exam.otherAnswer':
    'At {other}°. Since sin(2 × {other}°) = sin(2 × {angle}°), the formula gives the same range. Set the angle to {other}° and run to check.',
  'projectile.exam.only45':
    'None. At 45°, 90° − θ is 45° again, so no other angle gives this range. It is also the longest range possible at this speed.',
  'projectile.exam.assumptions':
    'These textbook formulas assume a launch from the ground with no air. Your setup has launch height or air drag, so the lab gives different values.',
} as const;
