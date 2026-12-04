import type { ToolCopy } from '../types';

/** Amount in Words, the cheque writer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Amount in Words: Cheque Writer with Lakh and Crore | YappyKit',
  seoDescription:
    'Write a money amount out in words for a cheque or an invoice, in thousands and millions or in lakhs and crores, with cents, pence or paise. Runs in your browser.',
  heroTitle: 'Amount in Words',
  heroNote:
    'Type an amount and pick the currency. You get it in words, as a cheque line with the cents as a fraction, and ending in "only", in the letter case you need.',
  content: {
    howItWorks: [
      'The whole part is written in groups. In the international system the groups are thousand, million, billion and trillion. In the Indian system they are thousand, lakh and crore: one lakh is 1,00,000 and one crore is 1,00,00,000.',
      'The part after the point is the minor unit of the currency, such as cents, pence or paise. It is written in words for the first and last lines, and as a fraction of 100 on the cheque line.',
      'The amount is read as text, digit by digit, so 0.29 is always 29 cents and never 28.999. Nothing you type leaves your device.',
    ],
    steps: [
      'Type the amount, with or without thousands separators.',
      'Pick the currency, so the words say dollars and cents, pounds and pence, or rupees and paise.',
      'Pick the number system: international for millions, Indian for lakhs and crores.',
      'Choose the letter case, then copy the line your cheque or invoice needs.',
    ],
    tips: [
      'On a cheque, start writing at the very left of the line and draw a line through any space left after the words, so nothing can be added.',
      'If the figure in the box and the words disagree, banks generally go by the words. Check both before you sign.',
      'Use the Indian system for rupees, even on an invoice in English. Write 15,00,000 as fifteen lakh, not one million five hundred thousand.',
    ],
    faqs: [
      {
        q: 'How do I write 1,50,000 rupees on a cheque?',
        a: 'Rupees one lakh fifty thousand only. With paise it becomes, for example, Rupees one lakh fifty thousand and seventy-five paise only. Pick INR and the Indian system, and copy the line that ends in "only".',
      },
      {
        q: 'How do I write cents on a US cheque?',
        a: 'Write the dollars in words and the cents as a fraction of 100: One thousand two hundred thirty-four and 50/100. The word "Dollars" is usually printed at the end of the line already. If there are no cents, write 00/100.',
      },
      {
        q: 'Should I write "and" after hundred?',
        a: 'In British English, one hundred and five is normal. On US cheques "and" is kept for the point between dollars and cents, so one hundred five is the usual form. The switch adds "and" the British way when you want it.',
      },
      {
        q: 'Why does it refuse 10.005?',
        a: 'Dollars, pounds and rupees have two decimal places, so a third digit is not a real amount. The tool asks you to round it rather than rounding money for you. Yen have no minor unit, so a yen amount must be whole.',
      },
    ],
  },
  article: {
    heading: 'Writing amounts in words, in both number systems',
    paragraphs: [
      'English numbers under a thousand follow one pattern everywhere. Up to nineteen each number has its own word, such as eleven, twelve and nineteen. From twenty to ninety-nine, the tens word and the units word are joined with a hyphen: twenty-one, forty-five, ninety-nine. Note forty, not fourty. A hundred is written one hundred, and 110 is one hundred ten, or one hundred and ten in British style.',
      'Above a thousand the two systems split. The international system groups digits in threes: 12,345,678 is twelve million three hundred forty-five thousand six hundred seventy-eight. The Indian system groups the last three digits, then pairs: 1,23,45,678 is one crore twenty-three lakh forty-five thousand six hundred seventy-eight. The digits are the same; only the commas and the words move. One lakh is a hundred thousand, ten lakh is a million, and one crore is ten million. Past a hundred crore the crores are counted in the same way, so 1,000,000,000,000 is one lakh crore.',
      'Then the currency. The major unit takes the singular for exactly one: one dollar, two dollars, one rupee, ten rupees. The minor unit follows after "and": twelve dollars and five cents, two pounds and one penny, ten rupees and fifty paise. Some names do not change: rand stays rand and yen stays yen. An amount under one unit is just the minor unit: fifty cents.',
      'Cheques add their own habits. A US cheque writes the dollars in words and the cents as a fraction of 100, as in Two hundred fifteen and 40/100, because a fraction is harder to alter than a word. Indian cheques put the currency first and close with "only": Rupees two thousand five hundred only. British cheques often end with "only" too. Whichever style you use, the point is the same: the words leave no gap where someone could squeeze in more.',
      'The tool has limits. It writes amounts under 10 trillion, or 10 lakh crore, which covers any cheque a person writes. It knows eleven currencies, and it writes them in English only. It does not round: an amount with more decimals than the currency has is refused, so a typo is caught rather than quietly changed. It also does not check the cheque rules of your bank, which may ask for a particular case or wording.',
    ],
  },
};

export default copy;
