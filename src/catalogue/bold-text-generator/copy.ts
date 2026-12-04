import type { ToolCopy } from '../types';

/** Bold Text Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Bold Text Generator: Bold Letters to Copy and Paste | YappyKit',
  seoDescription:
    'Turn plain text into bold Unicode letters you can paste into a bio, a post or a username, in serif, sans-serif or bold italic. Runs in your browser.',
  heroTitle: 'Bold Text Generator',
  heroNote:
    'Type your text and copy it back in bold letters that stay bold where you paste them, even in places that have no bold button.',
  content: {
    howItWorks: [
      'Most social apps do not let you format a bio or a post. This tool does not add formatting either. It swaps each letter for a different Unicode character that is drawn bold: 𝐁 is "mathematical bold capital B", a character of its own, not a bold B.',
      'Unicode added these bold alphabets in 2001 so that maths papers could tell a bold vector v from a plain number v. They cover A to Z, a to z and the digits 0 to 9. Pick Serif for 𝐁𝐨𝐥𝐝 or Sans for 𝗕𝗼𝗹𝗱. The two italic choices are bold italic letters; Unicode has no bold italic digits, so digits stay plain there.',
      'Anything without a bold twin, such as punctuation, accented letters, emoji and other scripts, is left as you typed it. The conversion runs in your browser as you type.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'Pick Serif, Sans, Serif italic or Sans italic.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Use bold for one or two words, such as a heading line in a bio. A whole paragraph of it is hard to read and invisible to search.',
      'Check the result on a phone as well as a computer. Older phones and some fonts lack these characters and show boxes.',
      'If you need the plain text back later, the Fancy Text to Plain Text tool turns these letters into ordinary ones.',
    ],
    faqs: [
      {
        q: 'Why does the bold stay when I paste it?',
        a: 'Because it is not formatting. Each letter is a separate Unicode character that looks bold, so it survives anywhere plain text does: bios, usernames, comments and chat.',
      },
      {
        q: 'Can screen readers read bold Unicode text?',
        a: 'Poorly or not at all. Some read each letter by its Unicode name, such as "mathematical bold capital H". Others skip it. People who listen to the page may miss your words, so keep names and key details in plain letters.',
      },
      {
        q: 'Why do some people see boxes instead of my text?',
        a: 'Their device has no font with these characters. Recent phones and computers draw them, but older systems, some apps and some custom fonts show empty boxes or question marks.',
      },
      {
        q: 'Will people find my post when they search for the word?',
        a: 'Usually not. A search for Hello does not match 𝐇𝐞𝐥𝐥𝐨, because they are different characters. Keep the words you want found in plain text.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The letters are swapped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'How bold text works where there is no bold button',
    paragraphs: [
      'A social media bio, a game username and most chat apps take plain text only. There is no bold button, and asterisks around a word show up as asterisks. Bold text generators get around this with Unicode, the standard list of characters every computer uses. Unicode contains several complete alphabets of styled letters, written for maths, and one of them is bold.',
      'Type "Hello 2026" and choose Serif. You get 𝐇𝐞𝐥𝐥𝐨 𝟐𝟎𝟐𝟔. Each of those nine visible characters is a different code point from the plain letter it copies: H is U+0048 and 𝐇 is U+1D407. Because the bold is in the characters themselves, it survives a copy and paste into any box that accepts text. The same is true of Sans, which gives 𝗛𝗲𝗹𝗹𝗼 𝟮𝟬𝟮𝟲, and of the two bold italic styles, which have letters but no digits.',
      'The cost of this trick is that software no longer sees the word Hello. A search for Hello on the page does not find it. A spreadsheet sorts it after every plain word. A screen reader may read each letter by its long Unicode name, or say nothing. That makes bold Unicode a poor choice for your name, a price, a date or anything a person must be able to find or hear. It works best as a small accent, such as a heading line in a bio, with the important words in plain text.',
      'Display is the other risk. These characters sit outside the most common part of Unicode, so a font has to include them on purpose. Current versions of iOS, Android, Windows and macOS draw them. Older devices, some smart TVs and apps with their own fonts may show an empty box for each letter. Look at your post on a second device before you rely on it.',
      'The limits are plain. Only A to Z, a to z and, in the upright styles, 0 to 9 change. Accented letters such as é, other alphabets, punctuation and emoji stay as they are, because Unicode has no bold twin for them. Text longer than 100,000 characters is refused so the page stays responsive. To undo bold text, paste it into the Fancy Text to Plain Text tool.',
    ],
  },
};

export default copy;
