import type { ToolCopy } from '../types';

/** Weight Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Weight Converter: Kilograms, Pounds, Ounces, Stone | YappyKit',
  seoDescription:
    'Type a weight once and see it in milligrams, grams, kilograms, tonnes, ounces, pounds, stone and US and imperial tons, each with its own Copy button.',
  heroTitle: 'Weight Converter',
  heroNote:
    'Type a weight, such as 70 kg or 150 lb, and see it in every unit at once. The answers update as you type.',
  content: {
    howItWorks: [
      'Every unit is stored as its exact size in kilograms. The pound is 0.45359237 kg by definition, and the ounce, stone and tons are all whole multiples of the pound.',
      'You can type the unit after the number: 150 lb, 150 lbs and 150 pounds all read as pounds. A bare number uses the unit picked in the list.',
      'Results show up to 10 significant digits, grouped into metric units and imperial and US units. Everything runs on this page.',
    ],
    steps: [
      'Type a weight in the Value box, such as 70 or 70 kg.',
      'If you typed only a number, pick its unit in the From unit list.',
      'Read the weight in every unit below.',
      'Press Copy beside any result, or Copy all results for the whole list.',
    ],
    tips: [
      'Body weight in the UK and Ireland is often given in stone. Type the weight in pounds and read the stone row.',
      'For recipes, 1 oz is about 28.35 g. Type 4 oz to see 113.4 g.',
      'If you see a "ton" in a document, check which one it means. The three tons differ by up to 12%.',
    ],
    faqs: [
      {
        q: 'How many pounds are in a kilogram?',
        a: 'About 2.2046. The exact figure is 1 divided by 0.45359237, which is 2.204622622 to ten digits.',
      },
      {
        q: 'What is a stone?',
        a: 'A stone is 14 pounds, about 6.35 kg. It is still used for body weight in the UK and Ireland. The page shows stone as a decimal, so 11 st 3 lb shows as 11.21 st.',
      },
      {
        q: 'What is the difference between a ton and a tonne?',
        a: 'A tonne is 1,000 kg. A US ton, also called a short ton, is 2,000 lb, about 907 kg. An imperial ton, or long ton, is 2,240 lb, about 1,016 kg. The page shows all three.',
      },
      {
        q: 'Are these ounces the same as gold ounces?',
        a: 'No. These are everyday avoirdupois ounces of about 28.35 g. Gold and silver are weighed in troy ounces of about 31.10 g, which this page does not include.',
      },
    ],
  },
  article: {
    heading: 'Kilograms, pounds and the three kinds of ton',
    paragraphs: [
      'The pound has been defined from the kilogram since 1959. One pound is exactly 0.45359237 kilograms. Every other imperial weight follows from it. An ounce is one sixteenth of a pound, so 28.349523125 grams. A stone is 14 pounds. A US ton is 2,000 pounds and an imperial ton is 2,240 pounds. Because each one has an exact value in kilograms, this converter can store every unit as a size in kilograms and convert in one step.',
      'Here is a worked example. A person who weighs 70 kg weighs 70 divided by 0.45359237 pounds, which is 154.3235835 lb. Divide that by 14 to get 11.02 stone. Type 70 kg into the page and all three appear at once, with grams, ounces and tonnes beside them. For a parcel, type 2.5 lb and read 1.133980925 kg, or 1,134 grams to the nearest gram.',
      'Strictly, kilograms and pounds measure mass, not weight. Weight is the force of gravity on a mass, and it would change on the Moon. In daily life, and on every bathroom scale and shipping label, the word weight means mass, and that is what this page converts. A kilogram on a bathroom scale reads as a kilogram anywhere on Earth, to within a fraction of a percent.',
      'The ton causes the most mistakes. A shipping document from the US that says 20 tons means 40,000 lb, about 18.1 tonnes. A British document may mean the long ton of 2,240 lb, which makes 20 tons about 20.3 tonnes. A metric document means 20,000 kg. When a figure matters, find out which ton the writer meant before you convert it.',
      'The tool has limits. Stone is shown as a decimal rather than as stones and pounds. Troy ounces, carats, grains and other specialist units are not included. Results are rounded to 10 significant digits. It reads one amount at a time, so 11 st 3 lb has to be typed as 157 lb.',
    ],
  },
};

export default copy;
