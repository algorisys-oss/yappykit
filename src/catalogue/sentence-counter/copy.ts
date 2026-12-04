import type { ToolCopy } from '../types';

/** Sentence Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Sentence Counter: Count Sentences and Find Long Ones | YappyKit',
  seoDescription:
    'Count the sentences in any text, see the average sentence length, and find every sentence over 20, 25 or 30 words so you know which ones to split.',
  heroTitle: 'Sentence Counter',
  heroNote:
    'Paste your text to count its sentences. The page also finds the sentences that run too long, which an average on its own would hide.',
  content: {
    howItWorks: [
      'A sentence ends at a full stop, question mark, exclamation mark or ellipsis that is followed by a space or the end of the text. A closing quote or bracket stays with its sentence.',
      'Some full stops do not end a sentence. A stop after a title such as Dr., Mrs. or Prof., after e.g. or i.e., or after a single capital initial such as the J. in J. K. Rowling is skipped, and so is any stop followed by a word in lower case.',
      'A decimal point, as in 3.14, is never a sentence end, because no space follows it. Open "See where each sentence was split" to check every split for yourself.',
    ],
    steps: [
      'Paste or type your text into the box.',
      'Read the sentence count at the top, and the average length under the box.',
      'Choose where a sentence counts as long: 20, 25 or 30 words.',
      'Every sentence over that length is listed with its place in the text, so you can find it and split it.',
    ],
    tips: [
      'Look at the longest sentence, not only the average. One 50-word sentence among short ones gives a fine average and still loses readers.',
      'A long sentence usually splits at its "and", "because" or "which". Each of those often starts a sentence of its own.',
      'Instructions read best short. Simplified Technical English caps a sentence that tells someone what to do at 20 words.',
      'Paragraph lengths matter too. The Paragraph Counter shows words and sentences for each paragraph.',
    ],
    faqs: [
      {
        q: 'How long should a sentence be?',
        a: 'There is no single rule, but plain-language guides put the line at about 20 to 25 words. ASD-STE100, the Simplified Technical English standard used for aircraft manuals, allows at most 20 words in a sentence that gives an instruction and 25 in one that describes. An average of 15 to 20 words reads easily for most adults.',
      },
      {
        q: 'Does "Dr. Smith" count as two sentences?',
        a: 'No. A full stop after a common title such as Mr., Mrs., Ms., Dr., Prof. or St. does not end a sentence here, and neither does one after a single capital initial. Many simple counters split there and count too many sentences.',
      },
      {
        q: 'What about headings and bullet points?',
        a: 'A heading or list item with no full stop is joined to the sentence after it, because nothing marks where it ends. For an accurate count, add a full stop to each item or count the body text without the headings.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. The sentences are found by this page, in your browser. Your text stays on your device.',
      },
    ],
  },
  article: {
    heading: 'Three sentences, an average of 23 words, and one sentence nobody will finish',
    paragraphs: [
      'The example is a notice a clinic might send to patients. Load it and the count reads 3 sentences. The first, "Dr. Rao will see patients from 9 a.m. on Monday.", shows the splitting rules at work. It has three full stops before the last one, and none of them ends the sentence. The stop after "Dr" follows a title, the stops in "a.m." are followed by a lower-case letter or sit inside the word, and only the stop after "Monday" comes before a capital letter that starts something new. A counter that splits at every full stop followed by a space would report more sentences than the notice has.',
      'Now read the figures under the box. The average is 22.7 words per sentence, which sounds acceptable for most writing. The longest sentence is 53 words, and with the limit set to 25 words, it is listed in full as sentence 2. That one sentence holds three separate facts: where the clinic is, that the lift is out, and what to do instead. A patient who cannot climb stairs needs the last of those, and it is buried after 30 words of setup. This is why the page shows the longest sentence and the list of long ones, and not only an average. The average of a 53-word sentence and two short ones looks normal.',
      'Splitting it is mostly a matter of finding the joints. The sentence turns at "and because" and again at "where". Rewritten as "The clinic is on the second floor. The lift in the east wing is being replaced this month. If you cannot use the stairs, come in through the car park entrance on Mill Lane. A member of staff will meet you there and take you up in the goods lift.", the notice becomes 6 sentences. The longest is now 16 words and the average is 10.8. Nothing was cut; the facts are the same, in the order a patient needs them.',
      'The length limit you choose depends on the writing. For instructions, 20 words is a good ceiling: Simplified Technical English, the standard written for aircraft maintenance manuals, sets exactly that for a sentence that tells someone what to do, and 25 for a sentence that describes. For general writing, 25 is a common choice. For fiction or academic prose, 30 flags only the sentences that really run on. The setting changes only which sentences are listed; the count at the top stays the same.',
      'The sentence rules have limits. The list of titles is short and English: Mr, Mrs, Ms, Dr, Prof, Sr, Jr, St, vs, e.g., i.e. and Fig. Other abbreviations, such as "etc." or "approx.", end a sentence when a capital letter follows them, which is right at the end of a sentence and wrong in the middle of one. A single capital letter before a full stop is read as an initial, so "Take plan B. Then wait." counts as one sentence. Headings and list items without a full stop join the next sentence. When a number looks wrong, open the list of splits under the box: it shows exactly where each sentence was cut.',
    ],
  },
};

export default copy;
