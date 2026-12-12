import type { ToolCopy } from '../types';

/** JavaScript Minifier: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "JavaScript Minifier: Minify JS Online with Terser | YappyKit",
  "seoDescription": "Minify JavaScript in your browser with Terser: comments and whitespace removed, dead code dropped and names shortened. See how much smaller it gets.",
  "heroTitle": "JavaScript minifier",
  "heroNote": "Paste JavaScript and get a minified copy, with comments and whitespace removed, dead code dropped and local names shortened. The note below the result shows how much smaller it is.",
  "content": {
    "howItWorks": [
      "The code is minified with Terser, the minifier used by most JavaScript build tools. It parses your code, so it understands it rather than just deleting spaces: unused code is dropped, constant expressions are worked out, and local variables get one-letter names.",
      "Shorten variable names is on by default. It only renames names that are local to a function, never globals or object properties, so the code still works with the rest of your page. Turn it off if you want output that is easier to read in a browser's developer tools.",
      "Keep licence comments keeps comments that start with /*! or contain @license or @preserve. Open-source licences usually require the notice to stay with the code, so this is on by default.",
      "If the code has a syntax error, the page shows the line and column instead of a result. Minifying runs in a background worker in your browser, and your code is not uploaded."
    ],
    "steps": [
      "Paste your JavaScript into the first box.",
      "Choose whether to shorten names and keep licence comments.",
      "Copy the minified code, or download it as a .min.js file.",
      "Check the size note to see how much you saved."
    ],
    "tips": [
      "Minify a copy and keep your original source. Minified code is hard to edit.",
      "Code that uses ES module import or export is detected and minified as a module.",
      "For a whole project, a build tool such as Vite or esbuild does this for you on every build.",
      "Large files take a moment; the result appears when the worker is done."
    ],
    "faqs": [
      {
        "q": "What does a JavaScript minifier do?",
        "a": "It makes the file smaller without changing what it does. Whitespace and comments are removed, unused code is dropped, and local names are shortened. Smaller files download and parse faster."
      },
      {
        "q": "Will minifying break my code?",
        "a": "Terser is used by millions of projects and is careful to keep behaviour the same. Code that depends on function names at run time, or that reads its own source, is the rare exception. Turning off name shortening avoids most such problems."
      },
      {
        "q": "Why does it say there is a syntax error?",
        "a": "Minifying needs to parse the code, so code that does not parse cannot be minified. The message gives the line and column of the problem. Code with TypeScript types or JSX needs to be compiled to plain JavaScript first."
      },
      {
        "q": "Is my code uploaded?",
        "a": "No. Minifying happens in your browser and the code never leaves your device."
      }
    ]
  },
  "article": {
    "heading": "What minifying JavaScript does, and how much it saves",
    "paragraphs": [
      "JavaScript is sent to the browser as text, and every byte has to be downloaded and parsed before the page can use it. Source code is written for people: it has indentation, comments, long descriptive names and blank lines. None of that matters to the browser, so removing it makes the file smaller and faster to load.",
      "The simplest minifiers only delete whitespace and comments. A proper minifier such as Terser goes further, because it parses the code into a syntax tree first. It can then shorten local names safely, remove code that can never run, join variable declarations, and replace expressions like 60 * 60 with 3600. Typical savings are 40 to 70 percent before compression.",
      "Minifying and compression work together. Servers usually send files compressed with gzip or Brotli, which shrinks repeated text very well. Minified code still compresses, so the two savings add up, though by less than either suggests alone. Measuring the compressed size of both versions is the honest way to see what a visitor actually downloads.",
      "Shortening names is where most of the extra saving comes from, and it is also where care is needed. Terser only renames variables it can prove are local, so global names and object properties stay as they are. Code that relies on a function's name at run time, such as some dependency injection systems, can be affected, which is why the option can be switched off.",
      "Licences are the other thing to keep. Many open-source licences, including MIT and BSD, require the copyright notice to stay with the code. By convention such comments start with /*! or include @license, and Terser keeps them when asked. Leave that option on when minifying code you did not write yourself. For a single script or a quick check, pasting it here is enough; for a site, let the build do it on every release."
    ]
  }
};

export default copy;
