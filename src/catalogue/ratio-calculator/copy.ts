import type { ToolCopy } from '../types';

/** Ratio Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Ratio Calculator: Simplify, Scale and Share by Ratio | YappyKit',
  seoDescription:
    'Simplify a ratio such as 1920:1080 to 16:9, scale a ratio up or down from one known part, or share a total in a ratio such as 2:3:5. Works in your browser.',
  heroTitle: 'Ratio Calculator',
  heroNote:
    'Type a ratio with colons. Simplify it, scale it from one part you know, or split a total in that ratio. Ratios with three or more parts work too.',
  content: {
    howItWorks: [
      'Simplifying divides every part by the largest number that goes into all of them. Decimals are scaled up to whole numbers first, so 1.5 : 2.25 becomes 150 : 225 and then 2 : 3.',
      'Scaling multiplies every part by the same number, chosen so the part you know comes out at the value you typed. The shape of the ratio stays the same.',
      'Sharing divides the total by the sum of the parts, then gives each part its own multiple of that amount.',
    ],
    steps: [
      'Pick Simplify, Scale up or down, or Share a total.',
      'Type the ratio, such as 16:9 or 2:3:5.',
      'To scale, pick the part you know and type its value. To share, type the total.',
      'Read the result and copy it.',
    ],
    tips: [
      'Screen sizes are ratios: 1920 × 1080, 1280 × 720 and 3840 × 2160 all simplify to 16 : 9.',
      'Use "As something to 1" to compare ratios with different numbers, such as 16 : 9 (1.78 : 1) and 21 : 9 (2.33 : 1).',
      'When sharing money, round each share to the cent and give any leftover cent to one person.',
    ],
    faqs: [
      {
        q: 'How do I simplify a ratio?',
        a: 'Divide every part by their greatest common divisor. For 1920 : 1080 that is 120, which gives 16 : 9. If a part has decimals, multiply all parts by 10 or 100 first to make them whole.',
      },
      {
        q: 'How do I share an amount in a ratio?',
        a: 'Add the parts, divide the total by that sum, then multiply by each part. Sharing 1,000 in the ratio 2 : 3 : 5: the parts add to 10, one part is 100, so the shares are 200, 300 and 500.',
      },
      {
        q: 'What height goes with a width of 1280 at 16:9?',
        a: '720. Pick Scale up or down, type 16:9, choose part 1 and type 1280. The tool multiplies both parts by 80.',
      },
    ],
  },
  article: {
    heading: 'Ratios in screens, recipes and shared bills',
    paragraphs: [
      'A ratio compares amounts by size. 16 : 9 says that for every 16 units of width there are 9 units of height, whatever the units are. It does not say how big anything is, only its shape. That is why the same ratio describes a phone video and a cinema screen.',
      'Simplifying a ratio finds its smallest whole-number form. A 1920 × 1080 screen has a width-to-height ratio of 1920 : 1080. Both numbers divide by 120, which leaves 16 : 9. Ratios with decimals are scaled first: 1.5 : 2.25 becomes 150 : 225, and dividing by 75 gives 2 : 3. The "something to 1" form divides by the last part instead. 16 : 9 is about 1.78 : 1 and 21 : 9 is about 2.33 : 1, which makes it plain that the second is wider.',
      'Scaling keeps the shape and changes the size. If a video must be 1280 pixels wide at 16 : 9, each ratio unit is 1280 ÷ 16 = 80 pixels, so the height is 9 × 80 = 720. A concrete mix of 1 : 2 : 3 cement, sand and gravel scales the same way: with 50 kg of cement, each unit is 50 kg, so you need 100 kg of sand and 150 kg of gravel.',
      'Sharing works from a total instead of from one part. Three friends paying for a 1,000 bill in the ratio 2 : 3 : 5 split it into 10 units of 100 each, so they pay 200, 300 and 500. If the total does not divide evenly, the shares come out with decimals. With money, round each to the cent and give any odd cent to one person, because rounding all three can leave the sum a cent off.',
      'This tool works with positive numbers only, since a ratio of sizes has no negative parts, and it shows scaled and shared values to 4 decimal places. It simplifies exactly only when the parts have a modest number of digits; very long decimals are refused rather than rounded. To solve a proportion with one unknown in any position, such as 3/4 = x/8, use the Proportion Calculator.',
    ],
  },
};

export default copy;
