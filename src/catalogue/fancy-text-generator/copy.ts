import type { ToolCopy } from '../types';

/** Fancy Text Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Fancy Text Generator: 24 Font Styles to Copy and Paste | YappyKit',
  seoDescription:
    'Type once and see your text in 24 Unicode styles: bold, italic, script, fraktur, bubble, small caps, strike-through, upside down and more, each with its own Copy button.',
  heroTitle: 'Fancy Text Generator',
  heroNote:
    'Type a name or a short line. Every style appears below at once, so you can compare them and copy the one you like.',
  content: {
    howItWorks: [
      'Fancy text is not a font. Each style swaps your letters for different Unicode characters that look styled: 𝐁 is "mathematical bold capital B", ⓑ is "circled small b". Because the style is in the characters, it survives a paste into a bio, a username or a comment.',
      'Most of the 24 styles come from the maths alphabets in Unicode: bold, italic, sans-serif, script, fraktur, double-struck and monospace. Circled, squared and full-width letters come from other blocks. Small caps borrows letters from phonetic alphabets. Strike-through, slash and underline add a combining mark after each character. Upside down reverses the text and swaps each letter for a turned lookalike.',
      'Where a maths alphabet has a hole, such as script B or fraktur C, the tool uses the older Letterlike Symbols character Unicode points to, so no letter turns into a box on a device that has the fonts.',
    ],
    steps: [
      'Type or paste a name or a short line into the Text box.',
      'Read down the list. Every style updates as you type.',
      'Press Copy next to the style you want, or Copy all results to keep the whole list.',
    ],
    tips: [
      'Use a style for a word or a line, not a whole bio. Plain letters are easier to read and the only kind search can find.',
      'Before you post, check the result on a phone. Script, fraktur and double-struck letters show as boxes on some older devices.',
      'If a style shows boxes on your own screen, your device lacks the font; the people you send it to may see it fine, or may not. Pick a style that shows on yours.',
      'To turn any of these back into plain letters, except upside down, paste them into Fancy Text to Plain Text.',
    ],
    faqs: [
      {
        q: 'Why does the style stay when I paste it?',
        a: 'Because each letter is a separate Unicode character that looks styled. It is plain text as far as the app is concerned, so it goes anywhere plain text goes.',
      },
      {
        q: 'Do screen readers read fancy text?',
        a: 'Poorly or not at all. Many read each character by its Unicode name, such as "mathematical bold script capital H", or skip it. Combining strike marks and upside-down letters are read as other letters or as noise. Keep names and anything people must hear in plain letters.',
      },
      {
        q: 'Why do some styles show as boxes?',
        a: 'The device or app has no font with those characters. Current phones and computers draw most of them, but older systems, some smart TVs and apps with their own fonts show empty boxes.',
      },
      {
        q: 'Why are some letters missing from small caps or bubble styles?',
        a: 'Unicode has no small capital X, so x stays plain in small caps. Filled circles, squares and filled squares exist only as capitals, so small letters turn into capitals in those three styles.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. Every style is made in your browser as you type. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'What fancy text is made of',
    paragraphs: [
      'A bio, a gamer tag or a chat message accepts plain text only, with no way to pick a font. Fancy text generators work inside that rule. Unicode, the standard list of characters every computer shares, includes many styled copies of the Latin alphabet, mostly written for maths. Swap each letter for its copy and the text looks like a new font, yet it is still plain text, so it pastes anywhere.',
      'Type "Hey" and the list shows 24 versions at once. Bold gives 𝐇𝐞𝐲, Bold script gives 𝓗𝓮𝔂, Circled gives Ⓗⓔⓨ and Small caps gives ʜᴇʏ. Fraktur, double-struck and monospace come from the same maths block. Full-width letters such as Ｈｅｙ come from the forms used beside Chinese and Japanese text. Strike-through, slash and the two underlines add a combining mark after each character, so H̶e̶y̶ is six characters, not three. Upside down reverses the order and swaps each letter for a turned lookalike, mostly from the phonetic alphabet, giving ʎǝH.',
      'The maths alphabets have holes. Letters such as script B, fraktur C and double-struck R were in Unicode before the maths block, as symbols like ℬ, ℭ and ℝ. The maths block leaves a gap at each of those places rather than include the letter twice. A generator that ignores the gaps outputs unassigned code points, which show as boxes on every device. This tool uses the older symbol for each hole, and its tests check every letter of every style.',
      'Every style has the same costs. Search does not find the word, because the characters differ. Screen readers may read each letter by its Unicode name, read strike marks as noise or skip the text, so people who listen to the page can miss what you wrote. Some apps and fonts show boxes. Use fancy text for decoration, such as a word or a heading line, and keep names, links and details in plain letters.',
      'There are limits beyond that. Only A to Z, a to z and, in some styles, 0 to 9 change. Accented letters, other alphabets and emoji stay as they are. Small caps has no x, and the filled and squared styles have capitals only. This page shows every style at once, so it takes up to 5,000 characters; the single-style tools take more.',
    ],
  },
};

export default copy;
