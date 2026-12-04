import type { ToolCopy } from '../types';

/** Hashtag Formatter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Hashtag Formatter: Words to Clean #CamelCase Hashtags | YappyKit',
  seoDescription:
    'Turn a list of words or phrases into clean, unique hashtags in CamelCase, so screen readers and people read #SummerSale as two words. Repeats and symbols are removed.',
  heroTitle: 'Hashtag Formatter',
  heroNote:
    'Type or paste words and phrases, one per line or separated by commas. Each becomes a clean hashtag, in CamelCase so it reads as words, and each appears once.',
  content: {
    howItWorks: [
      'Each line or comma-separated item becomes one hashtag. Spaces and symbols are removed, an apostrophe is dropped so "don\'t" becomes Dont, and an existing # at the start is ignored.',
      'CamelCase capitalises the first letter of each word and leaves the rest as you typed it, so "iPhone tips" becomes #IPhoneTips and "NASA launch" stays #NASALaunch.',
      'Tags that differ only in case are repeats, because networks treat them as one tag. A tag with no letter at all, such as #2024, is skipped and named in the note, because networks do not link it.',
    ],
    steps: [
      'Type or paste your words or phrases into the top box, one per line or separated by commas.',
      'Choose A tag per line or comma, or A tag per word.',
      'Pick a style: CamelCase, lowercase, or as typed. Pick spaces or new lines between tags.',
      'Press Copy result and paste the tags into your post.',
    ],
    tips: [
      'Keep CamelCase for anything longer than one word. It costs no characters and makes the tag readable.',
      'Use A tag per word to turn a list of keywords, such as "travel food sunset", into separate tags in one go.',
      'Check a CamelCase tag for an unlucky reading before you post it. Capitals make the intended split clear, which is the point.',
    ],
    faqs: [
      {
        q: 'Why CamelCase?',
        a: 'A screen reader sees #summersale as one long word and may read it as nonsense or spell it out. #SummerSale gives it the word breaks, so it reads "summer sale". Sighted readers parse it faster too. Networks ignore case when they match tags, so it costs nothing.',
      },
      {
        q: 'Does CamelCase change which posts my tag joins?',
        a: 'No. #SummerSale and #summersale are the same tag on X, Instagram, TikTok, LinkedIn, Threads and Bluesky. The capitals only change how it reads.',
      },
      {
        q: 'What happens to accents and other scripts?',
        a: 'They are kept. "café crème" becomes #CaféCrème. Letters from any script work, and scripts without capital letters, such as Japanese, are left as they are.',
      },
      {
        q: 'Why was one of my items skipped?',
        a: 'It had no letters, only digits or symbols. A tag such as #2024 is not linked on most networks, so the tool leaves it out and names it in the note under the result.',
      },
    ],
  },
  article: {
    heading: 'Writing hashtags people and screen readers can read',
    paragraphs: [
      'A hashtag cannot contain a space, so a phrase has to be squashed into one word. Written in lower case, that word is hard to read: #summersale is fine, but #nowhiring can be read two ways, and a screen reader often reads the whole thing as one unfamiliar word. Writing each word with a capital, as #SummerSale or #NowHiring, fixes both problems. It is often called CamelCase, after the humps.',
      'Here is a worked example. Paste "summer sale, beach day" on the first line, "summer sale" on the second, "2024" on the third and "rock & roll" on the fourth. The result is three hashtags: #SummerSale #BeachDay #RockRoll. The note says one repeat was left out, the second "summer sale", and that "2024" was skipped because it has no letters. The ampersand in "rock & roll" was removed, because a hashtag ends at the first symbol, and a tag that stopped at #Rock would not be the tag you meant.',
      'The rules follow what the networks accept. A hashtag may hold letters from any script, digits and underscores. Everything else, including spaces, hyphens, full stops and emoji, ends the tag, so the tool removes them. Apostrophes are dropped rather than treated as a break, so "don\'t stop" becomes #DontStop rather than #DonTStop. Case does not matter when networks match tags, so #SummerSale and #summersale are one tag, and the tool keeps only the first. That is also why CamelCase is safe: it changes how the tag reads, not which posts it joins.',
      'There are two ways to split the input. A tag per line or comma suits a prepared list of phrases. A tag per word suits a quick list of single keywords, such as "travel food sunset", which becomes #Travel #Food #Sunset. The style can be CamelCase, all lowercase if a brand prefers it, or exactly as typed.',
      'The limits are simple. The tool formats tags; it does not suggest them, and it cannot tell you whether a tag is popular, restricted or already used by a campaign you would rather avoid. CamelCase capitalises only the first letter of each word and leaves the rest as typed, so "SUMMER sale" becomes #SUMMERSale; fix the input if that is not what you want. Text over 500,000 characters is refused so the page stays responsive.',
    ],
  },
};

export default copy;
