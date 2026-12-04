import type { ToolCopy } from '../types';

/** Bubble Text: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Bubble Text Generator: Circled and Squared Letters | YappyKit',
  seoDescription:
    'Turn plain text into bubble letters: circled ⓑⓤⓑⓑⓛⓔ, filled circles, squares and filled squares, ready to copy into a bio, a post or a chat. Runs in your browser.',
  heroTitle: 'Bubble Text',
  heroNote:
    'Type your text and copy it back with every letter in a circle or a square, for a name, a heading or a sign-off.',
  content: {
    howItWorks: [
      'Bubble letters are real Unicode characters, not a font. Ⓐ is "circled Latin capital letter A", a character of its own, so the circle stays when you paste it.',
      'There are four looks. Circles gives Ⓗⓔⓛⓛⓞ and also circles digits: ① to ⑨ and ⓪. Filled circles gives 🅗🅔🅛🅛🅞, Squares gives 🄷🄴🄻🄻🄾 and Filled squares gives 🅷🅴🅻🅻🅾. Those last three exist only as capitals, so small letters become capitals.',
      'Punctuation, accented letters, emoji and other scripts are left as typed. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'Pick Circles, Filled circles, Squares or Filled squares.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Circles is the only look with both small and capital letters, and the only one with digits. Use it when case matters.',
      'A few filled squares, such as 🅰, 🅱, 🅾 and 🅿, are also emoji. Some phones draw them as red emoji tiles among the black squares.',
      'To turn bubble letters back into plain ones, paste them into the Fancy Text to Plain Text tool.',
    ],
    faqs: [
      {
        q: 'Why did my small letters turn into capitals?',
        a: 'Unicode has filled circles, squares and filled squares for capital letters only. There are no small-letter versions, so the tool uses the capitals. Circles has both.',
      },
      {
        q: 'Can screen readers read bubble text?',
        a: 'Poorly. Some read each letter by its Unicode name, such as "circled Latin small letter h" or "negative squared Latin capital letter H". Others skip it. Keep a name or anything people must hear in plain letters.',
      },
      {
        q: 'Why do some people see boxes or emoji?',
        a: 'The squared and filled letters are newer characters, and some devices and apps lack a font for them and show boxes. A few filled squares are emoji too, so some systems draw them as coloured tiles.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The letters are swapped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Circled and squared letters, and where they come from',
    paragraphs: [
      'Bubble text looks like a font but is a set of separate Unicode characters. Unicode is the standard list of characters every computer shares, and it includes letters drawn inside circles and squares. They were added to match older character sets from Japan and Korea, where enclosed letters labelled lists and signs, and later for things like broadcast labels. Swap each letter for its enclosed twin and the effect survives any copy and paste.',
      'Type "Hello" and choose Circles. You get Ⓗⓔⓛⓛⓞ, from the Enclosed Alphanumerics block, which has small and capital letters and the digits ⓪ and ① to ⑨. Filled circles gives 🅗🅔🅛🅛🅞, white letters on black discs. Squares gives 🄷🄴🄻🄻🄾 and Filled squares gives 🅷🅴🅻🅻🅾. Those three come from a later block that holds capitals only, so "Hello" and "HELLO" give the same result.',
      'A few filled squares have a second life as emoji. 🅰, 🅱, 🅾 and 🅿 are the blood-type and parking emoji, so some phones draw them as red tiles among black ones. If you want an even row, check the result on a phone, or pick Squares or Circles instead.',
      'Bubble letters carry the same costs as every fancy text style. Search does not find the word, because the characters differ. Screen readers read each letter by its long Unicode name or skip it, so a listener may hear nothing useful. Some apps and older devices show boxes. Use bubble text for a short name or a heading, and keep links and details in plain letters.',
      'The limits are set by Unicode. Only A to Z and a to z change, and digits change in Circles only. There are no enclosed accented letters, so é stays as it is, along with punctuation, emoji and other alphabets. Text longer than 100,000 characters is refused so the page stays responsive. To undo bubble text, paste it into Fancy Text to Plain Text.',
    ],
  },
};

export default copy;
