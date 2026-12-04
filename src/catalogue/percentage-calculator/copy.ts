import type { ToolCopy } from '../types';

/** Percentage Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Percentage Calculator: X% of Y, What Percent, and the Whole | YappyKit',
  seoDescription:
    'Work out X% of a number, what percent one number is of another, or the whole from a part and its percentage. Shows the working. Runs in your browser.',
  heroTitle: 'Percentage Calculator',
  heroNote:
    'Pick the question you have: X% of Y, X is what percent of Y, or X is P% of what. Type two numbers and read the answer, with the sum that gives it.',
  content: {
    howItWorks: [
      'A percentage is a number out of 100. 15% means 15 out of every 100, so 15% of 80 is 15 / 100 × 80 = 12.',
      'The same three numbers, the part, the whole and the percentage, answer three questions. Give any two and the calculator finds the third: the part (15% of 80 is 12), the percentage (12 is 15% of 80) or the whole (12 is 15% of 80, so the whole is 80).',
      'Every answer comes with the sum written out, so you can check it or do the next one by hand. The numbers stay on this page; nothing is sent anywhere.',
    ],
    steps: [
      'Choose the question: "X% of Y", "X is what % of Y" or "X is P% of what".',
      'Type the two numbers you know.',
      'Read the answer and the sum under it.',
      'Copy the answer, or change a number and the answer updates as you type.',
    ],
    tips: [
      'X% of Y is the same as Y% of X. 8% of 50 is 4, and so is 50% of 8, which is easier to do in your head.',
      'To find 10%, move the decimal point one place left. 5% is half of that, and 15% is the two added.',
      'For a rise or a fall from one value to another, use the Percentage Change calculator instead.',
    ],
    faqs: [
      {
        q: 'How do I work out a percentage of a number?',
        a: 'Divide the percentage by 100 and multiply by the number. 15% of 80 is 0.15 × 80 = 12.',
      },
      {
        q: 'How do I find what percent one number is of another?',
        a: 'Divide the part by the whole and multiply by 100. 12 out of 80 is 12 / 80 × 100 = 15%.',
      },
      {
        q: 'How do I find the whole when I know a part and its percentage?',
        a: 'Divide the part by the percentage and multiply by 100. If 30 is 20% of something, that something is 30 / 20 × 100 = 150.',
      },
      {
        q: 'Can a percentage be over 100?',
        a: 'Yes. 150% of 40 is 60, one and a half times the number. And 120 is 150% of 80. The sums work the same way.',
      },
    ],
  },
  article: {
    heading: 'Three questions, one sum: the part, the whole and the percentage',
    paragraphs: [
      'Most percentage questions are the same sum in disguise. Part equals percentage divided by 100, times the whole. A restaurant bill of 80 with a 15% service charge adds 15 / 100 × 80 = 12. A test with 80 questions where you got 12 wrong means you missed 12 / 80 × 100 = 15% of them. The numbers are the same; only the unknown moves.',
      'When the percentage is the unknown, divide the part by the whole. Say 18 of the 24 people in a team voted yes. 18 / 24 = 0.75, and 0.75 × 100 = 75%. The common slip is to divide the wrong way round, 24 / 18, which gives 133%. A quick check helps: the part is smaller than the whole here, so the answer must be under 100%.',
      'When the whole is the unknown, divide the part by the percentage and multiply by 100. A shop says you saved 30, which was 20% of the price. The price was 30 / 20 × 100 = 150. This is the question people find hardest, because it runs the usual sum backwards. The calculator has a separate mode for it, so you do not have to rearrange anything.',
      'Mental shortcuts cover a lot of daily use. 10% is the number with the decimal point moved one place left, so 10% of 64 is 6.4. 5% is half of that, 3.2, and 15% is the two together, 9.6. 1% moves the point two places. And X% of Y always equals Y% of X, so 4% of 25 is the same as 25% of 4, which is 1.',
      'Percentages over 100 and below zero follow the same rules. 250% of 12 is 30. A negative percentage gives a negative part, which can make sense for a loss but is easy to enter by mistake, so check the sign if an answer looks wrong.',
      'This calculator answers the three static questions. It does not handle change between two values, where the starting value matters and a rise and a fall of the same size give different percentages. For that, and for percentage difference, use the Percentage Change calculator. Answers are shown to up to four decimal places, so a long repeating decimal is rounded.',
    ],
  },
};

export default copy;
