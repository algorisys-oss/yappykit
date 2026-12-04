import type { ToolCopy } from '../types';

/** Markup Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Markup Calculator: Selling Price from Cost and Markup | YappyKit',
  seoDescription:
    'Enter a cost and a markup percentage to get the selling price, the profit and the margin. Or enter cost and price to find the markup. Runs in your browser.',
  heroTitle: 'Markup Calculator',
  heroNote:
    'Enter what an item costs you and the markup you want. The selling price, the profit per sale and the margin that markup really gives update as you type.',
  content: {
    howItWorks: [
      'Markup is the profit on a sale measured against the cost. The selling price is the cost times (1 + markup / 100), so a 50% markup on a cost of 40 gives a price of 60.',
      'The page also shows the margin, which is the same profit measured against the price. The profit of 20 on a price of 60 is a margin of 33.33%. Markup is always the bigger of the two numbers, because the cost is smaller than the price.',
      'Switch to "Find the markup" when you already have a price. The markup is then (price minus cost) divided by cost. The sums run on this page; nothing you type leaves your device.',
    ],
    steps: [
      'Enter the cost of one item: what you pay to buy it or make it.',
      'Enter the markup in percent, or switch to "Find the markup" and enter your selling price.',
      'Read the selling price, the profit per sale and the margin.',
      'Pick your currency if the amounts show the wrong symbol. It only changes the display.',
    ],
    tips: [
      'If someone asks for a 30% margin, do not add a 30% markup. Use the Profit Margin Calculator, which solves for the price that gives a margin.',
      'A 100% markup, often called keystone pricing in retail, doubles the cost and gives a 50% margin.',
      'Include shipping and packaging in the cost if you pay for them on every sale, or the markup will look better than it is.',
    ],
    faqs: [
      {
        q: 'What is the difference between markup and margin?',
        a: 'Both describe the same profit. Markup divides it by the cost; margin divides it by the price. An item that costs 40 and sells for 60 has a profit of 20, which is a 50% markup and a 33.33% margin.',
      },
      {
        q: 'How do I convert a markup to a margin?',
        a: 'Margin = markup / (100 + markup) × 100. A 25% markup is a 20% margin, a 50% markup is a 33.33% margin, and a 100% markup is a 50% margin. The calculator shows the margin next to every price it works out.',
      },
      {
        q: 'Can a markup be more than 100%?',
        a: 'Yes. A markup of 200% means the price is three times the cost. Margin is the one that cannot reach 100%, because that would need a cost of zero.',
      },
      {
        q: 'What does a negative markup mean?',
        a: 'It means you sell below cost. A markup of -20% on a cost of 50 gives a price of 40, and each sale loses 10. The calculator shows the loss rather than hiding it.',
      },
    ],
  },
  article: {
    heading: 'Pricing a candle with markup, and checking the margin it gives',
    paragraphs: [
      'Say you make candles. The wax, wick, jar and label for one candle cost 12.50. You want a markup of 80%, so you multiply 12.50 by 1.80. The selling price is 22.50, and each candle sold brings in 10.00 over its cost. That is the whole calculation, and it is the one the calculator does in "Find the price" mode.',
      'Now look at the same sale from the other side. The profit of 10.00 is 44.44% of the price of 22.50. That 44.44% is the margin. It is smaller than the 80% markup because it is divided by a bigger number. Accountants, investors and most shop platforms talk in margin, so it is worth knowing both figures for every product you sell.',
      'The two get mixed up all the time, and the mistake always costs money in the same direction. Suppose a wholesaler tells you that a healthy shop keeps a 50% margin. If you read that as a 50% markup, you price a 40 item at 60. Your margin is then 33.33%, well short of the 50% you aimed for. To keep a real 50% margin you need a 100% markup and a price of 80. The rule is simple: for the same profit, the markup number is always the larger one.',
      'The calculator also works backwards. Switch to "Find the markup", enter a cost of 64 and a price of 100, and it shows a markup of 56.25% and a margin of 36%. This is useful when a supplier sets a recommended retail price and you want to know what it leaves you.',
      'Keep the cost honest. If you pay for shipping, card fees or packaging on every order, add them to the cost before you apply a markup. A markup on the bare product cost can look generous and still leave almost nothing once those costs come out.',
      'The limits are plain. This is arithmetic on one item at one price. It does not know about overheads such as rent or wages, so a good markup per item does not prove the business makes a profit; the Break-even Calculator answers that question. It also ignores sales tax and VAT, which are added on top of the price and are not yours to keep.',
    ],
  },
};

export default copy;
