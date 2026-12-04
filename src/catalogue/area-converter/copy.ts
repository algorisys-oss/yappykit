import type { ToolCopy } from '../types';

/** Area Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Area Converter: Square Feet, Square Metres, Acres | YappyKit',
  seoDescription:
    'Type an area once and see it in square centimetres, square metres, hectares, square kilometres, square inches, feet, yards, acres and square miles.',
  heroTitle: 'Area Converter',
  heroNote:
    'Type an area, such as 1,200 sq ft or 2 acres, and see it in every unit at once. The answers update as you type.',
  content: {
    howItWorks: [
      'Every unit is stored as its exact size in square metres. A square foot is 0.3048 × 0.3048 m, and an acre is 4,840 square yards, so both have exact metric values.',
      'You can type the unit after the number: 1200 sq ft, 1200 sqft and 1200 ft² all read as square feet. A bare number uses the unit picked in the list.',
      'Results show up to 10 significant digits, grouped into metric units and imperial and US units. Everything runs on this page.',
    ],
    steps: [
      'Type an area in the Value box, such as 100 or 100 m2.',
      'If you typed only a number, pick its unit in the From unit list.',
      'Read the area in every unit below.',
      'Press Copy beside any result, or Copy all results.',
    ],
    tips: [
      'Floor plans list rooms in square feet in the US and square metres almost everywhere else. One square metre is about 10.76 square feet.',
      'Land is sold in acres in the US and UK and in hectares in most other places. One hectare is about 2.471 acres.',
      'If you have a length and a width, multiply them first, in the same unit, and type the result.',
    ],
    faqs: [
      {
        q: 'How many square feet are in a square metre?',
        a: 'About 10.764. A metre is 3.28084 feet, and a square metre is that length squared, so 3.28084 × 3.28084, which is 10.7639 square feet.',
      },
      {
        q: 'Why is 1 m² not 3.28 ft²?',
        a: 'Because area has two sides. A square one metre on each side is 3.28 feet on each side, and its area is 3.28 times 3.28 square feet. Using the length factor for an area is the most common area mistake.',
      },
      {
        q: 'How big is an acre?',
        a: 'An acre is 43,560 square feet, or 4,046.86 square metres. That is about 0.405 hectares, or roughly three quarters of a football pitch.',
      },
      {
        q: 'Does it convert local land units such as the bigha or the guntha?',
        a: 'No. Those units differ from one region to the next, so no single figure would be right. Convert to square feet or square metres here, then use the local rule for your area.',
      },
    ],
  },
  article: {
    heading: 'Area conversions square the length factor',
    paragraphs: [
      'An area unit is a length unit squared, so its conversion factor is the length factor squared. A foot is 0.3048 metres exactly. A square foot is 0.3048 × 0.3048, which is 0.09290304 square metres. Turned round, one square metre is 10.7639 square feet, not 3.28. The same goes for every pair. A square yard is 9 square feet, and a square mile is 640 acres.',
      'This converter stores each unit as its exact size in square metres and converts in one step. The acre is defined as 4,840 square yards, which makes it exactly 4,046.8564224 square metres. The hectare is a square 100 metres on each side, 10,000 square metres. A square kilometre is 100 hectares.',
      'Here is a worked example. A flat is listed at 1,200 square feet. Multiply by 0.09290304 to get 111.484 square metres. Type 1200 sq ft into the page and read 111.483648 m², with square yards and acres beside it. For land, type 5 ha and read 12.36 acres. For a garden of 20 m by 15 m, multiply first to get 300 m², then type 300 m2 and read 3,229 square feet.',
      'Most errors with area come from mixing a length with an area. A room of 4 m by 5 m is 20 m². Converting the 20 with the length factor gives 65.6, which is wrong; the area is 215.3 square feet. Convert each side to feet first, or convert the area as an area, and the two methods agree. The same rule applies to metres and centimetres: one square metre is 10,000 square centimetres, not 100.',
      'The tool has limits. It covers metric and imperial units, and not regional land units such as the bigha, guntha, cent, rai or mu, which vary by place. It works out no area from a shape; you multiply the sides yourself. It uses the international foot, not the retired US survey foot. Results are rounded to 10 significant digits.',
    ],
  },
};

export default copy;
