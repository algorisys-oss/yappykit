import type { ToolCopy } from '../types';

/** ROAS Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'ROAS Calculator with Break-Even ROAS from Margin | YappyKit',
  seoDescription:
    'Work out return on ad spend from revenue and spend, the revenue a target ROAS needs, or the spend it allows. Add your margin to see break-even ROAS and profit.',
  heroTitle: 'ROAS Calculator',
  heroNote:
    'Pick the number you are missing: ROAS, the revenue you need, or the ad spend you can allow. Add your profit margin to see the ROAS at which the ads pay for themselves.',
  content: {
    howItWorks: [
      'ROAS, return on ad spend, is revenue from the ads divided by what the ads cost. 2,000 of sales from 500 of ads is a ROAS of 4, often written 4:1, 4x or 400%.',
      'ROAS counts revenue, not profit. With your gross margin, the page also works out break-even ROAS, which is 1 divided by the margin, and the profit left after the ads.',
      'Run it backwards to plan: revenue is spend times ROAS, and the spend you can allow is revenue divided by ROAS. The sums happen on this page; nothing you type leaves your device.',
    ],
    steps: [
      'Under "Work out", choose ROAS, Sales needed or Spend allowed.',
      'Fill in the two numbers you know. Type ROAS as a multiple, such as 4 for 4:1.',
      'Add your gross profit margin in percent to see break-even ROAS and profit after ad spend.',
      'Pick your currency if the guess from your browser is wrong, and copy the answer.',
    ],
    tips: [
      'Know your break-even ROAS before you set a target. At a 25% margin you need a ROAS of 4 just to cover the ads.',
      'Use the revenue the ad platform attributes with care. Platforms count a sale as theirs by their own rules, and two platforms can both claim the same order.',
      'Compare ROAS over the same attribution window. A 7-day click window and a 28-day one give different numbers for the same campaign.',
    ],
    faqs: [
      {
        q: 'How do I calculate ROAS?',
        a: 'Divide revenue from the ads by what the ads cost. 6,000 of sales from 1,500 of spend is 6,000 / 1,500 = 4, a ROAS of 4:1 or 400%.',
      },
      {
        q: 'What is break-even ROAS?',
        a: 'The ROAS at which the gross profit from the sales exactly pays for the ads. It is 1 divided by your margin. At a 40% margin it is 1 / 0.40 = 2.5. Below that, each sale from the ads loses money.',
      },
      {
        q: 'Is ROAS the same as ROI?',
        a: 'No. ROAS is revenue over ad spend. ROI is profit over the whole cost. A ROAS of 3 can be a loss when margins are thin, while ROI already takes the costs out.',
      },
      {
        q: 'What is a good ROAS?',
        a: 'Any ROAS above your break-even point makes money on each sale; how far above it you need depends on your other costs and goals. A business with a 70% margin can be happy at 2, and one with a 20% margin loses money below 5.',
      },
    ],
  },
  article: {
    heading: 'Return on ad spend by hand, and why margin decides what is good',
    paragraphs: [
      'ROAS, return on ad spend, answers one question: how much revenue came back for each unit spent on ads. The formula is revenue / ad spend. A campaign that cost 500 and brought 2,000 of sales has a ROAS of 2,000 / 500 = 4. People write that as 4, 4x, 4:1 or 400%; they all mean the same thing. The page shows the multiple and the percent.',
      'Revenue is not profit, and this is where ROAS misleads. Say the shop keeps 40% of each sale as gross profit after the cost of the goods. The 2,000 of sales leaves 2,000 × 0.40 = 800 of gross profit. Take away the 500 of ads and 300 is left. Now say the margin is 20%. The same 2,000 of sales leaves 400, and after 500 of ads the campaign has lost 100, with the same ROAS of 4.',
      'The break-even point follows from that. The ads pay for themselves when revenue × margin equals spend, so break-even ROAS is 1 / margin. At a 40% margin it is 2.5, at 25% it is 4, and at 20% it is 5. Type your margin into the optional field above and the page shows your break-even ROAS and the profit left after ad spend, so you can see at once which side of the line you are on.',
      'Planning runs the sum backwards. A business that needs 12,000 of revenue and expects a ROAS of 3 needs 12,000 / 3 = 4,000 of ad spend. One that has 1,500 to spend and wants a ROAS of 5 must make 7,500 of sales from it. Choose "Sales needed" or "Spend allowed" and the page does those sums.',
      'The limits are plain. The calculator divides the numbers you give it. It cannot check how the revenue was attributed, and ad platforms credit sales by their own rules and windows. The margin is a single gross figure, so shipping, returns, payment fees and fixed costs are left out unless you fold them in. Treat the result as arithmetic, not as advice on what to spend.',
    ],
  },
};

export default copy;
