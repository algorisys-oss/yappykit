import type { ToolCopy } from '../types';

/** Extract PDF Images: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Images from a PDF at Full Resolution | YappyKit',
  seoDescription:
    'Save every picture inside a PDF as its own file: JPEGs exactly as stored, others as lossless PNG, all in one ZIP. The PDF never leaves your device.',
  heroTitle: 'Extract PDF Images',
  heroNote:
    'Get the original pictures out of a PDF, at the resolution they were stored, rather than screenshots of its pages. Nothing is uploaded.',
  content: {
    howItWorks: [
      'A PDF keeps each picture as its own object, separate from the text. This tool finds every picture used on each page, including pictures inside reusable drawings, and saves each one once, however many times it is drawn.',
      'A JPEG inside a PDF is a complete JPEG file. It is saved exactly as stored, byte for byte, so there is no loss and no change in size. JPEG 2000 pictures are saved as stored too, as .jp2 files.',
      'Other pictures are kept as raw pixels with no file format around them. Those are decoded and written as PNG, which is lossless, so the pixels are exactly the ones in the PDF. A transparency mask stored with a picture becomes the PNG\'s transparency. The PDF is read in a background worker on your device.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste it.',
      'Read the list: each picture with its page, its size in pixels and whether it is stored or decoded.',
      'Press Download all (.zip) to save every picture, or Download beside one to save just that one.',
    ],
    tips: [
      'The size shown is the picture\'s own resolution, which can be much higher or lower than it looks on the page.',
      'A scanned PDF usually holds one picture per page: the scan itself.',
      'To save a whole page as it looks, text and all, use PDF to Images instead.',
      'A picture drawn on ten pages is saved once and named for the first page that uses it.',
    ],
    faqs: [
      {
        q: 'Why is a picture missing from the list?',
        a: 'Logos and charts are often drawn as lines and shapes, not stored as pictures, so there is no picture to save. Use PDF to Images to capture them. Small pictures written straight into the page\'s drawing commands (inline images) are also not listed.',
      },
      {
        q: 'Why are some pictures PNG when the PDF had a photo?',
        a: 'Only JPEG and JPEG 2000 pictures are stored in a PDF as image files. Everything else is stored as raw pixels, so it has to be written as a file, and PNG keeps every pixel unchanged.',
      },
      {
        q: 'Why were some pictures skipped?',
        a: 'Black and white scans compressed as JBIG2 or CCITT fax need a decoder this tool does not have. Pictures in Lab colour or made of several named inks cannot be turned into screen colours honestly without the printer\'s colour data. The list says which pictures were skipped and why.',
      },
      {
        q: 'Does it work on a password-protected PDF?',
        a: 'No. Every picture in an encrypted PDF is scrambled. Remove the password with PDF Password first, then extract the pictures.',
      },
    ],
  },
  article: {
    heading: 'Recovering the original photos from a 30-page brochure',
    paragraphs: [
      'A marketing team has a 30-page product brochure as a PDF, 18 MB, and has lost the folder of photos used to make it. They need the product shots for a website. A screenshot of a page gives only the size the page happens to be drawn at, with text and borders on top. The pictures inside the PDF are usually far better: often the full camera files the designer placed.',
      'Choose the PDF. The tool walks through each page\'s list of resources and finds 41 pictures. The cover photo is used on page 1 and again small on page 30, but it is listed once, named for page 1, because it is one object in the file. Most photos are JPEGs, and each is saved byte for byte: the cover comes out as a 3600 by 2400 JPEG of 2.1 MB, exactly the file the designer placed.',
      'A few pictures are product cut-outs with transparent backgrounds. The designer\'s tool stored them as raw pixels with a separate transparency mask. They are decoded and written as PNG with the mask as the transparency, so the cut-outs stay cut out. One picture stored in print colours (CMYK) as raw pixels comes out converted to screen colours, and its note says the colours may be slightly off without the printer\'s colour profile.',
      'Press Download all (.zip). The 41 files arrive in one ZIP, named like brochure-p7-2.jpg, meaning the second picture first used on page 7. The list on the page shows each one\'s pixel size, so the team can see at once which shots are big enough for a full-width web banner and which were only ever thumbnails.',
      'There are limits. Pictures used only in annotations, form fields or patterns are not found, and inline images written into a page\'s drawing commands are not listed. A JPEG whose transparency is stored separately comes out without it, and the note says so. JBIG2 and CCITT black and white scans, Lab colour and multi-ink pictures are skipped with the reason. Encrypted PDFs cannot be read until the password is removed.',
    ],
  },
};

export default copy;
