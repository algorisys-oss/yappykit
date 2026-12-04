import type { ToolCopy } from '../types';

/** Caption Formatter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Caption Formatter: Keep Line Breaks on Instagram and LinkedIn | YappyKit',
  seoDescription:
    'Format a caption so its blank lines survive on Instagram and LinkedIn: lines trimmed, gaps held open with an invisible character, and hashtags gathered at the end.',
  heroTitle: 'Caption Formatter',
  heroNote:
    'Paste a caption. Spaces at the ends of lines are trimmed, each blank line gets an invisible character so the app cannot drop it, and hashtags move into one block at the end.',
  content: {
    howItWorks: [
      'Every line is trimmed, because a space at the end of a line is a common reason a line break disappears after posting. Runs of blank lines become one, and blank lines at the start and end are removed.',
      'Each remaining blank line gets one character so it is no longer empty. By default that is U+2800, the Braille pattern blank, which draws nothing and is not removed as whitespace. A dot is the visible alternative.',
      'With Move hashtags to the end on, lines made only of hashtags, and hashtags at the end of a line, move into one block after a blank line. A tag in the middle of a sentence stays, so the sentence still reads, and a tag already in the text is not repeated.',
      'Formatting runs in your browser as you type. Nothing is uploaded.',
    ],
    steps: [
      'Paste your caption into the top box, with blank lines where you want gaps.',
      'Choose what holds each blank line open: an invisible character, a dot, or nothing.',
      'Leave Move hashtags to the end on, or turn it off to keep them where they are.',
      'Press Copy result and paste it into the app.',
    ],
    tips: [
      'Write the caption in a notes app, format it here, then paste it. Typing the gaps inside the app is where they tend to get lost.',
      'Running a caption through twice changes nothing, so it is safe to format a caption you formatted before.',
      'Choose the dot if your audience uses screen readers a lot; it is visible, but every reader knows what it is.',
    ],
    faqs: [
      {
        q: 'Why does Instagram remove my line breaks?',
        a: 'Instagram has dropped empty lines from captions at times, depending on the app version and where the caption was typed, and a space at the end of a line can make it drop the break after it. A line holding one character is not empty, so it stays.',
      },
      {
        q: 'What is the invisible character?',
        a: 'U+2800 BRAILLE PATTERN BLANK. It is a real character that shows as empty space. Apps strip spaces and some zero-width characters from the ends of lines, but they keep this one, which is why it holds the gap.',
      },
      {
        q: 'Do screen readers read the invisible character?',
        a: 'Screen readers differ. Some skip it, and some may announce it as a Braille character. If that matters to your audience, choose the dot instead.',
      },
      {
        q: 'Does this work for LinkedIn, Facebook and TikTok too?',
        a: 'Yes. The result is plain text that any app accepts. Trimmed lines and filled blank lines help wherever an app collapses empty lines.',
      },
    ],
  },
  article: {
    heading: 'Why caption line breaks disappear, and how to keep them',
    paragraphs: [
      'You write a caption with short paragraphs and a gap between each, paste it into the app, and the post goes up as one block. Apps do this for a few reasons. Some collapse empty lines when they save a caption. Some treat a line that ends in a space as if the line carried on. The fix that works across apps is to make sure no line in the caption is really empty, and that no line ends in a space.',
      'Here is a worked example. Paste a caption whose first line is "New menu is live!" with three spaces after it, then two blank lines, then "Try the lemon tart #dessert #bakery", a blank line, a line holding only "#lisbon #food", another blank line, and "Open 8am to 6pm." The result has three short paragraphs, "New menu is live!", "Try the lemon tart" and "Open 8am to 6pm.", followed by one block of tags: #dessert #bakery #lisbon #food. The note under the result reads "3 blank lines kept, 4 hashtags moved to the end." The trailing spaces are gone, the double blank line became one, and each blank line holds an invisible character.',
      'The invisible character is U+2800, the Braille pattern blank. It is a real character in Unicode that happens to draw nothing, so an app that removes empty lines sees a line with something on it and keeps it. Spaces do not work, because apps trim them, and the zero-width space is removed by some apps for the same reason. If you prefer something visible, the dot is the traditional workaround, and Nothing keeps plain blank lines for apps that already handle them.',
      'Moving hashtags to the end keeps the caption readable. Lines made only of hashtags, and a run of hashtags at the end of a line, are gathered into one block after a blank line. A hashtag in the middle of a sentence, as in "I love #coffee after a swim", stays where it is, because removing it would break the sentence. A tag that already appears in the text is not added again, and repeats in the block are dropped, since networks treat #Food and #food as one tag.',
      'There are limits. Apps change how they handle captions without notice, so no formatting can be guaranteed to survive every future version; check the post after publishing. Some screen readers may announce the invisible character, so the dot is the more accessible choice for some audiences. The tool does not shorten a caption to fit a limit; use the Social Character Counter for that. Text over 500,000 characters is refused so the page stays responsive.',
    ],
  },
};

export default copy;
