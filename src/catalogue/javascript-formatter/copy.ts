import type { ToolCopy } from '../types';

/** JavaScript Formatter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "JavaScript Formatter: Beautify JS Online with Prettier | YappyKit",
  "seoDescription": "Format messy or minified JavaScript with Prettier, in your browser. Choose 2 spaces, 4 spaces or tabs, semicolons and quotes. JSX works, comments are kept.",
  "heroTitle": "JavaScript formatter",
  "heroNote": "Paste JavaScript, including JSX, and get it back neatly formatted by Prettier. Choose the indent, semicolons and quote style. Your comments are kept and nothing is uploaded.",
  "content": {
    "howItWorks": [
      "The code is formatted with Prettier, the most widely used JavaScript formatter. It parses your code and prints it again from scratch in one consistent style, so the result is the same however the input was laid out.",
      "Lines are wrapped at 80 characters, objects and arrays are opened out when they do not fit on one line, and spacing around operators and brackets is made consistent. Comments stay where they were.",
      "Choose 2 spaces, 4 spaces or tabs for indentation, whether statements end with semicolons, and whether strings use single or double quotes. The result updates as you change them.",
      "The Babel parser is used, so modern syntax and JSX both work. If the code does not parse, the page shows the line and column of the error. Formatting runs in a background worker, and your code is not uploaded."
    ],
    "steps": [
      "Paste your JavaScript into the first box.",
      "Choose the indent, semicolons and quote style.",
      "Read or copy the formatted code from the second box.",
      "Download it as a .js file if you need to."
    ],
    "tips": [
      "Minified code becomes readable again, though shortened names stay short.",
      "Use the same settings as your project so the result fits in without changes.",
      "For TypeScript, paste plain JavaScript or remove the types first.",
      "If formatting fails, the error points to the line to fix."
    ],
    "faqs": [
      {
        "q": "How do I format JavaScript online?",
        "a": "Paste the code into the first box. It is formatted with Prettier as you type, and you can copy the result or download it. Choose indent, semicolons and quotes above the boxes."
      },
      {
        "q": "Does it keep my comments?",
        "a": "Yes. Prettier keeps comments and places them next to the code they were next to."
      },
      {
        "q": "Can it format JSX and React code?",
        "a": "Yes. The Babel parser handles JSX as well as current JavaScript syntax. TypeScript types are not supported here."
      },
      {
        "q": "Is my code uploaded?",
        "a": "No. Formatting happens in your browser and the code never leaves your device."
      }
    ]
  },
  "article": {
    "heading": "Why consistent formatting matters, and how Prettier does it",
    "paragraphs": [
      "Code is read far more often than it is written, and inconsistent formatting makes reading harder. Mixed indentation, lines that run off the screen and brackets in different places all make the reader stop and work out the structure. A formatter removes that work by printing every file in the same style.",
      "Prettier takes an unusual approach. Instead of adjusting the whitespace you wrote, it parses the code into a syntax tree, throws away the original layout and prints the tree again by its own rules. That is why the output is the same whether you start from tidy code, messy code or a single minified line, and why there are very few settings.",
      "The settings that remain are the ones teams genuinely disagree about. Two spaces or four, or tabs. Semicolons at the end of statements or not, which JavaScript allows either way. Single or double quotes for strings. Everything else, such as where lines break and how objects are opened out, follows from a line width of 80 characters.",
      "Formatting minified code is a common use. It makes a file readable enough to debug or study, with every statement on its own line and the nesting visible. It cannot bring back what minifying removed: comments are gone, and local names shortened to one letter stay that way. A source map, if the site provides one, is the way back to the original names.",
      "In a project, a formatter is usually run automatically, in the editor on save or as a check before code is committed. That keeps arguments about style out of code review. An online formatter is useful for the in-between cases: a snippet from a forum, a file from a project without a formatter, or a quick look at a minified script. Either way, the code itself does not change: only spacing, line breaks, quotes and semicolons do."
    ]
  }
};

export default copy;
