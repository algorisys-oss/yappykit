import type { ToolCopy } from '../types';

/** Exponent Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Exponent Calculator: Powers and nth Roots, Exact Digits | YappyKit',
  seoDescription:
    'Raise any number to any power, or take a square, cube or nth root. Whole-number powers show every digit, up to 10,000 of them. Runs in your browser.',
  heroTitle: 'Exponent Calculator',
  heroNote:
    'Work out a power such as 2 to the 10th, or a root such as the cube root of 27. Whole-number answers are exact, with every digit shown.',
  content: {
    howItWorks: [
      'In power mode, the base is multiplied by itself as many times as the exponent says. When both are whole numbers and the exponent is 0 or more, the answer is worked out exactly, so 2 to the 100th shows all 31 digits.',
      'Negative and decimal exponents give decimal answers, rounded to 10 significant digits. A negative exponent means 1 divided by the power, and an exponent of 0.5 is a square root.',
      'In root mode, the calculator finds the number that, raised to the root, gives your number back. When that number is whole, it is shown exactly. Everything runs on this page.',
    ],
    steps: [
      'Pick what you want to work out: a power or a root.',
      'For a power, type the base and the exponent. For a root, type the number and which root you want.',
      'Read the answer, with its digit count and scientific notation for large results.',
      'Press Copy beside any row to copy it.',
    ],
    tips: [
      'For a cube root, switch to root mode. An exponent of 0.333 in power mode is only close to 1/3, so the answer is only close too.',
      'A negative number has a real cube root but no real square root. Root mode gives -3 for the cube root of -27.',
      'Very large answers switch to scientific notation, such as 1 × 10^10005, so they stay readable.',
      'Commas and spaces in the numbers are ignored, so 1,000,000 works.',
    ],
    faqs: [
      {
        q: 'What does a negative exponent mean?',
        a: 'It means 1 divided by the positive power. 2 to the power -3 is 1 divided by 2 cubed, which is 1/8 or 0.125.',
      },
      {
        q: 'Why is anything to the power 0 equal to 1?',
        a: 'Each step down in the exponent divides by the base: 2 cubed is 8, 2 squared is 4, 2 to the 1st is 2, and dividing once more gives 1. The calculator also treats 0 to the power 0 as 1, the usual convention in algebra and in most programming languages.',
      },
      {
        q: 'Why does a negative base with a decimal exponent give no answer?',
        a: 'An exponent such as 0.5 asks for a square root, and a negative number has no real square root. The answer would be a complex number, which this calculator does not handle. For odd roots such as the cube root of -8, use root mode, which gives -2.',
      },
      {
        q: 'How large can the answer be?',
        a: 'Whole-number answers are shown exactly up to 10,000 digits. Past that, and for answers beyond the range of ordinary decimals, you get scientific notation to 10 significant digits.',
      },
    ],
  },
  article: {
    heading: 'Powers, roots, and why big powers need exact arithmetic',
    paragraphs: [
      'An exponent says how many times to multiply a number by itself. 2 to the power 10 is ten 2s multiplied together, which is 1,024. The number being multiplied is the base, and the small raised number is the exponent. Powers grow fast. 2 to the 20th is just over a million, and 2 to the 64th is about 18 quintillion, the number of different values a 64-bit computer register can hold.',
      'Most calculators keep about 16 significant digits, so a big power loses its last digits. 2 to the 100th is 1,267,650,600,228,229,401,496,703,205,376, and a typical calculator shows only its first few digits, as 1.2676506 × 10^30. This calculator works whole-number powers in exact arithmetic, so every one of the 31 digits is right. That matters when the digits themselves are the point, such as checking a cryptography exercise or a puzzle answer.',
      'The rules of exponents extend the idea past whole numbers. A negative exponent means 1 divided by the power, so 10 to the -2 is 0.01. A fractional exponent is a root: 9 to the power 0.5 is the square root of 9, which is 3, and 8 to the power 1/3 is the cube root of 8, which is 2. These answers are usually not whole numbers, so the calculator rounds them to 10 significant digits. It says so beside the answer, so you always know whether you are reading an exact value or a rounded one.',
      'Roots have their own mode, because they come up often and have one catch. An even root of a negative number, such as the square root of -16, is not a real number, and the calculator says so. An odd root of a negative number is fine: the cube root of -27 is -3, because -3 times -3 times -3 is -27. In root mode, whole-number roots are checked exactly, so the square root of 12,345,678,987,654,321 comes back as exactly 111,111,111.',
      'Some limits are worth knowing. Exact answers are shown up to 10,000 digits. Past that, and for decimal answers beyond about 1.8 × 10^308, the result is given in scientific notation, worked out with logarithms and accurate to about 10 significant digits. The calculator works with real numbers only, so it does not give complex answers. Roots must be whole numbers of 1 or more. For any other fractional exponent, use power mode.',
    ],
  },
};

export default copy;
