export const collisions = {
  'collisions.title': 'Collisions on a track',
  'collisions.nav': 'Collisions',
  'collisions.summary': 'Two carts, no friction. What survives the crash, and what doesn’t?',
  'collisions.canvasLabel':
    'Two carts on a track, with bars comparing momentum and kinetic energy before and after they collide. Use the velocity controls to set them by keyboard.',
  'collisions.dragHint': 'Pull a cart sideways to set its velocity',
  'collisions.restitution': 'Bounciness, e',
  'collisions.elastic': 'Elastic',
  'collisions.inelastic': 'Inelastic',
  'collisions.perfectlyInelastic': 'Perfectly inelastic',
  'collisions.massA': 'Mass of A',
  'collisions.vA': 'Velocity of A',
  'collisions.massB': 'Mass of B',
  'collisions.vB': 'Velocity of B',
  'collisions.cartA': 'Cart A',
  'collisions.cartB': 'Cart B',
  'collisions.graphX': 'Position, x (m)',
  'collisions.graphV': 'Velocity, v (m/s)',
  'collisions.graphA': 'Acceleration, a (m/s²)',
  'collisions.before': 'Before',
  'collisions.after': 'After',
  'collisions.momentum': 'Momentum',
  'collisions.energy': 'Kinetic energy',
  'collisions.lost': 'Kinetic energy lost',
  'collisions.totalMomentum': 'Total momentum now',
  'collisions.totalEnergy': 'Total kinetic energy now',
  'collisions.measuredVA': 'Velocity of A afterwards',
  'collisions.measuredTogether': 'Velocity after sticking',
  'collisions.measuredLeft': 'Kinetic energy left',

  'collisions.q.forward': 'A keeps moving forward, more slowly',
  'collisions.q.stops': 'A stops dead',
  'collisions.q.back': 'A bounces backward',

  'collisions.equal.prompt':
    'Cart A rolls into an identical cart B, which is at rest. The collision is elastic, so no kinetic energy is lost. What does A do?',
  'collisions.equal.why': 'Why can’t they share the motion, each moving off at half speed?',
  'collisions.equal.why1': 'That would conserve momentum but lose kinetic energy',
  'collisions.equal.reply1': 'Yes. Half the energy would be gone, so it wouldn’t be elastic.',
  'collisions.equal.why2': 'That would not conserve momentum',
  'collisions.equal.reply2':
    'It would: two carts at half speed carry the same total momentum. Now check the energy, which uses v².',
  'collisions.equal.why3': 'Cart B is at rest, so it has to take everything',
  'collisions.equal.reply3':
    'Being at rest isn’t enough. With a heavier or lighter B, A would keep moving. Check the energy of the half-speed idea.',
  'collisions.equal.explanation':
    'Momentum and kinetic energy must both stay the same. For equal masses only one outcome satisfies both: the carts swap velocities. A stops and B leaves at A’s old speed. You see the same thing in a straight billiard shot or a Newton’s cradle.',

  'collisions.heavy.prompt':
    'Now B is five times heavier than A and still at rest. A hits it at 2 m/s in an elastic collision. What does A do?',
  'collisions.heavy.why': 'After the bounce, how does B’s momentum compare with A’s original momentum?',
  'collisions.heavy.why1': 'Smaller, because B moves slowly',
  'collisions.heavy.reply1':
    'B is slow but heavy. Look at the momentum bars: how far past the total does B’s bar start?',
  'collisions.heavy.why2': 'Equal, because momentum is conserved',
  'collisions.heavy.reply2':
    'The total is conserved, but A now carries some too, and it points backward. So what must B carry?',
  'collisions.heavy.why3': 'Larger, because A now has momentum pointing backward',
  'collisions.heavy.reply3': 'Yes. B carries 3.33 kg·m/s and A carries −1.33, which adds up to 2.',
  'collisions.heavy.explanation':
    'Momentum has a direction. A starts with 2 kg·m/s and ends with −1.33 kg·m/s, so it has changed by 3.33. B gains exactly that. During contact the carts push each other equally hard, as Newton’s third law says, but the light cart’s velocity changes five times as much.',

  'collisions.stick.prompt':
    'A 2 kg cart moving at 1.5 m/s hits a 1 kg cart at rest, and they stick together. How fast do they move afterwards?',
  'collisions.stick.why': 'Which rule gives the final speed?',
  'collisions.stick.why1': 'Kinetic energy before equals kinetic energy after',
  'collisions.stick.reply1':
    'That would give 1.22 m/s, not what the lab measured. Sticking together always loses kinetic energy.',
  'collisions.stick.why2': 'Momentum before equals momentum after',
  'collisions.stick.reply2': 'Yes. 2 × 1.5 = 3 kg·m/s, now shared by 3 kg.',
  'collisions.stick.why3': 'The final speed is the average of the two speeds',
  'collisions.stick.reply3':
    'The plain average is 0.75 m/s. The heavier cart has to count for more. What quantity does that?',
  'collisions.stick.explanation':
    'No outside force pushes along the track, so total momentum stays at 3 kg·m/s. The joined carts have a mass of 3 kg, so they move at 3/3 = 1 m/s. Momentum is conserved in every collision here, bouncy or not.',

  'collisions.loss.prompt':
    'Cart A hits an identical cart at rest and they stick together. How much of the kinetic energy is left?',
  'collisions.loss.all': 'All of it',
  'collisions.loss.half': 'Half of it',
  'collisions.loss.none': 'None of it',
  'collisions.loss.why': 'Momentum is fully conserved. Where did the missing kinetic energy go?',
  'collisions.loss.why1': 'It turned into momentum',
  'collisions.loss.reply1':
    'Momentum and energy are different quantities with different units. One can’t turn into the other.',
  'collisions.loss.why2': 'It was destroyed',
  'collisions.loss.reply2': 'Energy is never destroyed. It can stop being kinetic, though.',
  'collisions.loss.why3': 'Into heat, sound and bending the parts that stuck',
  'collisions.loss.reply3': 'Yes. Total energy is conserved, but it is no longer all kinetic.',
  'collisions.loss.explanation':
    'The joined carts have twice the mass and half the speed. Kinetic energy is ½mv², so it becomes 2 × (½)² = ½ of what it was. With a heavier target more is lost, and with a lighter one less. If two equal carts meet head-on at equal speeds and stick, all of it is lost.',

  'collisions.exam.stem':
    'Cart A of mass {mA} kg moves at {vA} m/s and cart B of mass {mB} kg moves at {vB} m/s along the same straight track. They collide.',
  'collisions.exam.momentum': 'Find the total momentum before the collision.',
  'collisions.exam.stick':
    'If the carts stick together, find their common velocity and the kinetic energy lost.',
  'collisions.exam.elastic': 'If the collision is elastic, find the velocity of each cart afterwards.',
  'collisions.exam.tryStick': 'To check with the lab, choose Perfectly inelastic in Explore and run.',
  'collisions.exam.tryElastic': 'To check with the lab, choose Elastic in Explore and run.',
  'collisions.exam.noImpact':
    'With these velocities the carts never meet. Make A faster than B to get a collision.',
  'collisions.exam.total': 'Total momentum',
  'collisions.exam.common': 'Common velocity',
  'collisions.exam.lostEnergy': 'Kinetic energy lost',
  'collisions.exam.vA': 'A afterwards',
  'collisions.exam.vB': 'B afterwards',
} as const;
