import type { ToolCopy } from '../types';

/** Roman Numeral Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Roman Numeral Converter: Numbers to Roman and Back | YappyKit',
  seoDescription:
    'Convert numbers from 1 to 3999 into Roman numerals, or read a numeral such as MCMXCIV back as a number, with the parts that make it up shown one by one.',
  heroTitle: 'Roman Numeral Converter',
  heroNote:
    'Type a number to get its Roman numeral, or type a numeral to get the number. One box does both, and shows how the letters add up.',
  content: {
    howItWorks: [
      'Roman numerals use seven letters: I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1,000. Letters are written largest first and added up.',
      'Six pairs subtract instead: IV is 4, IX is 9, XL is 40, XC is 90, CD is 400 and CM is 900. A smaller letter before a larger one is taken away from it.',
      'The tool reads numerals strictly. A non-standard form such as IIII or IC is refused, and the message gives the number those letters add to and its standard spelling.',
    ],
    steps: [
      'Type a number from 1 to 3999, or a numeral such as XIV.',
      'The answer appears as you type.',
      'Read "How it adds up" to see each part of the numeral.',
      'Copy the result.',
    ],
    tips: [
      'Lowercase works: xiv reads as 14.',
      'Years are a common use: 2024 is MMXXIV and 1999 is MCMXCIX.',
      'For 4,000 and above, old texts drew a bar over a letter to multiply it by 1,000. There is no agreed plain-text form, so the tool stops at 3999.',
    ],
    faqs: [
      {
        q: 'How do you write 4 in Roman numerals?',
        a: 'IV, which is one before five. Clock faces often show IIII, a tradition from clockmakers, but IV is the standard form.',
      },
      {
        q: 'Why is 99 not IC?',
        a: 'The subtractive pairs are fixed: I goes only before V and X, X only before L and C, and C only before D and M. So 99 is 90 plus 9, XC plus IX, which is XCIX.',
      },
      {
        q: 'Is there a Roman numeral for zero?',
        a: 'No. The Romans had no numeral for zero. Medieval writers sometimes used the word nulla or the letter N, but it was never part of the system, so the tool starts at 1.',
      },
    ],
  },
  article: {
    heading: 'Reading and writing Roman numerals',
    paragraphs: [
      'Roman numerals are an additive system. You write the letters from largest to smallest and add them: VIII is 5 + 1 + 1 + 1 = 8, and MDCLXVI is 1000 + 500 + 100 + 50 + 10 + 5 + 1 = 1666. No letter repeats more than three times in a row in the standard form, which is where the subtractive pairs come in.',
      'A smaller letter written before a larger one is subtracted from it. Only six such pairs are used: IV (4), IX (9), XL (40), XC (90), CD (400) and CM (900). Each one is a power of ten placed before the next five or ten of it. That rule is why 49 is XLIX, which is 40 plus 9, and not IL. It also means every number from 1 to 3999 has exactly one standard spelling.',
      'To write a number, split it by place value and write each part on its own. 1994 is 1000 + 900 + 90 + 4, which is M + CM + XC + IV, so MCMXCIV. 2024 is 2000 + 20 + 4, which is MM + XX + IV, so MMXXIV. To read a numeral, go from left to right and add each value, but subtract any letter that is smaller than the one after it. In MCMXCIV, the C before M and the X before C and the I before V are each subtracted.',
      'You still meet Roman numerals in film copyright dates, book chapters and front matter, clock faces, the names of monarchs and popes, and the numbering of events such as the Super Bowl. Outlines and legal documents use the lowercase forms i, ii, iii and iv for sub-points.',
      'The converter covers the standard form from 1 to 3999. It refuses non-standard numerals such as IIII and IC instead of quietly reading them, because a converter that accepts anything teaches the wrong form. The refusal still tells you what the letters add up to. Larger numbers once used a bar over a letter to multiply it by 1,000, but there is no agreed way to type that, so they are left out. Zero and fractions are outside the system.',
    ],
  },
};

export default copy;
