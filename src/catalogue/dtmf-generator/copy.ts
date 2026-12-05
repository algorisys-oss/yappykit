import type { ToolCopy } from '../types';

/** DTMF Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'DTMF Tone Generator: Phone Keypad Tones for Any Number | YappyKit',
  seoDescription:
    'Type a phone number and hear its DTMF keypad tones, see each key\'s two frequencies, and save the sequence as a WAV file. Letters dial like a phone keypad.',
  heroTitle: 'DTMF Generator',
  heroNote:
    'Type a phone number or press the keypad to hear the dual tones a phone sends for each key. Each key\'s two frequencies are listed, and the whole number saves as a WAV.',
  content: {
    howItWorks: [
      'DTMF stands for dual-tone multi-frequency. Every key on a phone keypad sends two tones at once: one for its row and one for its column. The 5 key, for example, sends 770 Hz and 1,336 Hz together.',
      'The page turns what you type into keys. Spaces, dashes, brackets and plus signs are skipped, and letters dial their keypad digit, so 1-800-FLOWERS dials 1 800 356 9377.',
      'Each key plays for 120 ms with an 80 ms gap, booked at exact times on the audio clock. The WAV file is rendered from the same schedule.',
    ],
    steps: [
      'Type a number in the Phone number box, or press the keypad buttons.',
      'Check the list of keys and their two frequencies.',
      'Set the volume low and press Play to hear the sequence.',
      'Press Download WAV to save it as a file.',
    ],
    tips: [
      'Use the * and # keys for menu codes such as *21#.',
      'Paste a number straight from a contact card; the formatting is ignored.',
      'Open The full frequency table to see all sixteen keys, including A to D.',
      'Holding a phone to the speaker can dial over a line that still accepts tones, but many modern systems ignore tones that arrive as sound.',
    ],
    faqs: [
      {
        q: 'What are the DTMF frequencies?',
        a: 'The rows are 697, 770, 852 and 941 Hz. The columns are 1,209, 1,336, 1,477 and 1,633 Hz. Each key sends its row tone and its column tone together, as set out in ITU-T recommendation Q.23.',
      },
      {
        q: 'Why two tones and not one?',
        a: 'A single tone could easily appear in speech or music and dial by accident. A pair from two separate groups, chosen so none is a harmonic of another, is very unlikely to happen by chance.',
      },
      {
        q: 'What are the A, B, C and D keys?',
        a: 'They are part of the standard but are missing from ordinary phones. They were used on military phones to set call priority and still appear in some radio and control systems. On this page a typed letter dials its phone digit, so use the table to see their tones.',
      },
      {
        q: 'How long is each tone?',
        a: '120 ms of tone and 80 ms of silence per key. Receivers generally need at least 40 ms of each, so this is comfortably inside what equipment expects and slow enough to hear each key.',
      },
    ],
  },
  article: {
    heading: 'What your phone is saying when you press a key',
    paragraphs: [
      'Before smartphones and apps, every phone menu worked by listening. When you pressed 1 for sales, the phone sent two tones down the line together, and a box at the other end heard them and knew which key you pressed. That system is DTMF, introduced in the United States in the 1960s as Touch-Tone, and it still runs voicemail menus, door entry systems and conference call PINs today.',
      'The keypad is a grid. Each row has a low tone and each column has a high tone. Press 1 and you send 697 Hz from the first row and 1,209 Hz from the first column. Press 9 and you send 852 Hz and 1,477 Hz. Type 1 800 555 0199 here and the list shows all eleven keys with their pairs; the 0 key is 941 Hz and 1,336 Hz, because it sits in the bottom row under 8.',
      'Letters work the way they do on a phone. 2 carries ABC, 3 carries DEF, and so on up to 9 with WXYZ, so typing 1-800-FLOWERS produces 18003569377. Characters that are not on a keypad, such as an exclamation mark, are listed as skipped instead of being silently dropped, so you can see exactly what will be dialled.',
      'The WAV download is handy for testing. A developer building a phone menu can feed the file into it to check that each key is recognised. A teacher can open it in the Audio Spectrogram tool here and show the class two bright lines for every key press, one low and one high, stepping across the picture.',
      'There are limits. Many mobile networks and internet phone services now send key presses as data rather than as sound, so playing these tones into a microphone may do nothing on a call. The tones are clean digital sine waves, so a strict receiver that expects the level differences of a real phone line may treat them a little differently. And this page does not dial anything itself: it only makes the sound.',
    ],
  },
};

export default copy;
