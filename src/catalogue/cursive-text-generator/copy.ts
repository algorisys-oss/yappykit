import type { ToolCopy } from '../types';

/** Cursive Text Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Cursive Text Generator: Script Letters to Copy and Paste | YappyKit',
  seoDescription:
    'Turn plain text into cursive script letters for a bio, a caption or a username, in regular or bold script. Copy and paste anywhere. Runs in your browser.',
  heroTitle: 'Cursive Text Generator',
  heroNote:
    'Type your text and copy it back in flowing script letters that keep their shape wherever you paste them.',
  content: {
    howItWorks: [
      'The tool swaps each letter for a Unicode script letter. 𝓗 is "mathematical bold script capital H", a separate character from H, so the cursive look stays with the text when you paste it into a bio or a post.',
      'Unicode has two script alphabets, both made for maths. Script gives ℋℯ𝓁𝓁ℴ; Bold script gives 𝓗𝓮𝓵𝓵𝓸. The regular script alphabet has gaps: eleven letters (B, E, F, H, I, L, M, R, e, g and o) were already in Unicode as symbols such as ℋ and ℯ, so the tool uses those. They can look a little different from their neighbours in some fonts.',
      'Digits, punctuation, accented letters and emoji are left as typed, because Unicode has no script version of them. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'Pick Script or Bold script.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Bold script is the safer pick for small text. It has no borrowed letters, so it looks even in every font, and the thicker strokes read better on a phone.',
      'Cursive suits a name or a short line in a bio. A long paragraph of it is hard to read.',
      'To turn script letters back into plain text, paste them into the Fancy Text to Plain Text tool.',
    ],
    faqs: [
      {
        q: 'Why do some letters look different in regular script?',
        a: 'Eleven script letters existed in Unicode before the maths alphabets, as symbols such as ℬ, ℰ, ℋ, ℒ, ℛ and ℯ. The maths block leaves holes where they would go and points to the older ones. They come from a different part of a font, so some fonts draw them in a slightly different style.',
      },
      {
        q: 'Can screen readers read cursive Unicode text?',
        a: 'Poorly or not at all. Some read each letter by its Unicode name, such as "mathematical bold script small e". Others skip it. Keep a name or anything people must hear in plain letters.',
      },
      {
        q: 'Why do some people see boxes?',
        a: 'Their device or app has no font with these characters. Current phones and computers usually draw them, but older systems and some apps show an empty box for each letter.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The letters are swapped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Where cursive text comes from, and why it has gaps',
    paragraphs: [
      'There is no handwriting font in a social media bio. What cursive text generators use instead is Unicode, the standard list of characters every computer shares. Mathematicians write some quantities in script letters, so Unicode includes two script alphabets: a regular one and a bold one. Swap each plain letter for its script twin and the text looks handwritten wherever it is pasted.',
      'Type "Hello" and choose Bold script. You get 𝓗𝓮𝓵𝓵𝓸, five characters from the Mathematical Alphanumeric Symbols block. Choose Script and you get ℋℯ𝓁𝓁ℴ. Look closely at that second result: ℋ, ℯ and ℴ come from a different block, Letterlike Symbols. Those letters were in Unicode years before the maths alphabets, used for things like the Hamiltonian ℋ. To avoid two copies of the same character, the maths block leaves eleven holes and points to the older symbols. A generator that ignores this produces unassigned code points, which show as boxes everywhere. This tool fills every hole, and its tests check all 52 letters of both styles.',
      'Script letters are still not the word they look like. Search, spell check and sorting all see different characters. Screen readers may read each one by its long Unicode name or skip it, so a listener can lose your name entirely. Use cursive for decoration, such as a short line in a bio, and keep anything people must find or hear in plain letters.',
      'Fonts are the other variable. Recent iOS, Android, Windows and macOS systems draw both script alphabets. Older devices and apps with their own fonts may show boxes. Because the borrowed letters come from a different part of the font, regular script can look uneven: a slightly larger ℋ next to a smaller 𝓁. Bold script has no borrowed letters and looks even.',
      'The limits come from Unicode. Only A to Z and a to z change. There are no script digits, so numbers stay plain, as do accented letters, punctuation, emoji and other alphabets. Text longer than 100,000 characters is refused so the page stays responsive. To undo cursive text, paste it into Fancy Text to Plain Text.',
    ],
  },
};

export default copy;
