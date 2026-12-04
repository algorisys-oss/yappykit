import type { ToolCopy } from '../types';

/** Upside Down Text: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Upside Down Text Generator: Flip Text to Copy and Paste | YappyKit',
  seoDescription:
    'Turn text upside down with lookalike letters such as ɐ, ǝ and ʇ, ready to paste into a post or a chat. Paste flipped text back in to turn it the right way up.',
  heroTitle: 'Upside Down Text',
  heroNote:
    'Type your text and copy it back turned over, as if the screen were rotated. Paste upside-down text in to turn it back.',
  content: {
    howItWorks: [
      'Turning text over takes two steps. The tool reverses the order, so the last letter comes first and the last line comes first. Then it swaps each letter for a character that looks like it turned through half a circle: a becomes ɐ, e becomes ǝ, t becomes ʇ.',
      'Most of the turned letters are real letters from the International Phonetic Alphabet. Some capitals borrow from other sets: ∀ is the maths sign "for all", ⊥ is "up tack" and ꓭ and ꓷ are letters of the Lisu script. Letters that look the same either way up, such as o, s, x and z, stay as they are.',
      'Every swap works in both directions, so running flipped text through again gives the original back. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'The upside-down version appears below as you type.',
      'Press Copy result and paste it where you want it. To read flipped text, paste it into the Text box.',
    ],
    tips: [
      'Short lines work best. A whole paragraph upside down is a puzzle, not a message.',
      'Turned capitals are the weakest part. Q has no true turned form and uses Ό, and a few capitals come from scripts that some fonts lack.',
      'Fancy Text to Plain Text cannot undo upside-down text, because the turned letters are real letters of their own. Paste it back into this tool instead.',
    ],
    faqs: [
      {
        q: 'How do I turn upside-down text back?',
        a: 'Paste it into the Text box. Every swap the tool makes is a pair, so flipping twice gives back the original, as long as the text was made with the same characters.',
      },
      {
        q: 'Can screen readers read upside-down text?',
        a: 'No, not usefully. The characters are phonetic letters and symbols, so a screen reader reads them by name or tries to pronounce them, in reverse order. A listener hears noise. Never put anything people need to understand only in upside-down text.',
      },
      {
        q: 'Why do some letters show as boxes?',
        a: 'Some turned capitals come from the Lisu script and the Letterlike Symbols block, which some fonts and apps lack. The device then shows a box. Small letters are safer, because they come from the phonetic alphabet most fonts include.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The text is flipped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'How text is turned upside down without an image',
    paragraphs: [
      'Text has no "rotate" setting in a chat or a post. Upside-down text generators fake it with Unicode, the standard list of characters. Many letters have a twin somewhere in Unicode that looks like them turned over. The phonetic alphabet linguists use has ɐ, ǝ, ɥ, ɯ, ɹ, ʇ and ʎ, each a real letter for a sound, and each a good picture of a, e, h, m, r, t and y upside down.',
      'Type "Hello world" and you get plɹoʍ ollǝH. Read from right to left it is the original, turned over: the order is reversed, then each letter is swapped. d and p swap with each other, as do b and q, n and u, and 6 and 9. Letters that look the same either way, such as l, o, s, x and z, stay. Punctuation turns too: a question mark becomes ¿ and a full stop becomes ˙. With several lines, the last line comes first, just as it would on a rotated page.',
      'Capitals are harder. A few have proper turned forms, such as ∀, Ǝ, Ⅎ and ⅁. Others borrow from the Lisu script, whose letters look like turned Latin capitals: ꓭ for B, ꓷ for D and ꓘ for K. Q has no good match, so the tool uses Ό, a common choice. Because every swap is a pair, the tool is its own undo: paste flipped text into the box and it comes back the right way up.',
      'The costs are higher than for other fancy text. A screen reader reads the characters in reverse order and by their own names, so a listener hears nonsense. Search cannot find the words. Some fonts lack the Lisu letters or the turned capitals and show boxes. Use upside-down text as a joke or a puzzle, never for something people need to read.',
      'There are limits. Accented letters such as é keep their place in the reversed order but stay upright, because Unicode has no turned versions of them. Emoji and other alphabets also stay upright. Fancy Text to Plain Text cannot undo upside-down text; use this tool instead. Text longer than 100,000 characters is refused so the page stays responsive.',
    ],
  },
};

export default copy;
