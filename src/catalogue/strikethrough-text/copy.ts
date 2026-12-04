import type { ToolCopy } from '../types';

/** Strikethrough Text: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Strikethrough Text Generator: Cross Out or Underline Text | YappyKit',
  seoDescription:
    'Draw a line through text, slash it or underline it with Unicode combining marks, so it keeps the line when you paste it into a post, a bio or a chat. Runs in your browser.',
  heroTitle: 'Strikethrough Text',
  heroNote:
    'Type your text and copy it back crossed out, slashed or underlined, in places that have no formatting buttons.',
  content: {
    howItWorks: [
      'The tool adds a combining mark after every character. A combining mark is a Unicode character with no width of its own that draws on top of the one before it, the way an accent does. U+0336 draws a line through the middle, so D̶o̶n̶e̶ is "D", a line, "o", a line, and so on.',
      'There are four marks. Strike uses U+0336, a long stroke through the letter. Slash uses U+0338, a long diagonal stroke. Underline uses U+0332 and Double underline uses U+0333, lines under the letter.',
      'Spaces get a mark too, so the line runs unbroken across words. Line breaks do not, so each line keeps its own line. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'Pick Strike, Slash, Underline or Double underline.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Strike-through is handy for a joke correction or a price that has dropped: "w̶a̶s̶ ̶$̶4̶0̶ now $25".',
      'The text becomes twice as many characters, so it uses up a character limit twice as fast.',
      'To remove the marks, paste the text into the Fancy Text to Plain Text tool. It strips all four.',
    ],
    faqs: [
      {
        q: 'Why does the line look broken into pieces?',
        a: 'Each mark is drawn by the font over one letter. If the mark is narrower than the letter, or the font has no mark of its own, small gaps appear between letters. It looks different in different apps, and there is nothing in the text that can fix it.',
      },
      {
        q: 'Can screen readers read strikethrough text?',
        a: 'Poorly. Some read the letters and ignore the marks, so the listener does not know the text is crossed out. Others announce every mark, which turns a short word into a long string of noise. Never use strike-through alone to say something is cancelled or wrong.',
      },
      {
        q: 'Why do some people see boxes or stray lines?',
        a: 'Some fonts and apps draw combining marks badly or not at all. The line may sit to one side of the letter, or show as a separate box. Check the result in the app you will post it in.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The marks are added in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'How a line through text survives copy and paste',
    paragraphs: [
      'Strike-through and underline are normally formatting, which vanishes when you paste into a bio, a comment or a chat that accepts plain text only. Unicode, the standard list of characters, offers a way around that. It includes combining marks: characters with no width that draw on top of the character before them. Accents work this way in some text, and so can lines.',
      'Type "Done" and choose Strike. The result looks like D̶o̶n̶e̶ but holds eight characters: each letter followed by U+0336, the combining long stroke overlay. Slash adds U+0338, a long diagonal stroke. Underline adds U+0332 and Double underline adds U+0333. Spaces get a mark too, so the line continues between words, while line breaks are left bare so each line of text keeps its own line.',
      'Unlike bold or script text, the plain letters are still there, with a mark after each one. That makes the effect easy to undo: remove the marks and the original text is back. It also makes the text twice as long as it looks. Where an app counts every character, a 150 character bio fits only 75 crossed-out ones.',
      'The costs are real. Screen readers handle combining marks unevenly: some ignore them, so a listener never learns the text is crossed out, and some announce every mark. Do not rely on strike-through alone to say a price has changed or an item is cancelled; say it in words too. Fonts vary as well. In some, the line breaks into short pieces between letters, sits off-centre, or shows as a box after each letter.',
      'There are limits beyond the display. Letters that already carry accents get the line as well, which can look crowded. The tool adds the mark after every character, emoji included, and the result on an emoji is unpredictable. Text longer than 100,000 characters is refused so the page stays responsive. To remove the marks, paste the text into Fancy Text to Plain Text.',
    ],
  },
};

export default copy;
