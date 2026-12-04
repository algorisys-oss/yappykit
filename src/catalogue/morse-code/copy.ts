import type { ToolCopy } from '../types';

/** Morse Code Translator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Morse Code Translator: Text to Morse and Back | YappyKit',
  seoDescription:
    'Translate text into International Morse code, or paste dots and dashes to read them as text. Letters, digits and punctuation, with clear errors for anything else.',
  heroTitle: 'Morse Code Translator',
  heroNote:
    'Type text to get Morse code, or switch to Decode and paste dots and dashes to read them. A space separates letters and a slash separates words.',
  content: {
    howItWorks: [
      'Each letter, digit and punctuation mark has its own pattern of dots and dashes. The translator writes one space between letters and " / " between words, the usual way to write Morse as text. Line breaks are kept.',
      'Decoding accepts the variants people actually paste: middle dots and bullets for dots, minus signs, dashes and underscores for dashes, and a word gap written as /, | or two or more spaces.',
      'Accented letters are sent as their base letter, so é becomes E. A character Morse has no code for stops the translation with a message that says which one and where. Everything runs on this page.',
    ],
    steps: [
      'Pick Encode to turn text into Morse, or Decode to read Morse.',
      'Type or paste into the first box. The result updates as you type.',
      'Press Copy result, or download it as a .txt file.',
      'Press Swap to move the result into the first box and translate it back.',
    ],
    tips: [
      'Morse has no lower case. Decoded text always comes back in capitals.',
      'Put one space between letters. ...---... with no spaces is one long pattern that is not a letter, while ... --- ... is SOS.',
      'If a message decodes into the wrong letters, check the word gaps. A single space between words joins them into one.',
      'Remove emoji and symbols such as # or % before encoding. Morse has no code for them.',
    ],
    faqs: [
      {
        q: 'How is a space between words written?',
        a: 'In sound or light, a word gap is a silence seven dots long. Written down, it is usually a slash with a space either side, which is what this translator writes. When decoding it also accepts a vertical bar or two or more spaces.',
      },
      {
        q: 'Which characters can be translated?',
        a: 'The 26 letters, the digits 0 to 9, and the punctuation of the international standard: . , ? \' / ( ) : = + - " and @. It also knows !, &, ;, $ and _, which are not in the international list but are in common use by radio amateurs.',
      },
      {
        q: 'What is SOS in Morse code?',
        a: 'Three dots, three dashes, three dots: ... --- ... It was chosen because it is easy to send and hard to mistake, not because the letters stand for words. In real distress calls it is sent as one run with no letter gaps.',
      },
      {
        q: 'Can it play the Morse code as sound?',
        a: 'No. This page translates text only. It does not play, flash or listen to Morse.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. The code table is part of this page and the translation runs in your browser.',
      },
    ],
  },
  article: {
    heading: 'From "Hi Mom" to .... .. / -- --- --, and the timing behind the dots',
    paragraphs: [
      'Morse code was built for a wire that could only be on or off. A short pulse is a dot, a long one is a dash, and everything else is carried by silence. The modern international version is set by the ITU in recommendation M.1677-1, which defines a letter, a digit or a sign as a fixed pattern of dots and dashes. Common letters got short patterns: E, the most frequent letter in English, is a single dot, and T is a single dash. Rare letters such as Q (--.-) take four signals.',
      'Take "Hi Mom". H is four dots, ...., and I is two, .., so Hi is .... .. with a space between the letters. M is two dashes, O is three, and M again, so Mom is -- --- --. The word gap is written as a slash, which gives .... .. / -- --- --. Type the words into the box above and you get exactly that. Decoding it gives HI MOM in capitals, because Morse has no lower case to carry back.',
      'The spaces matter more than they look. The standard times everything in units of one dot. A dash is three units, the gap inside a letter is one, the gap between letters is three and the gap between words is seven. Written as text, those gaps become one space between letters and a slash between words. Lose the letter spaces and the meaning changes: ... --- ... is S, O, S, but ...---... is one nine-signal pattern that is not a letter at all, and this translator says so instead of guessing.',
      'Morse code also has edges worth knowing. It defines no lower case, no accents and no emoji. When you encode Café, the accent is dropped and the é is sent as E, which is how operators handle it in practice. Characters with no code at all, such as # or %, stop the translation, and the error message names the character and its position so you can remove it. A few signs here, such as ! and &, come from American and amateur radio use rather than the ITU list, so a strict receiver may not know them.',
      'This page translates written Morse only. It does not play the code as sound, flash it as light, or listen through a microphone. Decoding sound depends on the sender\'s speed and the noise on the line, and that is a different problem from reading dots and dashes that are already written down. What it does well is the written form: it accepts the dots and dashes people paste from other sites, including middle dots, bullets and long dashes, and turns them back into text you can read.',
    ],
  },
};

export default copy;
