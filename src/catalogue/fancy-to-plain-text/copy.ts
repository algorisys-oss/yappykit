import type { ToolCopy } from '../types';

/** Fancy Text to Plain Text: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Fancy Text to Plain Text: Unstyle Bold and Script Letters | YappyKit',
  seoDescription:
    'Turn Unicode bold, italic, script, circled, full-width and small-caps letters from font generators back into ordinary letters you can search, sort and read aloud.',
  heroTitle: 'Fancy Text to Plain Text',
  heroNote:
    'Paste text made with a "fancy font" generator. The styled letters become ordinary letters again; everything else is left as it was.',
  content: {
    howItWorks: [
      'Fancy text generators do not change a font. They swap each letter for a different Unicode character that looks like a styled letter: 𝐁 is "mathematical bold capital B", a separate character from B. That is why it survives being pasted into a bio, and also why search and screen readers treat it as something else.',
      'Unicode records which plain letter each of these characters stands for. The tool uses that record for the blocks the generators use: maths bold, italic, script, fraktur, double-struck, sans-serif and monospace letters and digits, circled and squared letters, full-width letters, and superscripts and subscripts. Small capitals such as ᴛɪɴʏ and white-on-black letters such as 🅰 have no such record, so the tool carries its own table for them.',
      'Strike-through and underline marks that generators add after each letter are removed. Only those blocks are touched, so accented letters, ½, ligatures such as ﬁ, emoji and text in other scripts come through unchanged.',
    ],
    steps: [
      'Paste the fancy text into the top box.',
      'The plain version appears below as you type.',
      'Press Copy result, or download it as a .txt file.',
    ],
    tips: [
      'Use this before you paste a social media name or bio into a spreadsheet, a CRM or a search box. Styled letters will not match a search for the plain word.',
      'Copy text out of a design tool or a chat and run it through here if a search for a word you can see finds nothing.',
      'Superscript digits become plain digits, so x² comes out as x2. Check formulas by eye after converting.',
    ],
    faqs: [
      {
        q: 'Why can I not search for text written in a fancy font?',
        a: 'Because the letters are different characters. "𝐇𝐞𝐥𝐥𝐨" is five maths symbols that happen to look like Hello, so a search for Hello does not find them. Converting them back to plain letters fixes search, sorting and copy-paste into other tools.',
      },
      {
        q: 'Do screen readers read fancy text?',
        a: 'Often badly. Many read each character by its Unicode name, such as "mathematical bold capital H", or skip it. Plain letters are the accessible choice for names, bios and posts.',
      },
      {
        q: 'Why is upside-down text not converted?',
        a: 'Upside-down generators borrow letters such as ʇ and ǝ from phonetic alphabets. Those are real letters in their own right, with no record that links them to t and e, so the tool leaves them alone rather than guess.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The conversion runs in your browser as you type. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'What "fancy fonts" really are, and how to undo them',
    paragraphs: [
      'Social media bios cannot change their font, so sites called "fancy text generators" do something else. Unicode, the standard list of every character computers use, includes whole alphabets of styled letters for writing maths: bold, italic, script, fraktur and double-struck letters, each a separate character. A generator takes your word and swaps every letter for its styled twin. The result looks like a font change but is a different string of characters.',
      'That difference causes problems. Paste "𝐁𝐨𝐥𝐝 𝓼𝓬𝓻𝓲𝓹𝓽" into the box and you get "Bold script". Before converting, a search for "Bold" would not find it, a spreadsheet would sort it after every plain word, and a screen reader might read each letter by its long Unicode name. Names imported from a social profile into a contact list are a common case: the record looks fine but never matches a search.',
      'The tool converts only the blocks the generators use. These are the maths letters and digits, circled letters such as ⓒ, squared and negative squared letters such as 🅰, full-width letters such as Ｆ, superscripts and subscripts, and small capitals such as ᴛ. It also drops the strike-through and underline marks generators place after each letter, so s̶t̶r̶i̶k̶e̶ becomes strike. Each character is converted on its own, using the mapping Unicode publishes for it.',
      'Everything else is left exactly as it was. That matters more than it sounds. A simpler approach would run the whole text through Unicode normalisation, which would also turn ½ into 1⁄2 and the ﬁ ligature into f and i, and change characters in Japanese and other scripts. Here, accented letters, fractions, emoji and other scripts come through untouched.',
      'There are limits. Upside-down text such as ʇxǝʇ uses phonetic letters that are not styled versions of anything, so it stays as it is. "Zalgo" text, with stacks of marks above and below each letter, loses only the strike and underline marks; the others stay. Lookalike letters borrowed from other alphabets, such as a Cyrillic а that looks like a Latin a, are real letters and are not changed. Superscript digits become ordinary digits, so x² turns into x2. Texts longer than 1,000,000 characters are refused so the page stays responsive.',
    ],
  },
};

export default copy;
