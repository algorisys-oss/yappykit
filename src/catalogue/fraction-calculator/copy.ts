import type { ToolCopy } from '../types';

/** Fraction Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Fraction Calculator with Steps: Add, Subtract, Simplify | YappyKit',
  seoDescription:
    'Add, subtract, multiply and divide fractions and mixed numbers, with every step shown. Simplify a fraction or turn a decimal into one, exactly, in your browser.',
  heroTitle: 'Fraction Calculator',
  heroNote:
    'Type two fractions and pick an operation, or type one value to simplify it. You get the answer as a fraction, a mixed number and a decimal, with the working.',
  content: {
    howItWorks: [
      'Each value is read exactly. 3/4 is three over four, 1 1/2 is one and a half, and 0.375 is 375 over 1000. Nothing is rounded on the way in.',
      'Adding and subtracting use the lowest common denominator. Multiplying multiplies the tops and the bottoms. Dividing flips the second fraction and multiplies.',
      'The answer is then divided by the largest number that goes into both its top and its bottom, so it ends up in its simplest form. Nothing you type leaves your device.',
    ],
    steps: [
      'Pick Two fractions, or Simplify or convert for a single value.',
      'Type each fraction as 3/4, a mixed number as 1 1/2 with a space, or a decimal as 0.75.',
      'Choose add, subtract, multiply or divide.',
      'Read the answer and the working, then copy the line you need.',
    ],
    tips: [
      'Write a repeating decimal with the repeat in brackets: 0.(3) is one third and 0.1(6) is one sixth.',
      'A negative mixed number such as -2 3/4 means minus the whole thing: minus two and three quarters.',
      'To check homework, compare your own working with the steps, not only the final answer.',
    ],
    faqs: [
      {
        q: 'How do I add fractions with different denominators?',
        a: 'Find the lowest common denominator, rewrite both fractions over it, then add the tops. For 1/2 + 1/3 the common denominator is 6, so it becomes 3/6 + 2/6 = 5/6.',
      },
      {
        q: 'How do I turn a decimal into a fraction?',
        a: 'Write the digits after the point over 10, 100 or 1000, one zero per digit, then simplify. 0.375 is 375/1000, and dividing both by 125 gives 3/8. Pick Simplify or convert and type the decimal to see it done.',
      },
      {
        q: 'What does 0.8(3) mean in the decimal answer?',
        a: 'The digits in brackets repeat for ever. 5/6 is 0.8333..., which is written 0.8(3). Some textbooks put a dot or a bar over the repeating digit instead; it means the same thing.',
      },
      {
        q: 'Why do I get an improper fraction like 7/4?',
        a: 'An improper fraction is a correct answer. The tool also shows it as a mixed number, 1 3/4, because some teachers ask for that form. Use whichever your question asks for.',
      },
    ],
  },
  article: {
    heading: 'Fractions by hand, and what the working shows',
    paragraphs: [
      'A fraction is a division waiting to happen. 3/4 means 3 divided by 4. The bottom number, the denominator, says how many equal parts the whole is cut into. The top number, the numerator, says how many of those parts you have. Almost every rule for working with fractions comes from that one idea.',
      'Adding needs parts of the same size. You cannot add halves to thirds directly, just as you cannot add metres to feet without converting. So 1/2 + 1/3 starts by finding a size both can be cut into. The lowest common denominator of 2 and 3 is 6. One half is 3/6 and one third is 2/6, so the sum is 5/6. Subtracting works the same way: 2 1/4 minus 1 1/2 becomes 9/4 minus 6/4, which is 3/4.',
      'Multiplying needs no common denominator. You multiply the tops and the bottoms: 2/3 × 3/4 = 6/12, which simplifies to 1/2. Dividing is multiplying by the flipped fraction, so 1/2 ÷ 3/4 becomes 1/2 × 4/3 = 4/6 = 2/3. The flip works because dividing by 3/4 asks how many three-quarters fit, and that is the same as multiplying by four thirds.',
      'Simplifying divides the top and the bottom by the largest number that goes into both, the greatest common divisor. For 6/12 that is 6, which leaves 1/2. Decimals turn into fractions the same way. 0.375 is 375/1000, and the greatest common divisor of 375 and 1000 is 125, so the answer is 3/8. A repeating decimal such as 0.(3) is exactly one third, and the tool reads it that way when you type the repeat in brackets.',
      'The calculator has limits. It works with exact numbers, so it cannot take an irrational value such as pi or the square root of 2 as a fraction. Each value can be up to 60 characters long. When a decimal answer repeats in a block longer than 60 digits, as 1/97 does, it is rounded to 12 places and marked with ≈. The working shows one standard method; your teacher may set it out in a different order and still be right.',
    ],
  },
};

export default copy;
