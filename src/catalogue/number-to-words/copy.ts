import type { ToolCopy } from '../types';

/** Number to Words: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Number to Words Converter: Write Any Number in English | YappyKit',
  seoDescription:
    'Write any number out in plain English words, including negatives and decimals, from zero to the vigintillions. Choose the letter case and the British "and".',
  heroTitle: 'Number to Words',
  heroNote:
    'Type a number to see it written out in English words. Negatives, decimals and very large numbers all work, in the letter case you need.',
  content: {
    howItWorks: [
      'The number is read as text, digit by digit, so a 40-digit number or a long decimal is never rounded on the way in.',
      'The whole part is split into groups of three digits, and each group gets its scale word: thousand, million, billion and so on, up to vigintillion, which is 10 to the power 63.',
      'Digits after the point are read one at a time, the way people say them aloud: 3.14 is three point one four. Nothing you type leaves your device.',
    ],
    steps: [
      'Type the number. Commas and spaces between digit groups are fine.',
      'Pick the letter case: lowercase, Sentence case, Title Case or UPPER CASE.',
      'Switch on the British "and" if you want one hundred and five.',
      'Copy the words.',
    ],
    tips: [
      'For a cheque or an invoice, use Amount in Words, which adds the currency, the cents and the word "only".',
      'Forty has no u: four, fourteen, but forty.',
      'Numbers from 21 to 99 take a hyphen: twenty-one, ninety-nine.',
    ],
    faqs: [
      {
        q: 'How do you write 1,250.75 in words?',
        a: 'As a plain number it is one thousand two hundred fifty point seven five. As money it is one thousand two hundred fifty dollars and seventy-five cents, which is what Amount in Words gives you.',
      },
      {
        q: 'Should there be an "and" in one hundred and one?',
        a: 'In British English, yes: one hundred and one. In American English the "and" is usually left out, giving one hundred one. Both are correct; the switch lets you choose.',
      },
      {
        q: 'What comes after a trillion?',
        a: 'Quadrillion, quintillion, sextillion, septillion, octillion, nonillion and decillion, each a thousand times the one before. This tool goes on to vigintillion, 10 to the power 63, on the short scale used in English today.',
      },
      {
        q: 'How do you write a negative number in words?',
        a: 'Put "minus" in front: −40 is minus forty. "Negative forty" is also common, especially in maths classes and in the United States.',
      },
    ],
  },
  article: {
    heading: 'How English writes numbers out',
    paragraphs: [
      'English numbers below a hundred follow a short set of rules. Zero to nineteen each have their own word. From twenty to ninety-nine, the tens word and the units word are joined with a hyphen: twenty-one, forty-five, ninety-nine. Watch the spelling of forty, which drops the u of four, and of eighteen, which has only one t.',
      'Larger numbers are built in groups of three digits. 2,000,000,017 has the groups 2, 000, 000 and 017. Each non-zero group is read on its own and followed by its scale word, and the zero groups are skipped, which gives two billion seventeen. In 1,250 the groups are 1 and 250: one thousand two hundred fifty. The scale words go up by a factor of a thousand each: thousand, million, billion, trillion, quadrillion and on.',
      'Two habits differ between British and American English. British writers put "and" before the last part of a number: one hundred and fifteen, two thousand and five. American writers usually leave it out, keeping "and" for the decimal point in money, as in five dollars and ten cents. And a billion today means a thousand million in both, the short scale. Older British texts, and many European languages, use the long scale, where a billion is a million million.',
      'Decimals are read digit by digit after the word point. 3.14 is three point one four, and 0.05 is zero point zero five. A minus sign is read as minus: −1,250.75 is minus one thousand two hundred fifty point seven five. Style guides for prose often say to write numbers under ten as words and larger ones as figures, except at the start of a sentence, where a number is always written out.',
      'The tool has limits. It writes cardinal numbers, not ordinals such as twenty-first, and it does not write fractions such as three quarters. It reads plain digits only, so 1e6 must be typed as 1000000. The whole part can have up to 66 digits, and the whole input up to 200 characters. For money, use Amount in Words, which also handles lakhs and crores.',
    ],
  },
};

export default copy;
