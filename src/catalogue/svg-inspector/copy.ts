import type { ToolCopy } from '../types';

/** SVG Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SVG Inspector: Colours, Fonts, IDs and Scripts | YappyKit',
  seoDescription:
    'See what is inside an SVG: size and viewBox, elements, ids, colours with swatches, fonts, embedded images, scripts, and what takes up the file size.',
  heroTitle: 'SVG Inspector',
  heroNote:
    'Open or paste an SVG to see what it is made of: its size, every colour and font it names, its ids and images, anything active inside it, and where the bytes go.',
  content: {
    howItWorks: [
      'The file is read as text and parsed into a plain tree in a background worker. Nothing from the file is ever placed in the page as markup, so its scripts cannot run here.',
      'The inspector walks every element once. It counts element types, collects ids, reads colours from fill, stroke and stop-color attributes and from styles, lists font-family names, and measures embedded images by decoding their data: URIs.',
      'It flags anything that would run or load when the SVG is pasted into a web page: <script> elements, event handlers such as onload, javascript: links, <foreignObject> with HTML inside, and references to files on other servers.',
      'The size breakdown splits the file into embedded images, path data, styles, editor metadata, comments, whitespace and the remaining markup, so you can see what is worth removing.',
    ],
    steps: [
      'Choose an SVG file, drop one on the page, or paste SVG code and press Use pasted code.',
      'Read the summary: file size, width and height, viewBox, title and element count.',
      'Check the Scripts and external references box before you use the file inline in a page.',
      'Look at What takes the space, then use the SVG Optimizer if editor metadata or comments are a large share.',
    ],
    tips: [
      'A colour listed many times is a good candidate for a CSS variable or currentColor, so one change recolours the whole icon.',
      'Fonts named in an SVG only work on devices that have them. For a logo, convert text to outlines in your editor.',
      'An embedded PNG inside an SVG is not a vector. If it is most of the file size, the SVG will blur when scaled.',
      'Duplicate-looking ids such as path1, path2 and so on usually come from an editor and are safe to leave.',
    ],
    faqs: [
      {
        q: 'Can an SVG file be dangerous?',
        a: 'An SVG can contain JavaScript and event handlers. They do nothing when the file is shown as an image, but they run if the SVG is pasted into a page as inline markup or opened directly in a browser tab. This inspector lists them so you can decide.',
      },
      {
        q: 'Does the inspector run the scripts it finds?',
        a: 'No. The file is parsed as text into plain data, and the thumbnail is drawn as an image, which never runs scripts. Nothing is uploaded either.',
      },
      {
        q: 'Why are some colours shown without a swatch?',
        a: 'A swatch is drawn only when the browser recognises the value as a colour. A misspelt colour name gets no swatch, which is also a hint that it draws as black or not at all.',
      },
      {
        q: 'What counts as an external reference?',
        a: 'Any href or CSS url() that points outside the file, such as https://example.com/photo.jpg or another SVG. References that start with # point inside the file and are not listed.',
      },
    ],
  },
  article: {
    heading: 'Auditing an icon set someone else made',
    paragraphs: [
      'Suppose you have been handed a folder of 40 icons for a web app and asked to wire them in. Before you paste any of them into your templates, open one here. A typical result for an icon exported from a drawing program reads: 6.2 KB, 24 × 24, viewBox 0 0 24 24, 9 elements. The size breakdown then says metadata and editor data is 3.9 KB, about 63% of the file, while path data is 1.1 KB. That one line tells you most of each icon is notes the editor left for itself.',
      'Next, look at the colours. If the list shows #1a1a1a ×4 and #ffffff ×1, the icon is hard-coded to near-black with a white detail. That matters if your app has a dark theme: the icon will not follow it. The usual fix is to replace the dark colour with currentColor, which makes the icon take the text colour of whatever it sits in. Seeing the exact values and how often each appears tells you how big that edit is.',
      'Then check the fonts and images. An icon should name no fonts at all. If the inspector lists "Helvetica Neue", the icon contains live text, which will draw in a different font on Windows or Android. An embedded image is another warning sign. An image/png of 40 KB inside a 24-pixel icon means someone pasted a bitmap, and it will look soft on high-density screens.',
      'The last check is the one that matters most for safety. If the Scripts and external references box lists an onload handler or a <script> element, do not paste that file inline into your page, where it would run with your site\'s permissions. As an <img> it is harmless, which is also how this page shows the thumbnail. An external reference, such as an image on another server, will not load in an <img> either, so an icon that depends on one will look broken.',
      'The inspector reads what the file says, not how it will look. It cannot tell whether two shapes overlap, whether a colour is hidden behind another, or how CSS from your own page would change an inline SVG. Colours set through classes in your site\'s stylesheet are not in the file, so they are not listed. Files over 30 MB of text are refused, and the id list stops at the first 300.',
    ],
  },
};

export default copy;
