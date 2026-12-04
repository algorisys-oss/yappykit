import type { ToolCopy } from '../types';

/** Split the Bill: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Split the Bill: Even Shares or by What Each Person Ordered | YappyKit',
  seoDescription:
    'Split a bill evenly to the cent, or charge each person for what they ordered with tax, tip and shared dishes spread fairly. The shares always add up.',
  heroTitle: 'Split the Bill',
  heroNote:
    'Split a bill evenly, or by what each person ordered. Tax and tip are shared in proportion, shared dishes are split between everyone, and the shares always add up to the bill.',
  content: {
    howItWorks: [
      'An even split divides the total, tip included, by the number of people. When it does not divide exactly, the leftover cents go to the first people, one each. 100 between three is 33.34, 33.33 and 33.33, which adds back up to 100.',
      'A split by order starts from what each person ordered. Shared dishes are divided evenly and added to each person. Tax and tip are then shared in proportion to each person’s food, so someone who ordered three times as much pays three times the tax and tip.',
      'Each column is rounded to the cent in the same way, so the people add up to the bill exactly. Nothing you type leaves this page.',
    ],
    steps: [
      'Choose "Evenly" or "By what each person ordered".',
      'For an even split, enter the bill, the number of people and a tip if you want one.',
      'For a split by order, enter what each person ordered, using "Add a person" for more, then any shared dishes, the tax rate and the tip.',
      'Read each share, or the table of who pays what.',
    ],
    tips: [
      'If the menu prices already include tax, leave the tax field blank.',
      'The tip here is on the food before tax, which is how most tipping guides work it out.',
      'For a quick even split with each share rounded up to a whole amount, the Tip Calculator has a rounding option.',
    ],
    faqs: [
      {
        q: 'How do I split a bill when people ordered different amounts?',
        a: 'Charge each person for their own order, then share tax and tip in proportion. If one person had 30 of food and another 10, with 10% tax and a 20% tip, the first pays 39 and the second 13.',
      },
      {
        q: 'Why does one person pay a cent more?',
        a: 'Because some totals do not divide exactly. 100 between three is 33.333… each, and nobody can pay a third of a cent. Two pay 33.33 and one pays 33.34, so the bill is covered.',
      },
      {
        q: 'How are shared dishes handled?',
        a: 'Their cost is divided evenly between everyone at the table and added to each person’s order before tax and tip are worked out.',
      },
      {
        q: 'Does it handle currencies without cents?',
        a: 'Yes. The shares are rounded to the smallest unit of the currency you pick, so yen are split in whole yen.',
      },
    ],
  },
  article: {
    heading: 'A fair split when people ordered different things',
    paragraphs: [
      'Two people go out. One has a steak and a glass of wine for 30. The other has a salad for 10. The food comes to 40, tax at 10% adds 4, and they leave a 20% tip on the food, which is 8. The bill is 52. Splitting it evenly means the salad eater pays 26 for a 10 meal. A fair split charges each for their own food and shares tax and tip in proportion: 30 + 3 + 6 = 39 for the first, 10 + 1 + 2 = 13 for the second. Those are the default numbers in the order mode.',
      'Shared dishes need one more step. Say three friends share a starter for 12 and then order 10, 20 and nothing more. The starter is split evenly, 4 each, so their food comes to 14, 24 and 4. Tax and tip then follow those amounts. The third friend, who only ate the starter, pays the smallest share.',
      'Rounding is where bill splits usually go wrong. Divide 100 between three and each share is 33.333… If everyone pays 33.33, the table is a cent short. This tool works in cents, rounds each share down, and hands the cents left over to the shares with the largest fractions. On a tie, the first person pays the extra cent. The shares always add up to the bill, and for tax and tip as well as the total.',
      'The even mode is for groups that just want to divide the total. It adds the tip first, then splits the result to the cent, and tells you how many people pay the slightly larger share. For a currency without cents, such as the yen, the shares are whole yen.',
      'In some places the tip is often worked out on the bill including tax. This tool takes it on the food before tax, which is what most tipping guides suggest. If you want the other way, work out the tip you want to leave and adjust the percentage to match.',
      'There are limits. The order mode handles up to 20 people, and each person is a number, not a name. It does not handle a service charge already on the bill, discounts on single items, or someone paying for another person; add those amounts to the right person’s order by hand.',
    ],
  },
};

export default copy;
