import type { ToolCopy } from '../types';

/** Average Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Average Calculator: Mean, Median and Mode of a List | YappyKit',
  seoDescription:
    'Paste a list of numbers to get the mean, median and mode, with the count, sum and range, plus the geometric and harmonic means. Runs in your browser.',
  heroTitle: 'Average Calculator',
  heroNote:
    'Type or paste a list of numbers. You get the mean, the median and the mode at once, with the count and the sum that the mean comes from.',
  content: {
    howItWorks: [
      'The numbers are read from your text. Commas, spaces, semicolons and line breaks all separate them. A comma followed by exactly three digits, as in 1,000, is read as a thousands separator.',
      'The mean is the sum divided by the count. The median is the middle value once the list is sorted, or the mean of the two middle values when the count is even. The mode is the value that appears most often.',
      'The geometric and harmonic means are shown too, when every number is above 0. Everything runs on this page, and nothing is sent anywhere.',
    ],
    steps: [
      'Type your numbers, or paste a column from a spreadsheet.',
      'Read the mean, median and mode at the top.',
      'Check the count and the sum to confirm every number was read.',
      'Use the geometric mean for growth rates, and the harmonic mean for speeds or prices per unit.',
    ],
    tips: [
      'If the count is lower than you expect, look for two numbers run together without a separator.',
      'When the mean and the median are far apart, a few extreme values are pulling the mean. Quote the median then.',
      'Results show 10 significant digits with no thousands separators, so they paste cleanly into a spreadsheet.',
      'For variance and standard deviation, use the Statistics Calculator.',
    ],
    faqs: [
      {
        q: 'What is the difference between the mean, the median and the mode?',
        a: 'The mean adds every value and divides by how many there are. The median is the middle value once they are sorted. The mode is the value that appears most often. For 5, 6, 7, 7, 8, 9 and 12 the mean is about 7.71, and the median and the mode are both 7.',
      },
      {
        q: 'Which average should I use?',
        a: 'Use the mean when the values are fairly even, such as daily temperatures. Use the median when a few values are much larger or smaller than the rest, such as house prices or salaries. Use the mode for values that repeat, such as shoe sizes or star ratings.',
      },
      {
        q: 'Why does the mode say None?',
        a: 'Every value appears the same number of times, so no value is more common than another. When two or more values tie for most common, all of them are listed.',
      },
      {
        q: 'Are my numbers sent anywhere?',
        a: 'No. The calculation runs in this page, and nothing is sent to YappyKit or anyone else.',
      },
    ],
  },
  article: {
    heading: 'Three kinds of average, and when each one tells the truth',
    paragraphs: [
      'In everyday speech, the average is the mean: add the numbers up and divide by how many there are. Take a week of daily step counts, in thousands: 6, 8, 7, 12, 7, 5 and 9. They add up to 54, and there are 7 of them, so the mean is 54 divided by 7, about 7.71 thousand steps a day. The calculator shows the sum and the count beside the mean, so you can check that it read every number you typed.',
      'The median is the middle value once the list is sorted. Sorted, the week reads 5, 6, 7, 7, 8, 9, 12, and the fourth value, 7, is the median. With an even count there is no single middle value, so the median is the mean of the two middle ones. The median ignores how far the extreme values are from the rest. If the 12 had been a 30, after a long hike, the mean would jump to about 10.3, but the median would stay at 7. This is why reports of incomes and house prices usually quote the median.',
      'The mode is the value that appears most often. In the week above, 7 appears twice and every other value once, so the mode is 7. A list can have several modes, when values tie, or none at all, when every value appears equally often. The mode is the right average for things that come in fixed sizes or categories, such as the shoe size a shop should stock most of.',
      'Two other averages suit particular jobs. The geometric mean multiplies the values and takes the root of the count, so the geometric mean of 2 and 8 is 4. It is the right average for growth rates and ratios: an investment that grows 10% one year and 50% the next has the same total as one growing about 28.5% twice. The harmonic mean divides the count by the sum of the reciprocals. It averages rates over equal amounts: drive out at 60 km/h and back the same distance at 40 km/h, and your average speed is 48, not 50. Both need every value to be above 0, so the calculator leaves them out otherwise.',
      'Some limits are worth knowing. The calculator reads plain numbers, including decimals, negative numbers and scientific notation such as 1.5e3. It does not read currency signs, percent signs or units, so remove them first. It takes up to 1 MB of text, which is about 150,000 numbers. Results are rounded to 10 significant digits for display. For the spread of the numbers, such as variance and standard deviation, use the Statistics Calculator, which reads the same list.',
    ],
  },
};

export default copy;
