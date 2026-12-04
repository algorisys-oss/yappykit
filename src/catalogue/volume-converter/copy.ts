import type { ToolCopy } from '../types';

/** Volume Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Volume Converter: Litres, Gallons, Cups, Fluid Ounces | YappyKit',
  seoDescription:
    'Type a volume once and see it in millilitres, litres, cubic metres, US cups, pints, quarts and gallons, and imperial pints and gallons, each with Copy.',
  heroTitle: 'Volume Converter',
  heroNote:
    'Type a volume, such as 2 l or 3 cups, and see it in metric, US and imperial units at once. The answers update as you type.',
  content: {
    howItWorks: [
      'Every unit is stored as its exact size in litres. The US gallon is 231 cubic inches, 3.785411784 litres, and the imperial gallon is 4.54609 litres, both by definition.',
      'US and imperial units are listed apart, because a US pint and an imperial pint are different sizes. You can type the unit after the number, such as 2 cups or 500 ml.',
      'Results show up to 10 significant digits. Everything runs on this page.',
    ],
    steps: [
      'Type a volume in the Value box, such as 1 or 1 gal.',
      'If you typed only a number, pick its unit in the From unit list.',
      'Read the volume in metric, US customary, imperial and cubic units.',
      'Press Copy beside any result, or Copy all results.',
    ],
    tips: [
      'A plain "pint", "gallon" or "cup" that you type is read as the US unit. Pick the imperial one from the list if your recipe or car is British.',
      'One millilitre is one cubic centimetre, so cc reads as ml.',
      'For cooking by weight, such as cups of flour to grams, you need the ingredient’s density. This page converts volume to volume only.',
    ],
    faqs: [
      {
        q: 'How many litres are in a gallon?',
        a: 'A US gallon is 3.785411784 litres. An imperial gallon, used in the UK, is 4.54609 litres, about 20% more. The page shows both.',
      },
      {
        q: 'How many millilitres are in a cup?',
        a: 'A US customary cup is a sixteenth of a US gallon, about 236.6 ml. US nutrition labels round it to 240 ml, and Australia, Canada and New Zealand use a 250 ml metric cup. This page uses the US customary cup.',
      },
      {
        q: 'Why is a British pint bigger than an American one?',
        a: 'The two systems split from different gallons. An imperial pint is 20 imperial fluid ounces, about 568 ml. A US pint is 16 US fluid ounces, about 473 ml.',
      },
      {
        q: 'Is a US fluid ounce the same as an imperial one?',
        a: 'No, but they are close. A US fluid ounce is about 29.57 ml and an imperial fluid ounce about 28.41 ml.',
      },
    ],
  },
  article: {
    heading: 'US and imperial volumes share names, not sizes',
    paragraphs: [
      'Volume is where unit names mislead the most. A pint, a quart and a gallon exist in both the US and the imperial system, and in each case the two are different sizes. The US gallon goes back to an old English wine gallon of 231 cubic inches. In 1824 Britain replaced its gallons with the imperial gallon, now defined as exactly 4.54609 litres. The US kept the older one, which is 3.785411784 litres. Every smaller unit follows from its own gallon.',
      'This converter stores each unit as its exact size in litres and lists the two systems apart. A US gallon is 128 US fluid ounces, or 16 cups, or 8 pints, or 4 quarts. An imperial gallon is 160 imperial fluid ounces, or 8 imperial pints. Because the imperial fluid ounce is slightly smaller and there are more of them, the imperial pint ends up larger.',
      'Here is a worked example. A recipe asks for 2 US cups of milk. A US cup is 3.785411784 litres divided by 16, which is 236.5882365 ml, so 2 cups is 473.176473 ml, just under half a litre. Type 2 cups into the page and read the metric row. For fuel, type 50 l and read 13.21 US gallons or 11 imperial gallons.',
      'Cubic units are here too. A cubic foot is 28.32 litres, and a cubic metre is 1,000 litres, or about 35.31 cubic feet. These help with tanks, fridges and shipping boxes, which are often sold by one and measured in the other.',
      'The tool has limits. It uses the US customary cup of about 236.6 ml, not the 240 ml label cup or the 250 ml metric cup. It does not convert between volume and weight, so cups of flour or sugar to grams need a density this page does not have. A typed pint, quart, gallon or cup is read as the US unit unless you pick the imperial one. Results are rounded to 10 significant digits.',
    ],
  },
};

export default copy;
