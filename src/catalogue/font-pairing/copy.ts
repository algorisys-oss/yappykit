import type { ToolCopy } from '../types';

/** Font Pairing: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Font Pairing: Try Heading and Body Font Pairs | YappyKit',
  seoDescription:
    'Try heading and body font pairs with your own installed fonts, classic pairs and font files you open, on a live sample article. Copy the CSS when done.',
  heroTitle: 'Font Pairing',
  heroNote:
    'Pick a heading font and a body font and see them together in a short article. Use fonts on your device, classic pairs, or font files you open, then copy the CSS.',
  content: {
    howItWorks: [
      'Every font here comes from your own device or a file you open. The page fetches no web fonts from any server, so what you see is what your device draws.',
      'The Classic fonts list holds fonts that ship with Windows, macOS or Microsoft Office. The page checks which of them are on this device by measuring sample text, and warns you when a chosen font is missing and a fallback is showing.',
      'In Chrome and Edge on a computer, List fonts on this device asks the browser for your installed font families. The browser asks your permission first, because a font list can identify a device. Elsewhere you can open font files instead.',
      'The CSS names each font, adds a generic fallback such as serif or sans-serif, and adds an @font-face rule for any font that came from a file.',
    ],
    steps: [
      'Choose a Heading font and a Body font, or press Try this pair on a classic pair.',
      'Set the heading and body weights, and type your own headline if you like.',
      'Optionally press List fonts on this device or Open font files to add more choices.',
      'Read the sample article, then press Copy CSS.',
    ],
    tips: [
      'Contrast helps a pair: a serif heading over a sans-serif body, or the reverse, reads as a deliberate choice.',
      'Judge the body font at reading length. A face that looks fine in one line can tire the eye over three paragraphs.',
      'A font installed on your computer may be missing on your readers\' phones. The CSS fallback is what they will see.',
      'Bold weights in a heading font only look right if the font has a bold. Otherwise the browser fakes one by thickening the strokes.',
    ],
    faqs: [
      {
        q: 'Why does the tool not offer Google Fonts?',
        a: 'Loading a web font means asking another company\'s server for it, which tells that server you visited. This tool fetches nothing. You can download a font file yourself and open it here.',
      },
      {
        q: 'What does "if installed" mean for the classic pairs?',
        a: 'Those fonts come with Windows, macOS or Microsoft Office, but not with every device. Where one is missing, the page shows the fallback and says so. Your website visitors would see the same fallback.',
      },
      {
        q: 'Why can I not list the fonts on my device?',
        a: 'Only Chrome and Edge on a computer let a page ask for the installed font list, and only with your permission. In other browsers, open font files or use the classic and browser lists.',
      },
      {
        q: 'Does the copied CSS include the font files?',
        a: 'No. For a font you opened from a file, the CSS has an @font-face rule that expects the file beside your stylesheet. You upload the file to your own site. This page sends it nowhere.',
      },
    ],
  },
  article: {
    heading: 'Choosing a pair for a small business website',
    paragraphs: [
      'A bakery wants a simple site: a big headline, opening hours, and a few paragraphs about the bread. Start with a classic pair. Press Try this pair next to Georgia and Verdana. The headline is now in Georgia at bold, the body in Verdana at regular. Both were drawn by Matthew Carter for reading on screens, and both ship with Windows and macOS, so most visitors on a computer see exactly this. The CSS block updates at once and reads font-family: "Georgia", serif for the headings.',
      'Now try a contrast in weight. Set the heading weight to Black (900) and you may see the headline get only a little bolder, or get thick in a smudged way. That happens when a font has no black weight and the browser fakes one. Go back to Bold (700). Small details like this are why trying fonts in a real article beats picking them from a list of names.',
      'Next, compare with something warmer. Choose Baskerville for the heading and Avenir Next for the body. On a Mac both are installed and the pair feels classic and calm. On Windows the page will warn that these fonts do not seem to be on the device, and the sample switches to the fallbacks in the CSS. That warning is the same thing your visitors on Windows would see, which is a good reason to choose fonts by checking them on the devices your customers use.',
      'If the bakery has a brand font, open its file with Open font files. It appears in both lists under Fonts you opened and is selected as the heading. The copied CSS now starts with an @font-face rule pointing at the file name, followed by the heading and body rules. Put the font file on the website next to the stylesheet and the pair works for every visitor, not only for you.',
      'The tool has limits. It cannot fetch web fonts, so it cannot show a font you do not have. Its installed-font check measures text, which is reliable but can miss a font that has exactly the same widths as the fallback. Listing every installed font only works in Chrome and Edge on a computer. The sample shows the pair on your device and your screen; the real test is still the live site on a few phones.',
    ],
  },
};

export default copy;
