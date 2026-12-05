import type { ToolCopy } from '../types';

/** SVG Optimizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SVG Optimizer: Make SVG Files Smaller Without Changes | YappyKit',
  seoDescription:
    'Shrink an SVG by removing editor data, comments and unused definitions, and rounding numbers safely. Compare before and after side by side. No upload.',
  heroTitle: 'SVG Optimizer',
  heroNote:
    'Open or paste an SVG and get a smaller file that draws the same picture. Both versions are shown side by side and compared pixel by pixel.',
  content: {
    howItWorks: [
      'The SVG is parsed in a background worker and cleaned in one pass. Comments, the XML declaration, <metadata>, and the private data that Inkscape, Illustrator, Sketch and Affinity leave behind are removed. Legal comments that start with <!--! are kept.',
      'Whitespace between tags is removed, except inside text, where it can change what you read. Empty groups and definitions that nothing points to are removed. Colours are written short, so #FFCC00 becomes #fc0 and rgb(255, 0, 0) becomes #f00. Path data is rewritten with the fewest characters.',
      'Numbers are rounded only as far as you allow. The default keeps enough decimals that no edge moves by more than a ten-thousandth of the drawing size. Coordinates inside gradients, patterns, masks, clip paths and scaled groups are never rounded, because there a small change in a number can be a large change on screen.',
      'Every step is chosen so it cannot change the picture. Where the optimiser cannot be sure, it leaves the file alone. A file with a script keeps all its definitions, because a script could look any of them up.',
    ],
    steps: [
      'Choose an SVG file, drop one on the page, or paste SVG code and press Use pasted code.',
      'Pick how much detail to keep. Invisible rounding is the default and suits almost every file.',
      'Check the before and after pictures and the pixel comparison under them.',
      'Press Download optimised SVG, or Copy code to paste it into your project.',
    ],
    tips: [
      'Run icons through here before you inline them in HTML. Every byte of an inline SVG is downloaded on every page that uses it.',
      'The <title> element is kept on purpose. Screen readers use it as the name of the image.',
      'If the file barely shrinks, look at it in the SVG Inspector. An embedded bitmap or long path data is not something clean-up can remove.',
      'Keep your original file. The optimised one has no editor layers, so it is for shipping, not for editing.',
    ],
    faqs: [
      {
        q: 'Will the optimised SVG look different?',
        a: 'It should not. Each step is lossless, and rounding stays below what can be seen at the default level. The page also draws both versions and compares them pixel by pixel, and tells you if any pixels differ visibly.',
      },
      {
        q: 'How is this different from SVGO?',
        a: 'SVGO is a mature tool with many more transformations, such as merging paths and converting shapes. This optimiser does fewer, safer steps and runs entirely in your browser with no install. For most exported icons the savings are close.',
      },
      {
        q: 'Why was my file not made much smaller?',
        a: 'Either it was already clean, or most of its size is path data or an embedded image. Clean-up removes what does not draw. It does not simplify the shapes themselves.',
      },
      {
        q: 'Does it remove the title and description?',
        a: 'No. The <title> and <desc> elements describe the image to screen readers, so they stay.',
      },
      {
        q: 'Is my file uploaded?',
        a: 'No. The file is read, optimised and compared in this browser tab. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Cutting a 9 KB icon to 2 KB, and proving nothing moved',
    paragraphs: [
      'Take a 24-pixel settings icon saved straight out of Inkscape. It weighs 9.1 KB. Open it here and the result line reads "9.1 KB → 2.0 KB", with 78% smaller under it. The list below says what went: one comment, the <metadata> block with its licence notes, 12 pieces of editor data such as inkscape:label and the sodipodi:namedview element, one unused gradient, and whitespace. Most of the saving came from the editor data, which no browser ever reads.',
      'The rounding is where people get nervous, so the page shows its work. The icon\'s viewBox is 24 units wide, so the default level keeps 3 decimal places. A coordinate written as 12.000000183 becomes 12, and 7.3333333 becomes 7.333. At 24 units across, the largest change is 0.0005 units, which is 0.002% of the width. Even drawn at 1,000 pixels wide, that is a fiftieth of a pixel. For a drawing 2,000 units wide, the same rule keeps fewer decimals, because a whole unit there is already tiny on screen.',
      'You do not have to take that on trust. Both versions are drawn side by side, and both are also drawn at 400 pixels into hidden canvases and compared pixel by pixel. For the settings icon the check reads "they match". If you choose Smallest file and the drawing has very fine detail, the check may report that a small share of pixels differ visibly. Then you can look at the two pictures and decide, or go back to a gentler level.',
      'Some things are left alone on purpose. Numbers inside gradients and clip paths can be fractions of a shape\'s size, where 0.5 means half, so rounding them to whole numbers would wreck the shape. Groups that scale their contents would magnify any rounding, so their contents keep every digit. Text keeps its spaces. An empty group with an id stays, because a stylesheet or script elsewhere might use it.',
      'The limits are honest ones. This is a careful optimiser, not an aggressive one, so a tool that merges paths or converts shapes to paths can sometimes save more. It does not simplify curves, so a traced photo with thousands of points stays large. Files that use entities from a DOCTYPE keep their DOCTYPE and any attribute that uses an entity is left as written. Files over 30 MB of text are refused. And some browsers will not let a page read back the pixels of a drawn SVG; there the page says so and you compare by eye.',
    ],
  },
};

export default copy;
