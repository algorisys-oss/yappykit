import type { ToolCopy } from '../types';

/** Italic Text Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Italic Text Generator: Italic Letters to Copy and Paste | YappyKit',
  seoDescription:
    'Turn plain text into italic Unicode letters that stay slanted when you paste them into a bio, a caption or a comment. Serif, sans and bold italic. Runs in your browser.',
  heroTitle: 'Italic Text Generator',
  heroNote:
    'Type your text and copy it back in italic letters that keep their slant in places with no formatting, such as bios and captions.',
  content: {
    howItWorks: [
      'Where an app offers no italic button, this tool swaps each letter for a Unicode character that is drawn in italic. 𝐼 is "mathematical italic capital I", a separate character from I, so the slant travels with the text when you paste it.',
      'The italic alphabets come from the maths part of Unicode. Pick Serif for 𝐼𝑡𝑎𝑙𝑖𝑐, Sans for 𝘐𝘵𝘢𝘭𝘪𝘤, or one of the two bold italic styles. One letter is a special case: the serif italic small h was already in Unicode as the Planck constant sign ℎ, so the tool uses that one.',
      'Unicode has no italic digits, so numbers stay upright. Punctuation, accented letters, emoji and other scripts are also left as typed. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'Pick Serif, Sans, Bold serif or Bold sans.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Italic works well for a title, a quote or a single stressed word. Long italic passages are tiring to read.',
      'Numbers do not slant. If a date sits in the middle of the italic, it will look upright; that is expected.',
      'To turn italic Unicode back into plain letters, paste it into the Fancy Text to Plain Text tool.',
    ],
    faqs: [
      {
        q: 'Why are my numbers not italic?',
        a: 'Unicode includes italic letters for maths, but no italic digits. Bold, sans-serif, double-struck and monospace digits exist; italic ones do not. Digits stay plain so they still read correctly.',
      },
      {
        q: 'Do screen readers read italic Unicode text?',
        a: 'Poorly or not at all. Some read each letter by its Unicode name, such as "mathematical italic small e". Others skip it. Keep anything people must hear, such as a name or a link, in plain letters.',
      },
      {
        q: 'Why do some people see boxes?',
        a: 'Their device or app has no font with these characters. Most current phones and computers draw them, but older systems and some apps show an empty box for each letter.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The letters are swapped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Italic letters that survive copy and paste',
    paragraphs: [
      'In a document, italic is a style you switch on. In a social media bio, a caption or a username there is no switch: the box accepts plain text and nothing else. Italic text generators work with that limit by changing the characters instead of the style. Unicode, the standard list of characters, includes italic alphabets that were added for maths, and those letters paste like any other text.',
      'Type "Hello" and choose Serif. You get 𝐻𝑒𝑙𝑙𝑜. Choose Sans and you get 𝘏𝘦𝘭𝘭𝘰. The bold choices give 𝑯𝒆𝒍𝒍𝒐 and 𝙃𝙚𝙡𝙡𝙤. Each letter is a separate code point: e is U+0065 and 𝑒 is U+1D452. One serif letter is borrowed from another block. Unicode already had ℎ, the Planck constant sign, before the maths letters were added, so the maths block leaves a gap where italic h would be. The tool fills that gap with ℎ, which is what the standard says to use.',
      'Because these are different characters, software does not treat them as the word they look like. Search does not find them. Spell checkers flag them or ignore them. Screen readers may read each letter by its Unicode name, such as "mathematical italic capital H", or skip the word. Keep names, prices and anything a person needs to hear in plain text, and use italic for a word or a line of emphasis.',
      'Display is the other thing to check. A font must include these characters on purpose. Current iOS, Android, Windows and macOS systems draw them, but older devices and apps with their own fonts may show boxes. Look at the result on a second device before you post it widely.',
      'The limits are set by Unicode. Only A to Z and a to z change. Digits stay upright because there are no italic digits. Accented letters, other alphabets, punctuation and emoji stay as they are. Text longer than 100,000 characters is refused so the page stays responsive. To undo the italic, paste the text into Fancy Text to Plain Text.',
    ],
  },
};

export default copy;
