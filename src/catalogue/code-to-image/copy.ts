import type { ToolCopy } from '../types';

/** Code to Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Code to Image: Turn a Code Snippet Into a Picture | YappyKit',
  seoDescription:
    'Turn a code snippet into a clean picture with syntax colours, a window bar, padding and a background. Download SVG or PNG. The code never leaves your browser.',
  heroTitle: 'Code to Image',
  heroNote:
    'Paste a snippet, pick a language and colours, and download a picture of it for a slide, a post or the docs. SVG stays sharp; PNG pastes anywhere.',
  content: {
    howItWorks: [
      'The code is coloured by a small set of patterns per language: comments, strings, numbers, keywords, function names and types. It colours what a reader expects; it does not check that the code is valid.',
      'The picture is built as SVG: a window with an optional bar, your code in 14-pixel monospace type, and padding around it on a colour or a transparent ground. Each line is pinned to its column width, so columns line up in whichever monospace font draws it.',
      'The PNG is that same SVG drawn at a whole number of pixels per unit, at least two, so it is sharp on high-density screens. All of it happens on this page.',
    ],
    steps: [
      'Paste or type your code in the Code box.',
      'Pick the language, and a file name for the title bar if you want one.',
      'Choose the colours, the window bar, the space around it and the background.',
      'Press Download SVG or Download PNG.',
    ],
    tips: [
      'Trim the snippet to the lines that make your point. Ten to twenty lines read well on a slide.',
      'Tabs become four spaces, so mixed indentation still lines up.',
      'Turn off line numbers for a short snippet; keep them when you will refer to a line in the talk.',
    ],
    faqs: [
      {
        q: 'Which languages are coloured?',
        a: 'JavaScript, TypeScript, Python, HTML, CSS, JSON, SQL, shell, Go, Rust and Java. Plain text is shown in one colour. Other languages often look fine under the nearest relative, such as Java for C#.',
      },
      {
        q: 'Is my code sent anywhere?',
        a: 'No. The colouring, the SVG and the PNG are all made by this page in your browser. Nothing is uploaded.',
      },
      {
        q: 'Why is there a limit on the length?',
        a: 'A picture of code is for a snippet. Past 300 lines or 200 characters on a line, the text is too small to read at any normal size, and the PNG grows past what a browser will draw. The page says which limit you hit.',
      },
      {
        q: 'Should I use SVG or PNG?',
        a: 'SVG for slides, documents and web pages that accept it: it stays sharp at any zoom and is small. PNG for chat apps and social posts, which do not take SVG.',
      },
    ],
  },
  article: {
    heading: 'A readable code picture for a conference slide',
    paragraphs: [
      'Code on a slide is hard to get right. A screenshot of the editor brings along its sidebar, tabs and squiggly lines, and pasted text loses its colours or wraps at the wrong place. A picture made for the purpose has only the code, coloured, with space around it.',
      'Paste the five-line greet function shown when the page opens. With line numbers on, medium padding and the three-dot bar, the SVG is 683 by 277 units. The code sits in 14-pixel type with 21 pixels per line, each column 8.4 pixels wide. The PNG is drawn at two pixels per unit, so it is 1366 by 554 pixels and stays crisp on a high-density projector. A one-line snippet is smaller, so its PNG is drawn at more pixels per unit to stay near a thousand pixels wide.',
      'For a dark room, the Night or Ink colours keep the slide from glaring. For a printed handout or a light slide, Paper or Sand print cleanly. Type greet.js into the file name and it appears in the bar, and the download is named greet-js.png, which is easier to find later than code.png.',
      'Choose Transparent for the background when the slide has its own colour or picture; the window and its shadow then sit on it directly. A colour background suits a social post, where the picture needs its own edges.',
      'The limits are worth knowing. The colouring is a set of patterns, not a compiler, so unusual syntax such as a regular expression literal or code inside a template string may be coloured as plain text or as one string. The font is the monospace font on the computer that shows the SVG, so it can look a little different elsewhere, though columns stay aligned. Lines are never wrapped for you. The tool takes up to 300 lines, 200 characters a line and 20,000 characters in all.',
    ],
  },
};

export default copy;
