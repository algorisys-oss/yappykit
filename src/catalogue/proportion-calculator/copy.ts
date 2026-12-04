import type { ToolCopy } from '../types';

/** Proportion Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Proportion Calculator: Solve a/b = c/x with Steps | YappyKit',
  seoDescription:
    'Solve a proportion such as 3/4 = 6/x for the missing number by cross-multiplying, with every line of the working shown. Leave any one of the four boxes empty.',
  heroTitle: 'Proportion Calculator',
  heroNote:
    'Fill in three of the four numbers in a/b = c/d and leave the unknown one empty. You get the missing number and the cross-multiplication that finds it.',
  content: {
    howItWorks: [
      'Two fractions are in proportion when they are equal: a/b = c/d. Multiplying both sides by b and by d gives a × d = b × c. This is cross-multiplication.',
      'With one term unknown, that equation has one number times x on one side and a known product on the other. Dividing the product by that number gives x.',
      'The bottoms of the fractions, b and d, can never be 0, so the tool refuses a 0 there and explains when a 0 elsewhere leaves no answer.',
    ],
    steps: [
      'Type the three numbers you know into their boxes.',
      'Leave the box for the unknown empty. It can be any of the four.',
      'Read x and the working below.',
      'Copy the answer, or the whole working for your notes.',
    ],
    tips: [
      'Keep the same kind of quantity in the same place: if a is miles, c must be miles too.',
      'A recipe for 4 people that needs 300 g of flour scales to 6 people as 4/300 = 6/x, so x is 450 g.',
      'Decimals work fine: 0.1/0.2 = 0.3/x gives x = 0.6.',
    ],
    faqs: [
      {
        q: 'How do you solve a proportion?',
        a: 'Cross-multiply, then divide. For 3/4 = 6/x, cross-multiplying gives 3 × x = 4 × 6, so 3x = 24 and x = 8.',
      },
      {
        q: 'Is a proportion the same as a ratio?',
        a: 'A ratio compares two amounts, such as 3 : 4. A proportion says two ratios are equal, such as 3 : 4 = 6 : 8. The tool shows both ways of writing the answer.',
      },
      {
        q: 'Why does it say there is no value of x?',
        a: 'Because the numbers cannot balance. In 0/4 = 6/x the left side is 0, but 6 divided by any number is never 0. Check that you typed the terms in the right boxes.',
      },
    ],
  },
  article: {
    heading: 'Proportions in everyday problems',
    paragraphs: [
      'A proportion is a statement that two fractions are equal. 3/4 = 6/8 is true because both are three quarters. Most proportion problems give you three of the four numbers and ask for the fourth, and the method for finding it is the same every time: cross-multiply, then divide.',
      'Take a recipe that makes 12 biscuits from 150 g of butter. How much butter for 20 biscuits? Write it with the biscuits on top and the butter below: 12/150 = 20/x. Cross-multiplying gives 12 × x = 150 × 20, so 12x = 3000 and x = 250 g. The same set-up works for any rate that stays fixed: price per kilo, kilometres per litre, pixels per inch.',
      'Map scales are proportions too. On a 1 : 25,000 map, 1 cm stands for 25,000 cm, which is 250 m. A path that measures 7 cm on the map is 1/250 = 7/x on the ground, so x = 1,750 m. Unit prices work the same way: if 3 tins cost 2.40, then 3/2.40 = 5/x, and 5 tins cost 4.00. In each case the trick is to keep like with like: the two top numbers must be the same kind of thing, and so must the two bottom numbers.',
      'Cross-multiplication works because multiplying both sides of an equation by the same number keeps it true. Multiply a/b = c/d by b and by d, and the fractions disappear, leaving a × d = b × c. The unknown is then on one side, multiplied by a known number, and one division finds it. The tool writes out each of these lines so you can follow or copy them.',
      'There are honest limits. A proportion only fits quantities that grow together at a fixed rate. Twice as many workers do not always finish in half the time, and a pizza twice as wide holds four times as much, not twice. The tool also works in ordinary decimal arithmetic, shown to 12 significant digits, so a long recurring answer is rounded rather than written as an exact fraction. For exact fractions, use the Fraction Calculator.',
    ],
  },
};

export default copy;
