import type { ToolCopy } from '../types';

/** Rule of 72: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Rule of 72 Calculator: Years to Double, With the Exact Answer | YappyKit',
  seoDescription:
    'Estimate how many years money takes to double at a given rate with the rule of 72, or the rate that doubles it in a given time, shown beside the exact figure.',
  heroTitle: 'Rule of 72',
  heroNote:
    'Enter a yearly return to see how long money takes to double, or a number of years to see the rate it needs. The rule of 72 estimate sits beside the exact answer, so you can see how close the shortcut is.',
  content: {
    howItWorks: [
      'The rule of 72 says money doubles in about 72 / rate years. At 6% a year, that is 72 / 6 = 12 years.',
      'The exact answer comes from solving (1 + rate)^years = 2, which gives years = ln 2 / ln(1 + rate). At 6% that is 11.90 years, so the shortcut is off by about a month.',
      'It also works the other way. To double money in 8 years, you need about 72 / 8 = 9% a year. The exact rate is 9.05%. Both answers assume growth is compounded once a year.',
    ],
    steps: [
      'Choose "Years to double" or "Rate to double".',
      'Enter the yearly return in percent, or the number of years.',
      'Read the rule of 72 estimate, the exact answer and how far apart they are.',
    ],
    tips: [
      'The rule is closest at about 8%. At 1% or 30% it drifts by a few percent.',
      'It works for anything that compounds, including inflation. At 3% inflation, prices double in about 24 years.',
      'For a quick check of a claim like "double your money in 3 years", divide 72 by 3: it needs 24% a year, every year.',
    ],
    faqs: [
      {
        q: 'Why 72?',
        a: 'The exact number is ln 2 × 100, about 69.3, for growth compounded continuously. 72 is used because it gives better answers at everyday rates of 6% to 10%, and because it divides cleanly by 2, 3, 4, 6, 8, 9 and 12.',
      },
      {
        q: 'What about the rule of 70 or 69?',
        a: 'They are the same idea with a different number. 69.3 is exact for continuous compounding, and 70 is close at low rates such as inflation or population growth. 72 is closer for yearly compounding at typical investment returns.',
      },
      {
        q: 'Does it work for losses?',
        a: 'Not directly. At 0% or less, money never doubles, and the calculator says so. A loss of a given rate halves money in a different time than a gain doubles it.',
      },
    ],
  },
  article: {
    heading: 'A shortcut you can do in your head, and how far to trust it',
    paragraphs: [
      'The rule of 72 is a way to answer one question without a calculator: how long does money take to double? Divide 72 by the yearly rate in percent. At 6% a year, money doubles in about 12 years. At 9%, about 8 years. At 12%, about 6 years. The rule works because growth compounds, and the answer only depends on the rate.',
      'This page puts the exact answer beside the estimate. At 6%, the exact doubling time is 11.90 years, against the rule\'s 12. At 10%, the exact time is 7.27 years, against 7.2. At 8%, the two are almost the same: 9.01 and 9. That is why 72 is used. It is most accurate near 8%, which is close to the long-run returns people often plan with.',
      'Far from 8%, the gap grows. At 1%, the rule says 72 years, but money doubles in 69.66 years. At 24%, the rule says 3 years, but it takes 3.22. The error is still small enough for a quick check, but not for a plan. The calculator shows the gap in years and in percent, so you can see when the shortcut is good enough.',
      'The rule also turns around. If someone promises to double your money in 3 years, divide 72 by 3. The investment needs to return about 24% a year, every year, and the exact figure is 25.99%. Very few investments do that for long. The rule is a fast way to test a claim before you look at the details.',
      'It works for anything that compounds at a steady rate. At 3% inflation, prices double in about 24 years, and the exact figure is 23.45. A debt at 18% interest, with nothing paid, doubles in about 4 years. Seeing a rate as a doubling time often makes it easier to feel.',
      'This calculator has limits. It assumes one steady rate, compounded once a year, with nothing added or taken out. Real returns change from year to year, and tax and fees lower them. At a rate of 0% or less, money never doubles, so the page shows a message instead. Use the rule for quick estimates, and the exact figure when the difference matters.',
    ],
  },
};

export default copy;
