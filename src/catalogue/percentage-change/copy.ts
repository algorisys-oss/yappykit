import type { ToolCopy } from '../types';

/** Percentage Change Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Percentage Change Calculator: Increase, Decrease, Difference | YappyKit',
  seoDescription:
    'Work out the percentage increase or decrease from one value to another, the percentage difference between two values, or a value before a change.',
  heroTitle: 'Percentage Change Calculator',
  heroNote:
    'Find the percentage rise or fall from an old value to a new one, the percentage difference between two values, a value raised or lowered by a percentage, or the value before a change.',
  content: {
    howItWorks: [
      'Percentage change is measured against the starting value: (new minus old) / old × 100. From 80 to 100 is +25%, because the rise of 20 is a quarter of 80.',
      'That is why going back is not the same size. From 100 to 80 is -20%, because the fall of 20 is a fifth of 100. The calculator shows both directions so the gap is visible.',
      'Percentage difference is for two values where neither came first, such as two shops or two measurements. It compares the gap with the average of the two, so it is the same either way round. Everything runs on this page.',
    ],
    steps: [
      'Choose what to work out: a change from A to B, a difference, a value changed by a percentage, or the value before a change.',
      'Type the two numbers. For a decrease, put a minus sign in front of the percentage, as in -20.',
      'Read the result and the note under it.',
      'Copy any line with its Copy button.',
    ],
    tips: [
      'A rise of 50% followed by a fall of 50% does not bring you back. 100 becomes 150, then 75.',
      'To undo a change, use "Value before a change". A price that rose 25% to 100 was 80, not 75.',
      'A change from zero has no percentage. Any rise from nothing is infinitely large, so the calculator says so rather than printing a number.',
    ],
    faqs: [
      {
        q: 'How do I calculate percentage increase?',
        a: 'Subtract the old value from the new one, divide by the old value and multiply by 100. From 80 to 100: 20 / 80 × 100 = 25%.',
      },
      {
        q: 'What is the difference between percentage change and percentage difference?',
        a: 'Change has a direction and a starting point, so it is measured against the old value. Difference has no starting point, so it is measured against the average of the two. From 80 to 100 is a 25% change; the difference between 80 and 100 is 22.22%.',
      },
      {
        q: 'Why is a 20% fall not undone by a 20% rise?',
        a: 'Because the rise is taken on the smaller, reduced value. 100 falls 20% to 80, and 20% of 80 is only 16, so a 20% rise takes it to 96. You need a 25% rise to get back to 100.',
      },
      {
        q: 'Is a change in percentage points the same as a percentage change?',
        a: 'No. A rate going from 4% to 5% is a rise of 1 percentage point, but a 25% increase in the rate. This calculator gives the second; the first is a plain subtraction.',
      },
    ],
  },
  article: {
    heading: 'Why a rise and a fall of the same size give different percentages',
    paragraphs: [
      'A share price goes from 80 to 100. That is a rise of 20, and against the starting price of 80 it is a 25% increase. The next week it falls back from 100 to 80. The fall is also 20, but now the starting price is 100, so it is a 20% decrease. The two moves are the same size in money and different in percent. Percentage change is always measured against where you started.',
      'This trips people up with discounts and pay. A pay cut of 10% from 2,000 leaves 1,800. A 10% rise later gives 1,980, not 2,000. To get back to 2,000 from 1,800 needs a rise of 200 / 1,800, which is 11.11%. The "Change from A to B" mode shows both directions under each answer, so you can see this for your own numbers.',
      'Working backwards has the same trap. A price that went up 25% is now 100. Taking 25% off 100 gives 75, but the old price was 80, because 80 plus a quarter of 80 is 100. The right sum is a division: 100 / 1.25 = 80. The "Value before a change" mode does that division, and its note shows the wrong answer you would get by subtracting.',
      'Sometimes neither value is the starting point. Two shops sell the same kettle for 80 and 100. Which one do you measure against? Percentage difference avoids the choice. It divides the gap, 20, by the average of the two, 90, and gives 22.22%. Swap the shops and the answer is the same. Scientists use it to compare two measurements of the same thing.',
      'Watch for percentage points. When an interest rate moves from 4% to 5%, news reports often say it rose 1%. It rose 1 percentage point, which is a 25% increase in the rate. Both numbers are true, and they answer different questions.',
      'There are limits. A change from zero has no percentage, so the calculator refuses it instead of printing a huge or infinite number. With a negative starting value, the change is measured against its size, so a move from -50 to -25 counts as a 50% rise. Results are rounded to two decimal places for percentages and four for values.',
    ],
  },
};

export default copy;
