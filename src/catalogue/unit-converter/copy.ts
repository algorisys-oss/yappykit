import type { ToolCopy } from '../types';

/** Unit Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Unit Converter: Length, Weight, Volume, Temperature | YappyKit',
  seoDescription:
    'One converter for length, weight, volume, area, speed, temperature, data size and time. Type an amount with its unit and see it in every unit of its kind.',
  heroTitle: 'Unit Converter',
  heroNote:
    'Type an amount with its unit, such as 70 kg, 2 cups or 98.6 °F. The page works out what kind of unit it is and shows it in every unit of that kind.',
  content: {
    howItWorks: [
      'The page knows 68 units across eight measures: length, weight, volume, area, speed, temperature, data size and time. Each unit is stored as its exact size in one base unit for its measure, such as metres or kilograms, so a conversion takes one step.',
      'Type a number and a unit, and the page finds the measure from the unit. 70 kg switches to weight and 1.5 GiB to data size. A bare number uses the measure and unit picked in the lists.',
      'Temperature converts through kelvin with an offset as well as a factor, because its scales do not share a zero. Everything runs on this page.',
    ],
    steps: [
      'Type an amount in the Value box, such as 6 ft or 100 km/h.',
      'If you typed only a number, pick the measure and the unit in the lists.',
      'Read the amount in every unit of its measure below.',
      'Press Copy beside any result, or Copy all results.',
    ],
    tips: [
      'Symbols, full names, plurals and US spellings all work: 3 ft, 3 feet, 2 liters and 2 litres.',
      'A few spellings mean two things. "ms" is read as milliseconds; type m/s for metres per second.',
      'Each measure also has its own page, such as the length, weight and bytes converters, with notes for that measure.',
    ],
    faqs: [
      {
        q: 'Which units can it convert?',
        a: 'Length from millimetres to nautical miles, weight from milligrams to tons, volume from teaspoons to cubic metres, area from square centimetres to square miles, speed in km/h, mph, m/s, ft/s and knots, four temperature scales, data from bits to tebibytes, and time from milliseconds to years.',
      },
      {
        q: 'What happens if I type a unit it does not know?',
        a: 'It says so, and asks you to pick from the list. It does not guess, so a wrong unit never turns into a confident wrong answer.',
      },
      {
        q: 'Why are there no months in the time list?',
        a: 'Months run from 28 to 31 days, so no single figure is right. A year here is 365.25 days, the average with leap years.',
      },
      {
        q: 'Can it convert between measures, such as litres to kilograms?',
        a: 'No. Turning a volume into a weight needs the density of the material, and water, flour and petrol all differ. The page converts within one measure only.',
      },
    ],
  },
  article: {
    heading: 'One box for every everyday unit',
    paragraphs: [
      'Most unit converters make you choose a category, then a from unit, then a to unit, and then they show one answer. This page works the other way round. You type the amount the way you would say it, such as 70 kg or 2 cups, and it shows the amount in every unit of that kind at once. The unit you typed tells it the measure, so the lists follow what you wrote.',
      'Under the hood, each unit is stored as its exact size in one base unit. Lengths are kept in metres, weights in kilograms, volumes in litres, areas in square metres, speeds in metres per second, data sizes in bytes and times in seconds. The imperial units have exact metric values: an inch is 0.0254 m and a pound is 0.45359237 kg, both by definition since 1959. So 6 ft becomes 1.8288 m in one multiplication, with no chain of rounded factors.',
      'Here is a worked example. Type 70 kg and the page shows 154.3 lb, 11.02 st and 2,469 oz. Change the box to 2 cups and it switches to volume, showing 473.2 ml and 0.5 US quarts. Type 98.6 °F and it switches to temperature, showing 37 °C and 310.15 K. Type 1 TB and it shows 931.3 GiB beside 1,000 GB, the reason a new drive looks smaller than its box.',
      'Some spellings are shared between measures, and the page settles them by a fixed rule. A printed symbol beats a loose spelling, so ms is a millisecond, its symbol, rather than metres per second. When a spelling could be a US or an imperial unit, such as pint or gallon, the US unit is used, and the imperial one is a click away in the list.',
      'The tool has limits. It does not convert between measures, so litres of a liquid to kilograms needs a density. It has no regional or historic units, no months, and no currency. Feet and inches together, such as 5 ft 11 in, must be typed as one unit. Results are rounded to 10 significant digits, and very large or very small values switch to scientific notation.',
    ],
  },
};

export default copy;
