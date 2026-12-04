import type { ToolCopy } from '../types';

/** Small Caps Text: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Small Caps Text Generator: Copy and Paste ꜱᴍᴀʟʟ ᴄᴀᴘꜱ | YappyKit',
  seoDescription:
    'Turn plain text into small capital letters that keep their look when you paste them into a bio, a username or a post. Runs in your browser, nothing uploaded.',
  heroTitle: 'Small Caps Text',
  heroNote:
    'Type your text and copy it back in small capitals: capital-shaped letters at the height of small ones.',
  content: {
    howItWorks: [
      'Small caps text is made of real Unicode characters, not a font setting. ᴀ is "Latin letter small capital A", a character of its own that phonetic alphabets use for particular sounds. Because it is a separate character, the look stays when you paste it.',
      'Each letter, capital or small, becomes its small capital: "Hello" gives ʜᴇʟʟᴏ. Unicode has small capitals for 25 of the 26 letters. There is no small capital X, so x stays as it is, and q uses ǫ, an o with a hook that is the usual stand-in.',
      'Digits, punctuation, accented letters and emoji are left as typed. It all runs in your browser.',
    ],
    steps: [
      'Type or paste your text into the Text box.',
      'The small caps version appears below as you type.',
      'Press Copy result and paste it where you want it.',
    ],
    tips: [
      'Small caps reads better than most fancy styles because the shapes are ordinary capitals. It suits a short tagline in a bio.',
      'Capitals in your input are lost: "NASA" and "nasa" both give ɴᴀꜱᴀ. Write the word as you want it read before you rely on case.',
      'To turn small capitals back into plain letters, paste them into the Fancy Text to Plain Text tool. They come back in lower case.',
    ],
    faqs: [
      {
        q: 'Why is the x not a small capital?',
        a: 'Unicode never encoded a small capital X. Phonetic alphabets did not need one, so there is nothing to swap in. The tool leaves x as it is rather than pick a lookalike from another script.',
      },
      {
        q: 'Can screen readers read small caps text?',
        a: 'Poorly. These are phonetic letters, so a screen reader may read each one by name, such as "Latin letter small capital E", or try to pronounce it as a sound. Others skip it. Keep a name or anything people must hear in plain letters.',
      },
      {
        q: 'Why do some people see boxes?',
        a: 'Their device or app has no font with these characters. Most are widely supported, but ꜰ and ꜱ are newer and some older systems show a box for them.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The letters are swapped in your browser. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Small capitals that work in plain text',
    paragraphs: [
      'In typesetting, small caps are capital letters drawn at the height of small letters. Word processors fake them with a font setting, which disappears the moment you paste the text into a bio or a chat. This tool uses a different source: Unicode, the standard list of characters, includes small capital letters made for phonetic alphabets, where ʀ, ɢ and ɴ each stand for a different sound. Swap each letter for its small capital and the look survives any paste.',
      'Type "Hello" and you get ʜᴇʟʟᴏ. Type "HELLO" and you get the same, because there is only one small capital per letter. Most of these characters come from the phonetic blocks of Unicode. Two, ꜰ and ꜱ, were added later in the Latin Extended-D block. There is no small capital X anywhere in Unicode, so x stays as an ordinary small x, which looks close enough at small sizes. There is also no true small capital Q; the usual stand-in is ǫ, an o with an ogonek, and the tool uses that.',
      'Small caps are easier to read than script or fraktur, but they share the costs of every fancy text style. Search does not find the word, because the characters differ. Spell checkers flag every word. Screen readers may read each letter by its Unicode name or try to sound it out as a phonetic symbol, so a listener may hear something odd or nothing at all. Use small caps for a short tagline and keep names, links and details in plain letters.',
      'Display support is good on current systems, because phonetic letters have been in common fonts for years. The two newer letters, ꜰ and ꜱ, are the ones most likely to show as boxes on an older device. Look at the result on a second device before you post it widely.',
      'The limits come from Unicode. Only A to Z and a to z change; capitals and small letters give the same result, x stays plain and q is a stand-in. Digits, punctuation, accented letters, emoji and other alphabets stay as typed. Text longer than 100,000 characters is refused so the page stays responsive. To undo small caps, paste the text into Fancy Text to Plain Text, which returns it in lower case.',
    ],
  },
};

export default copy;
