import type { ToolCopy } from '../types';

/** Unicode Character Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Unicode Character Inspector: Code Points and Bytes | YappyKit',
  seoDescription:
    'Paste any text to see each character\'s code point, decimal code, name, category and UTF-8 and UTF-16 bytes. Or turn code points and ASCII codes back into text.',
  heroTitle: 'Unicode Character Inspector',
  heroNote:
    'Paste text to see what every character really is, down to the bytes. Or switch to codes and turn U+00E9, 0xE9 or 233 back into text.',
  content: {
    howItWorks: [
      'Each character is listed with its code point (U+00E9), its decimal code (233), its general category, and the bytes it takes in UTF-8 and UTF-16. Above the table are four counts: the characters a reader sees, the code points, JavaScript\'s .length, and the UTF-8 bytes.',
      'Names come from a short built-in list rather than the full Unicode name table, which is about a megabyte. ASCII, accented Latin letters and the invisible or look-alike characters people go hunting for are named. Anything else shows its code point and category without a name, rather than a guess.',
      'In the codes mode, paste codes in any mix of forms: U+00E9, 0xE9, \\u00e9, \\u{e9}, &#233;, &#xE9; or plain decimal such as 233. Separate them with spaces or commas. Everything runs on this page.',
    ],
    steps: [
      'Pick Text to inspect text, or Code points or ASCII codes to turn codes into text.',
      'Type or paste into the box. The counts and the table update as you type.',
      'Read a character\'s row for its code point, name and bytes.',
      'Copy the whole list of code points, decimal codes, UTF-8 or UTF-16 from the lines under the table.',
    ],
    tips: [
      'If two strings look the same but do not match, paste each one here. A Cyrillic а (U+0430) or a no-break space (U+00A0) shows up at once.',
      'An é can be one code point, U+00E9, or two, an e followed by U+0301. Both look the same, which is why a search can miss one of them.',
      'The Decimal codes line is the "text to ASCII" answer: Hi becomes 72 105. For ASCII text, each decimal code is also the value of the character\'s one UTF-8 byte, which the table shows in hex.',
      'Plain numbers in the codes mode are read as decimal. Write hex as 0x41 or U+0041, not 41.',
    ],
    faqs: [
      {
        q: 'Why is the emoji count different from what I see?',
        a: 'Many emoji are several code points shown as one picture. A family emoji is three people joined by two zero-width joiners: 1 character you see, 5 code points, 8 UTF-16 units and 18 UTF-8 bytes. The first count follows what you see, using the browser\'s own rules.',
      },
      {
        q: 'What is the difference between a code point and a byte?',
        a: 'A code point is the number Unicode gives a character, such as U+00E9 for é. Bytes are how that number is stored. UTF-8 stores é as two bytes, C3 A9. UTF-16 stores it as one 16-bit unit, 00E9.',
      },
      {
        q: 'Why do some characters have no name?',
        a: 'The full list of Unicode names would make this page about a megabyte heavier. The names built in cover ASCII, accented Latin letters, and the spaces, dashes, quotes and invisible characters that cause bugs. For anything else, search for the code point to find its name.',
      },
      {
        q: 'Can it convert text to ASCII codes?',
        a: 'Yes. Paste the text and copy the Decimal codes line. Going back, paste the codes in the codes mode: 72 101 108 108 111 gives Hello.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. The table is built by JavaScript on this page, and nothing is uploaded.',
      },
    ],
  },
  article: {
    heading: 'What "café 👍" is made of: characters, code points, units and bytes',
    paragraphs: [
      'Ask how long "café 👍" is and you can get four different answers, all correct. A reader counts 6 characters. Unicode counts 6 code points. JavaScript\'s .length says 7. A UTF-8 file or database column stores 10 bytes. Each answer measures a different layer, and bugs happen when code mixes them up: a limit checked in one unit and enforced in another, or a string cut in the middle of a character.',
      'Start with the code points. c, a and f are U+0063, U+0061 and U+0066, the same numbers they had in ASCII. é is U+00E9, the space is U+0020, and the thumbs up is U+1F44D. That is 6. In UTF-8, the encoding used by almost every web page and file today, code points below 128 take one byte each, so c, a, f and the space take 4. é takes two bytes, C3 A9, and the emoji takes four, F0 9F 91 8D. That makes 10 bytes. UTF-16, the form JavaScript and Java use inside, stores most characters in one 16-bit unit, but code points above U+FFFF need two, a surrogate pair. The emoji becomes D83D DC4D, so .length counts 7. Paste the text into the box above and the four counts and the table show exactly these numbers.',
      'The count of characters you see is the subtle one. Unicode calls them grapheme clusters, and one can be made of many code points. A family emoji is a man, a woman and a girl joined by two zero-width joiners: 5 code points, 8 UTF-16 units and 18 bytes, but one picture. An é can also be written as a plain e followed by U+0301, the combining acute accent, which looks identical to U+00E9 but is two code points. The table shows both forms plainly, which is often how a failed search or a failed comparison gets explained.',
      'The codes mode runs the other way, and accepts the forms code is usually written in. U+00E9, 0xE9, \\u00e9 and &#233; all give é, and plain decimal codes such as 72 105 give Hi, which is the "ASCII to text" job. A surrogate pair written as two escapes, such as \\uD83D\\uDC4D, is joined back into the one emoji it stands for, and half a pair on its own is reported as an error instead of producing a broken character.',
      'Two limits are honest to state. Names come from a short list built into the page, not from the full Unicode database, so the table names ASCII, accented Latin letters and the characters that most often cause trouble, and leaves the rest unnamed rather than guessing. And the count of characters you see depends on the browser\'s own segmenter. It follows the Unicode rules, but a browser with older Unicode data may split a brand new emoji into parts, and a browser without Intl.Segmenter cannot give that count at all, which the page says when it happens.',
    ],
  },
};

export default copy;
