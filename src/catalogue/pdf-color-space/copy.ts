import type { ToolCopy } from '../types';

/** PDF Colour Space Checker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Color Space Checker: Is My PDF CMYK or RGB? | YappyKit',
  seoDescription:
    'Check whether a PDF is CMYK or RGB before you send it to print. See the colour spaces on every page and every image, read on your device with no upload.',
  heroTitle: 'PDF Color Space Checker',
  heroNote:
    'Choose a PDF to see whether it uses CMYK, RGB, grey or spot colours, page by page and image by image. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'Every colour in a PDF is set in a named colour space. This tool reads each page’s drawing instructions in a background worker and notes every colour space they use. The shorthand operators count too: rg sets DeviceRGB, k sets DeviceCMYK and g sets DeviceGray.',
      'Named colour spaces are looked up in the page’s resources. Images drawn on the page, shadings, inline images, reusable drawings (form XObjects) and the appearances of annotations such as form fields are all followed, because they all print.',
      'Each image is listed with its pixel size, its colour space, its bits per component and the pages it appears on. An ICC-based space shows its channel count: 1 is grey, 3 is RGB and 4 is CMYK.',
      'The answer at the top sums it up. Spot colours (Separation and DeviceN) print as their own inks, so they count with CMYK. Lab has to be converted for press like RGB does, so it counts with RGB.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the answer at the top: CMYK only, contains RGB, mixed, grey or spot only, or no colour set.',
      'Look at the page list to find which pages use RGB.',
      'Check the image list for RGB photos, which are the usual cause.',
    ],
    tips: [
      'Black text is often set as "0 0 0 rg", which is RGB black. A strict print shop may ask you to change it to CMYK black or to grey.',
      'Most design apps can export a print PDF with a CMYK or PDF/X preset. That converts RGB images for you, which is safer than converting them one at a time.',
      'An ICCBased space with 4 channels is CMYK with a profile attached. That is fine for most printers.',
      'A Separation colour named after a Pantone ink means the printer will run that ink as an extra plate. Check it is meant to be there.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded to check its colours?',
        a: 'No. The PDF is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'Why does my PDF say RGB when I designed it in CMYK?',
        a: 'Something in it was set in RGB. The usual causes are a placed photo that was never converted, text or a shape coloured in an RGB swatch, or an app that writes black text as RGB black. The page and image lists show where it is.',
      },
      {
        q: 'Are spot colours a problem?',
        a: 'Not for a printer who expects them. A Separation or DeviceN colour is printed with its own ink. If you did not mean to use one, ask your printer whether they will convert it to CMYK.',
      },
      {
        q: 'Does it check ink coverage or overprint?',
        a: 'No. It reads which colour spaces the file declares. It does not add up ink coverage, check overprint settings or read the output intent. A preflight tool in your print software does those.',
      },
    ],
  },
  article: {
    heading: 'What "is it CMYK?" means inside a PDF',
    paragraphs: [
      'A print shop asks for CMYK because a press prints cyan, magenta, yellow and black ink. A screen shows red, green and blue light. A PDF can hold both, and it says which one each colour uses. This tool reads that. For a typical brochure exported from a word processor, the answer is often "Contains RGB": the logo is a CMYK vector, but the cover photo is a DeviceRGB image and the body text is set with "0 0 0 rg", which is RGB black.',
      'The page list shows where each colour space is used. Page 1 might list DeviceCMYK and DeviceRGB, while page 2 lists only DeviceCMYK. The colours come from the drawing instructions themselves, not from the resource list a page carries. A page can name a colour space in its resources and never use it, so a resource list alone would give false alarms. Images, shadings, reusable drawings and form field appearances are followed into, because all of them print with the page.',
      'The image list gives the detail a designer needs to fix the file. A row such as "1200 × 800, ICCBased (3 channels, RGB), 8 bits, page 1" names the photo to convert. "ICCBased (4 channels, CMYK)" is a CMYK image with a profile attached, which most printers accept. "Indexed on DeviceRGB" is a palette image, often a GIF or a small PNG, whose palette is RGB. A Separation entry shows its ink name, such as PANTONE 286 C, so you can see at once whether a spot ink was intended.',
      'The verdict at the top follows plain rules. Any RGB or Lab colour gives "Contains RGB". RGB with CMYK gives "Mixed RGB and CMYK". CMYK with or without spot colours gives "CMYK only". A file with only grey and spot colours says so. A file that sets no colour at all, such as a blank page, gives "No colour set".',
      'The tool has limits. It reports what the file declares, not what a print shop’s RIP will do with it. It does not read the output intent, measure ink coverage or check overprint. It does not follow colours inside a pattern’s own drawing or inside the glyphs of a Type 3 font. A password-protected PDF cannot be read until the password is removed. For a final check before a big print run, ask your printer for their preflight report as well.',
    ],
  },
};

export default copy;
