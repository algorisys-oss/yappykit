import type { ToolCopy } from '../types';

/** Temperature Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Temperature Converter: Celsius, Fahrenheit, Kelvin | YappyKit',
  seoDescription:
    'Type a temperature once and see it in Celsius, Fahrenheit, kelvin and Rankine together. Exact formulas, and a clear message below absolute zero.',
  heroTitle: 'Temperature Converter',
  heroNote:
    'Type a temperature, such as 20 or 98.6 °F, and see it on every scale at once. The answers update as you type.',
  content: {
    howItWorks: [
      'Temperature scales do not share a zero, so a factor alone cannot convert them. The page turns your temperature into kelvin with a factor and an offset, then turns kelvin into each scale the same way.',
      'You can type the scale after the number: 98.6 F, 98.6 °F and 98.6 fahrenheit all work. A bare number uses the scale picked in the list.',
      'Anything below absolute zero, 0 K or -273.15 °C, is refused with a message, because no temperature can be that cold. Everything runs on this page.',
    ],
    steps: [
      'Type a temperature in the Value box, such as 20 or -5 C.',
      'If you typed only a number, pick its scale in the From unit list.',
      'Read the temperature in Celsius, Fahrenheit, kelvin and Rankine.',
      'Press Copy beside any result, or Copy all results.',
    ],
    tips: [
      'For a quick guess from Celsius to Fahrenheit, double it and add 30. For 20 °C that gives 70, close to the true 68 °F. The page gives the exact figure.',
      '-40 is the same in Celsius and Fahrenheit. It is a handy check that a formula is right.',
      'A change in temperature converts differently from a temperature. See the note under the results.',
    ],
    faqs: [
      {
        q: 'What is the formula from Celsius to Fahrenheit?',
        a: 'Multiply by 9/5, then add 32. So 25 °C is 25 × 1.8 + 32, which is 77 °F. To go back, subtract 32 and multiply by 5/9.',
      },
      {
        q: 'Why does kelvin have no degree sign?',
        a: 'Kelvin is an absolute scale that starts at absolute zero, and since 1968 its unit has been called simply the kelvin, written K. So water freezes at 273.15 K, not 273.15 °K.',
      },
      {
        q: 'What is Rankine?',
        a: 'Rankine is the absolute scale that uses Fahrenheit-sized degrees. 0 °R is absolute zero, and water freezes at 491.67 °R. Some US engineering work still uses it.',
      },
      {
        q: 'How do I convert a temperature change, such as a rise of 10 degrees?',
        a: 'Use only the factor, not the offset. A rise of 10 °C is a rise of 18 °F, because a Celsius degree is 1.8 Fahrenheit degrees. This page converts temperatures, so typing 10 °C here gives 50 °F, which is the temperature, not the change.',
      },
    ],
  },
  article: {
    heading: 'Why temperature needs an offset as well as a factor',
    paragraphs: [
      'Most units convert by multiplying. A metre is always 3.28 feet, and zero metres is zero feet. Temperature is different, because each scale puts its zero in a different place. Zero Celsius is where water freezes. Zero Fahrenheit is about -17.8 °C, the coldest point Daniel Fahrenheit could make with ice and salt. Zero kelvin is absolute zero, the point where nothing can get colder. So converting a temperature needs a factor for the size of the degree and an offset for where the zero sits.',
      'The formulas follow from two facts. A Celsius degree is 1.8 Fahrenheit degrees, and water freezes at 0 °C and 32 °F. So °F equals °C times 1.8 plus 32. Kelvin uses Celsius-sized degrees, so K is °C plus 273.15. Rankine uses Fahrenheit-sized degrees from absolute zero, so °R is °F plus 459.67.',
      'Here is a worked example. A normal body temperature is often given as 98.6 °F. Subtract 32 to get 66.6, then multiply by 5/9 to get 37 °C. In kelvin that is 310.15 K. Type 98.6 F into the page and all four values appear at once. Try -40 to see the one point where Celsius and Fahrenheit agree.',
      'One trap catches people often. A temperature and a change in temperature are not converted the same way. If a forecast says it will be 10 °C warmer, that is 18 °F warmer, because a change has no zero to shift. Typing 10 °C here gives 50 °F, which is right for a thermometer reading of 10 °C and wrong for a rise of 10 degrees. For a change, multiply by 1.8 or divide by 1.8 yourself.',
      'The tool has limits. It covers Celsius, Fahrenheit, kelvin and Rankine, and not historic scales such as Réaumur or Delisle. It converts temperatures, not differences. It refuses values below absolute zero rather than showing a number that cannot exist. Results are rounded to 10 significant digits.',
    ],
  },
};

export default copy;
