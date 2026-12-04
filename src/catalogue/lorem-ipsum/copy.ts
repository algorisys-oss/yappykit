import type { ToolCopy } from '../types';

/** Lorem Ipsum Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Lorem Ipsum Generator: Paragraphs, Sentences, Words | YappyKit',
  seoDescription:
    'Make lorem ipsum placeholder text as paragraphs, sentences, words or list items, in plain text or HTML, starting with the classic Lorem ipsum dolor sit amet line.',
  heroTitle: 'Lorem Ipsum Generator',
  heroNote:
    'Choose paragraphs, sentences, words or list items and how many you need. Copy it as plain text or as HTML ready to drop into a page.',
  content: {
    howItWorks: [
      'Lorem ipsum is scrambled Latin taken from a passage of Cicero\'s De finibus bonorum et malorum, written in 45 BC. Printers have used it as filler since at least the 1500s, and Letraset sheets and desktop publishing software made it the standard placeholder.',
      'This page draws words at random from the classic passage. Sentences are 6 to 14 words long, with a comma in the longer ones, and paragraphs have 4 to 7 sentences. Those ranges are close to real prose, so a layout wraps the way it will with real text.',
      'With the classic opening switched on, the text starts with "Lorem ipsum dolor sit amet, consectetur adipiscing elit." The text is made on this page and nothing is sent anywhere.',
    ],
    steps: [
      'Choose what to make: paragraphs, sentences, words or list items.',
      'Type how many you need.',
      'Choose plain text or HTML, and whether to start with the classic line.',
      'Press Copy, or Download to save it as a file. Press New text for a different draw.',
    ],
    tips: [
      'Use words when you need to fill a fixed-length field, such as a 60 character title, to see where it cuts off.',
      'List items are 2 to 6 words, short enough for menus, feature lists and table cells.',
      'HTML output wraps paragraphs in <p> and list items in a <ul>, so it can go straight into a template.',
      'Replace placeholder text before launch. Search engines and screen readers treat it as real content.',
    ],
    faqs: [
      {
        q: 'What does lorem ipsum mean?',
        a: 'Nothing, as written. It is a cut-up version of Latin from Cicero, with words split and dropped. "Lorem" is the end of "dolorem", meaning pain. The original passage is about pursuing pleasure and avoiding pain, but the placeholder version has no meaning.',
      },
      {
        q: 'Why use lorem ipsum instead of real text?',
        a: 'So people judge the layout and not the words. Readable sample text draws reviewers into editing the copy. Lorem ipsum has the rhythm of real text, with similar word lengths and spacing, without inviting anyone to read it.',
      },
      {
        q: 'How much text can I make at once?',
        a: 'Up to 100 paragraphs, 500 sentences, 5,000 words or 200 list items at a time. That covers any layout test; for more, generate twice.',
      },
      {
        q: 'Is the text random every time?',
        a: 'Yes. Each press of New text draws again. With the classic opening switched on, only the first line stays the same.',
      },
    ],
  },
  article: {
    heading: 'Filling a blog layout before the articles exist',
    paragraphs: [
      'A new blog template needs text long before any article is written. Picture a page with a title, a short summary, three paragraphs of body text and a list of related topics. Each part has a different job, and lorem ipsum can fill each one with the right shape of text.',
      'Start with the title. Choose Words, type 8, and switch off the classic line. You get eight random Latin words with a capital at the start, which is about the length of a real headline. Try 14 as well, because some titles will be long, and check that the heading wraps onto two lines without pushing the layout apart. Then choose Sentences and type 2 for the summary under the title. Two sentences of 6 to 14 words each is a typical length for a standfirst.',
      'For the body, choose Paragraphs, type 3, and pick HTML as the output. With the classic line on, the first paragraph opens with "Lorem ipsum dolor sit amet, consectetur adipiscing elit." and the rest is drawn at random. The output is three <p> elements, one per line, so it can be pasted straight into the template. Each paragraph has 4 to 7 sentences, so the paragraphs come out at different lengths, which is what real articles do and what a fixed sample text hides.',
      'Last, the related topics. Choose List items and type 5. With HTML output you get a <ul> with five <li> elements, each 2 to 6 words long. Short items show whether the list looks thin; press New text a few times to see a long item push onto two lines.',
      'Lorem ipsum has limits. Latin words are shorter on average than German or Finnish words, so a layout that works with this text can still break with real copy in another language. It has no long URLs or product codes, which are the strings most likely to overflow a narrow column. It says nothing about tone or reading level. And it must never reach a live page: test with real content before launch, and search the site for "lorem" as a final check.',
    ],
  },
};

export default copy;
