import type { ToolCopy } from '../types';

/** Scientific Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Scientific Calculator Online: Trig, Logs, Powers, Factorials | YappyKit',
  seoDescription:
    'Type a whole calculation such as sqrt(2) × sin(45) and see the answer as you type. Trig in degrees or radians, logs, powers, roots, factorials and brackets.',
  heroTitle: 'Scientific Calculator',
  heroNote:
    'Type a whole calculation, or tap the keys. The answer updates as you type, in degrees or radians, and Enter keeps it in a history you can reuse.',
  content: {
    howItWorks: [
      'The calculation is read as a whole, with the usual order of operations: brackets, then powers and factorials, then × and ÷, then + and −. So 2 + 3 × 4 is 14, not 20.',
      'Powers group from the right, so 2^3^2 is 2^9 = 512. A minus sign in front binds more loosely than a power, so −2^2 is −4, as written on paper.',
      'The text you type is only ever read as arithmetic. It is never run as code, and it never leaves your device.',
    ],
    steps: [
      'Type the calculation, or build it with the keypad.',
      'Pick Degrees or Radians for sin, cos and tan.',
      'Read the answer below as you type.',
      'Press Enter or = to keep it in the history, and tap a history line to use it again.',
    ],
    tips: [
      'You can skip the × between a number and a bracket or a name: 2pi and 3(4 + 1) both work.',
      'A % after a number means per cent: 200 × 15% is 30.',
      'Functions such as round, floor, ceil, abs, cbrt, log2 and exp can be typed even though they have no key.',
    ],
    faqs: [
      {
        q: 'Why does sin(30) give −0.988 instead of 0.5?',
        a: 'The calculator is set to radians, where 30 means 30 radians. Switch the angle setting to Degrees and sin(30) is 0.5.',
      },
      {
        q: 'What is the difference between log and ln?',
        a: 'log is the logarithm to base 10, so log(1000) is 3. ln is the natural logarithm, to base e, so ln(e) is 1. Type log2 for base 2.',
      },
      {
        q: 'Why does 0.1 + 0.2 show 0.3 here when some calculators show 0.30000000000000004?',
        a: 'Computers store decimals in binary, which cannot hold 0.1 exactly. The answer is rounded to 12 significant digits, which hides that tiny error without hiding any real digits of a normal calculation.',
      },
    ],
  },
  article: {
    heading: 'Typing a calculation the way it is written',
    paragraphs: [
      'A handheld calculator works one key at a time, and older ones work out each step as soon as you press it. Type 2 + 3 × 4 on one of those and you can get 20. This calculator reads the whole line first and follows the order of operations taught in school: brackets, then powers, then multiplication and division, then addition and subtraction. So 2 + 3 × 4 is 14, and (2 + 3) × 4 is 20.',
      'Some rules surprise people. Powers group from the right, so 2^3^2 means 2 to the power 9, which is 512, not 8 squared. A leading minus sign applies after the power, so −2^2 is −4; type (−2)^2 for 4. Implicit multiplication has the same rank as ×, so 1/2pi is a half times pi, about 1.5708, not one over two pi. When in doubt, add brackets: they cost nothing and remove all doubt.',
      'Angles are the other common trap. The trig functions sin, cos and tan take an angle, and the angle setting says whether 30 means 30 degrees or 30 radians. A full turn is 360 degrees or 2pi radians. In degrees, the tool gives exact answers on the axes, so sin(180) is 0 and not a tiny leftover such as 1.2e-16. The inverse functions asin, acos and atan return their angle in the unit you have chosen.',
      'A worked example: a ramp rises 1.2 m over a sloping length of 4 m. Its angle is asin(1.2 / 4), which is about 17.4576 degrees. The horizontal distance it covers is sqrt(4^2 − 1.2^2), about 3.8158 m. Both can be typed as written, and Enter saves each one so you can tap it back later.',
      'The calculator has limits. It shows 12 significant digits and works in standard double precision, so very large or very small results are shown in e-notation, such as 6.02214076e+23. Factorials stop at 170!, the largest that fits. It has no memory keys, no variables beyond pi and e, and no complex numbers, and a calculation can be up to 1,000 characters long. The history lasts until you leave the page.',
    ],
  },
};

export default copy;
