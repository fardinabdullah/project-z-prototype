/**
 * Everything the mentor Kinetic says, and the Minds Behind the Field cards.
 * Which line is said when is decided by each experiment's mentor.ts.
 */
export const mentor = {
  'mentor.name': 'Kinetic',
  'mentor.intro':
    "I'm Kinetic, a learning guide inspired by the work of Sir Isaac Newton, whose laws laid the foundation of classical mechanics. I'm not a replica of Newton. I'm here to help you think like a physicist.",
  'mentor.begin': "Let's begin",
  'mentor.turnOff': 'Hide Kinetic',
  'mentor.turnOn': 'Show the mentor Kinetic',
  'mentor.hint1': 'Give me a nudge',
  'mentor.hint2': 'A stronger hint',
  'mentor.hint3': 'Explain it',
  'mentor.hintCount': 'Hint {n} of {total}',
  'mentor.whatIf': 'What if…',
  'mentor.next': 'Got it, what else?',
  'mentor.kind.misconception': 'A common trap',
  'mentor.kind.observation': 'Notice this',
  'mentor.idle': 'Change one thing at a time and watch what happens.',
  'mentor.predict.think':
    'Make your prediction first. A wrong guess you can explain teaches more than a lucky right one. Stuck? Ask me for a nudge.',
  'mentor.predict.watch': 'Watch closely. Does what you see match what you predicted?',
  'mentor.predict.right':
    'Your prediction held up. Before you pick a reason, can you say why in one sentence of your own?',
  'mentor.predict.wrong':
    'The lab disagrees, and that is useful: it shows exactly where your picture of the physics needs fixing.',
  'mentor.exam':
    'In the exam, write the formula first, then put in the numbers with their units, then the answer with its unit. Each step earns marks. When the formula and the lab differ, ask which assumption broke.',

  // Pendulum, Explore
  'mentor.pendulum.idle':
    'Drag the bob and let go. Then change one thing at a time and watch the measured period.',
  'mentor.pendulum.idle.whatIf':
    'What sets the time of one swing: the length, the mass, or how far you pull it? Decide before you try.',
  'mentor.pendulum.largeAngle':
    'At {angle}° the swing is large. The formula 2π√(L/g) assumes a small swing, so compare it with the measured period: they no longer agree.',
  'mentor.pendulum.largeAngle.whatIf':
    'At what angle does the difference first reach 1%? Lower the angle a few degrees at a time and find out.',
  'mentor.pendulum.damping':
    'With air resistance the swings die away, but watch the measured period: each swing still takes almost the same time.',
  'mentor.pendulum.damping.whatIf':
    'What if the damping were so strong that the bob crept to the bottom without swinging past it?',
  'mentor.pendulum.heavy':
    'Many people expect a heavier bob to swing faster. At {mass} kg, has the measured period changed?',
  'mentor.pendulum.heavy.whatIf':
    'Gravity pulls harder on a heavy bob. What else is bigger for a heavy bob, and why might the two cancel?',
  'mentor.pendulum.weakGravity':
    'With g = {gravity} m/s², gravity pulls the bob back gently, so each swing takes longer. The period grows as 1/√g.',
  'mentor.pendulum.weakGravity.whatIf':
    'On Jupiter g is 24.79 m/s². Will the period be longer or shorter than on Earth, and by roughly how much?',
  'mentor.pendulum.long':
    'At {length} m the pendulum is long. A common mistake is to think twice the length gives twice the period. Check: does it?',
  'mentor.pendulum.long.whatIf':
    'What length gives exactly twice the period of a 1 m pendulum? Try your guess.',

  // Pendulum, Predict
  'mentor.pendulum.mass.hint1': 'Think about two things: what pulls the bob, and what resists being sped up.',
  'mentor.pendulum.mass.hint2':
    'A heavier bob feels a bigger pull from gravity, but it also needs a bigger force to speed up by the same amount. Which effect wins?',
  'mentor.pendulum.mass.hint3':
    'Both grow in exactly the same proportion as the mass, so they cancel. The acceleration, and so the period, does not depend on the mass.',
  'mentor.pendulum.mass.less':
    'Many people think heavier pendulums swing faster. Gravity does pull harder on the heavy bob, but its extra mass resists speeding up just as much.',
  'mentor.pendulum.mass.more':
    'A heavy bob does not lag behind. Its extra weight is exactly matched by its extra inertia, so it keeps the same time.',
  'mentor.pendulum.mass.whatIf': 'Would the mass matter on the Moon? What about with strong air resistance?',
  'mentor.pendulum.len.hint1': 'A longer string means a longer path. Does the bob also move faster?',
  'mentor.pendulum.len.hint2': 'Look at the formula: T = 2π√(L/g). What does a square root do to a doubling?',
  'mentor.pendulum.len.hint3':
    'Doubling L multiplies T by √2 ≈ 1.41: longer, but not twice as long.',
  'mentor.pendulum.len.same':
    'Length matters: a longer pendulum has farther to travel, and its bob does not speed up enough to make up for it.',
  'mentor.pendulum.len.double':
    'The period grows with √L, not L. To double the period you need four times the length.',
  'mentor.pendulum.len.more':
    'It grows by less than that: the period goes as √L, so doubling the length gives about 1.41 times the period.',
  'mentor.pendulum.len.whatIf': 'How long must a pendulum be to take exactly 2 s per swing on Earth?',
  'mentor.pendulum.amp.hint1': 'Is the textbook formula exact, or does it assume something?',
  'mentor.pendulum.amp.hint2':
    'The formula 2π√(L/g) uses sin θ ≈ θ, which is only true for small angles. Is 120° small?',
  'mentor.pendulum.amp.hint3':
    'At large angles the pull back towards the middle is weaker than the formula assumes, so the swing takes longer: about 37% longer at 120°.',
  'mentor.pendulum.amp.same':
    'Galileo noticed that small swings take the same time whatever their size, and for small swings that is right. For big swings it fails, because sin θ ≈ θ no longer holds.',
  'mentor.pendulum.amp.less':
    'A bigger swing does reach a higher speed, but its path is longer and the pull near the ends is weaker, so it ends up slower.',
  'mentor.pendulum.amp.whatIf':
    'Up to what angle is the formula within 1%? Find it in Explore by comparing the two readouts.',
  'mentor.pendulum.moon.hint1': 'Weaker gravity: will the bob swing back faster or slower?',
  'mentor.pendulum.moon.hint2': 'Use T = 2π√(L/g) with L = 1 m and g = 1.62 m/s².',
  'mentor.pendulum.moon.hint3': '√(1/1.62) ≈ 0.786, and 2π × 0.786 ≈ 4.9 s.',
  'mentor.pendulum.moon.low':
    'Too short. Weaker gravity pulls the bob back more gently, so each swing takes longer than on Earth, not shorter.',
  'mentor.pendulum.moon.high':
    'Too long. The period grows with 1/√g, not 1/g. Gravity is 6 times weaker, so the period is √6 ≈ 2.45 times longer.',
  'mentor.pendulum.moon.whatIf': 'How long would a Moon pendulum need to be to keep the same time as a 1 m one on Earth?',

  // Projectile, Explore
  'mentor.projectile.idle':
    'Drag the arrow to aim and set the speed, then compare the two height graphs: which one is a straight line?',
  'mentor.projectile.idle.whatIf': 'Which launch angle gives the longest range here? Predict, then try a few.',
  'mentor.projectile.best45Height':
    'Many people learn that 45° always goes farthest. From a height of {height} m it does not. Try 35° and 40° and compare the range.',
  'mentor.projectile.best45Height.whatIf':
    'The higher the launch, the flatter the best angle. Why would extra height reward a flatter shot?',
  'mentor.projectile.best45Drag':
    '45° is the best angle only without air. With drag, try a few lower angles and watch the range.',
  'mentor.projectile.best45Drag.whatIf':
    'Which part of the flight does drag hurt most: the climb, the top, or the fall?',
  'mentor.projectile.drag':
    'With drag the path is no longer a symmetric parabola: it comes down more steeply than it went up.',
  'mentor.projectile.drag.whatIf':
    'Look at the horizontal velocity graph. Without air it is flat. What does it do now, and why?',
  'mentor.projectile.steep':
    'At {angle}° the shot goes high but not far. Range depends on sin 2θ, which is small near 90°.',
  'mentor.projectile.steep.whatIf': 'Which lower angle lands at the same spot? The two angles add up to a special number.',
  'mentor.projectile.moon':
    'With g = {gravity} m/s² the same throw flies much higher and farther. Range goes as 1/g.',
  'mentor.projectile.moon.whatIf': 'On the Moon (g = 1.62 m/s²), how many times farther does the same throw go?',

  // Projectile, Predict
  'mentor.projectile.pair.hint1': 'The 60° shot stays up longer. What does it have less of?',
  'mentor.projectile.pair.hint2':
    'Range is forward speed × flight time. Compare cos θ and sin θ for 30° and 60°.',
  'mentor.projectile.pair.hint3':
    'Range is v² sin 2θ / g, and sin 60° = sin 120°. So both shots land in the same place.',
  'mentor.projectile.pair.less':
    'A flatter shot moves forward faster, but it comes down sooner. For 30° and 60°, the two effects balance exactly.',
  'mentor.projectile.pair.more':
    'A steeper shot stays up longer, but moves forward slowly. For 30° and 60°, the two effects balance exactly.',
  'mentor.projectile.pair.whatIf': 'Which angle pairs with 20° to land at the same spot?',
  'mentor.projectile.tower.hint1':
    'Does 45° still give the best balance when the ball lands below where it started?',
  'mentor.projectile.tower.hint2':
    'From a tower, much of the flight time comes from the drop, whatever the angle you choose.',
  'mentor.projectile.tower.hint3':
    'Since the drop gives every shot extra time, it pays to aim flatter and take more forward speed. The best angle is below 45°.',
  'mentor.projectile.tower.less':
    '"45° always goes farthest" is true only when the ball lands at the height it was launched from, with no air. From a tower, a flatter shot wins.',
  'mentor.projectile.tower.same':
    'The angle does matter here. The drop adds time to every shot, and that rewards the shot with more forward speed.',
  'mentor.projectile.tower.whatIf': 'Set the height to 50 m in Explore. What is the best angle now?',
  'mentor.projectile.air.hint1': 'Drag pushes against the motion. Which shot is in the air longer for drag to act on?',
  'mentor.projectile.air.hint2': 'A high shot loses most of its forward speed before it comes down.',
  'mentor.projectile.air.hint3':
    'With drag, a flatter shot wins: less time in the air means less forward speed lost. The best angle drops below 45°.',
  'mentor.projectile.air.less':
    '45° is best only with no air. Drag eats the forward speed of a high, long flight, so a flatter shot goes farther.',
  'mentor.projectile.air.same':
    'Drag does not affect both shots equally. The higher one spends longer in the air and loses more.',
  'mentor.projectile.air.whatIf': 'Turn drag up to the maximum. Does the best angle get even lower?',
  'mentor.projectile.range.hint1': 'Split the speed into a forward part and an upward part.',
  'mentor.projectile.range.hint2':
    'At 45° both parts are 14 × 0.707 ≈ 9.9 m/s. How long does gravity take to stop the upward part?',
  'mentor.projectile.range.hint3':
    'Up takes 9.9 / 9.81 ≈ 1.01 s, and down takes as long again: 2.02 s. Range ≈ 9.9 × 2.02 ≈ 20 m.',
  'mentor.projectile.range.low':
    'Too short. Remember the ball takes as long to come down as to go up, so double the time to the top.',
  'mentor.projectile.range.high':
    'Too far. Only part of the speed points forward, v cos θ, and the flight lasts 2v sin θ / g.',
  'mentor.projectile.range.whatIf': 'If you doubled the launch speed, how far would it go? (Not twice as far.)',

  // Collisions, Explore
  'mentor.collisions.idle':
    'Drag the arrows on the carts to set their speeds. Watch the momentum bars: the total before equals the total after, every time.',
  'mentor.collisions.idle.whatIf': 'Can you make both carts stop dead after the collision?',
  'mentor.collisions.noImpact':
    'Cart A is not catching up with cart B, so they will never meet. Give A a higher speed to the right than B.',
  'mentor.collisions.noImpact.whatIf':
    'If both carts move right, which one has to be faster for a collision to happen?',
  'mentor.collisions.stick':
    'The carts stick together. Momentum stays the same, but look at the kinetic energy bars: some is lost, turned into heat, sound and bent metal.',
  'mentor.collisions.stick.whatIf': 'Can you set the speeds so that all of the kinetic energy is lost?',
  'mentor.collisions.swap':
    'Equal masses in an elastic collision simply swap velocities. Watch what each cart does after impact.',
  'mentor.collisions.swap.whatIf': 'What happens if one cart starts at rest?',
  'mentor.collisions.elastic':
    'Elastic: the kinetic energy bars before and after are the same height. Real carts always lose a little; e = 1 is an ideal.',
  'mentor.collisions.elastic.whatIf': 'Is momentum conserved when the collision is not elastic? Lower e and check.',

  // Collisions, Predict
  'mentor.collisions.equal.hint1': 'In an elastic collision, both momentum and kinetic energy stay the same.',
  'mentor.collisions.equal.hint2': 'Think of a straight shot in carrom or billiards.',
  'mentor.collisions.equal.hint3':
    'The only way to keep both totals is to swap velocities: A stops and B leaves at A’s speed.',
  'mentor.collisions.equal.forward':
    'If A kept moving, B would leave with less than A’s speed, and some energy would be missing. Equal masses swap velocities.',
  'mentor.collisions.equal.back':
    'If A bounced back, B would need extra momentum to balance it, and the energy would not add up. A simply stops.',
  'mentor.collisions.equal.whatIf': 'What if B were rolling towards A at the same speed?',
  'mentor.collisions.heavy.hint1': 'Think of a ball thrown at a wall.',
  'mentor.collisions.heavy.hint2':
    'B is five times heavier, so it hardly gets moving. Where can A’s momentum go?',
  'mentor.collisions.heavy.hint3':
    'A bounces back. Because A’s momentum reverses, B can take more momentum than A started with.',
  'mentor.collisions.heavy.forward':
    'A light cart cannot shove a much heavier one forward and keep going. It bounces off, like a ball off a wall.',
  'mentor.collisions.heavy.stops':
    'A stops only when the masses are equal. Against a heavier cart, it bounces back.',
  'mentor.collisions.heavy.whatIf': 'What if B were five times lighter instead?',
  'mentor.collisions.stick.hint1': 'What stays the same in every collision, bouncy or not?',
  'mentor.collisions.stick.hint2': 'Total momentum before: 2 kg × 1.5 m/s = 3 kg·m/s.',
  'mentor.collisions.stick.hint3': 'Afterwards 3 kg move together, so v = 3 ÷ 3 = 1 m/s.',
  'mentor.collisions.stickq.low':
    'Too slow. Momentum is never lost in a collision; only kinetic energy is. 3 kg·m/s shared by 3 kg gives 1 m/s.',
  'mentor.collisions.stickq.high':
    'Too fast. Kinetic energy is not kept when carts stick, so use momentum: 3 kg·m/s ÷ 3 kg.',
  'mentor.collisions.stickq.whatIf': 'How much kinetic energy was lost? Check the bars.',
  'mentor.collisions.loss.hint1': 'Use momentum to find the speed afterwards, then work out ½mv².',
  'mentor.collisions.loss.hint2': 'Twice the mass at half the speed. What happens to ½mv²?',
  'mentor.collisions.loss.hint3': '2 × (½)² = ½, so half of the kinetic energy is left.',
  'mentor.collisions.loss.all':
    'Not all of it: the joined carts are still moving, so they still have kinetic energy.',
  'mentor.collisions.loss.none':
    'Momentum is conserved in every collision, but kinetic energy only in elastic ones. When carts stick, some becomes heat and sound.',
  'mentor.collisions.loss.whatIf': 'How could two carts collide so that all the kinetic energy disappears?',

  // Minds Behind the Field
  'minds.title': 'Minds Behind the Field',
  'minds.who': 'Who',
  'minds.found': 'What they found',
  'minds.thinking': 'How they thought',
  'minds.here': 'In this lab',
  'minds.galileo.name': 'Galileo Galilei',
  'minds.galileo.years': '1564–1642, Italy',
  'minds.galileo.who':
    'A mathematician and astronomer who made careful experiment, not ancient authority, the judge of how nature works.',
  'minds.galileo.found':
    'Small pendulum swings keep time whatever their size. Falling bodies speed up at the same rate whatever their weight. A thrown body moves forward steadily while it falls, so its path is a parabola. With a telescope he improved, he saw the moons of Jupiter.',
  'minds.galileo.thinking':
    'He measured rather than argued. He slowed falling down with gentle ramps so he could time it with water clocks, and he pictured ideal cases without friction to find the simple rule hidden underneath.',
  'minds.newton.name': 'Isaac Newton',
  'minds.newton.years': '1643–1727, England',
  'minds.newton.who':
    'A mathematician and physicist whose book Principia (1687) explained motion on Earth and in the sky with one set of laws.',
  'minds.newton.found':
    'Three laws of motion. Universal gravitation: the pull that drops an apple also holds the Moon in orbit. Calculus, developed at about the same time as Leibniz. Experiments showing that white light is a mix of colours.',
  'minds.newton.thinking':
    'Find a few general laws, write them in mathematics, then test what they predict against measurement. He built openly on the work of Galileo, Kepler and others.',
  'minds.pendulum.galileo':
    'Galileo found that a pendulum’s small swings take the same time whatever their size, and that the time depends on the length. You test both rules here, and see where the first one breaks.',
  'minds.pendulum.newton':
    'Newton’s second law, applied to the bob, gives θ″ = −(g/L) sin θ: the equation this lab solves. He also swung pendulums of gold, silver, wood and other materials to show that gravity pulls all matter alike.',
  'minds.projectile.galileo':
    'Galileo showed that a projectile is two motions at once: steady forward and accelerating downward. Together they make the parabola you see, and he worked out that 45° gives the longest range over level ground.',
  'minds.projectile.newton':
    'Newton imagined a cannon on a mountain firing faster and faster, until the ball falls all the way around the Earth. A projectile and the Moon obey the same law of gravity.',
  'minds.collisions.galileo':
    'Galileo’s idea of inertia, that a moving body keeps moving unless something stops it, is why the carts glide at a steady speed between collisions.',
  'minds.collisions.newton':
    'Newton’s third law says the carts push each other equally hard, in opposite directions, during contact. Conservation of momentum follows from it. He also measured how bouncy colliding balls are: the e on this track.',
} as const;
