import type { ToolCopy } from '../types';

/** PDF Size Analyzer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Size Analyzer: See What Makes a PDF So Big | YappyKit',
  seoDescription:
    'Find out what takes the space in a PDF: images, fonts, page content or attachments. See the largest objects, read on your device with no upload.',
  heroTitle: 'PDF Size Analyzer',
  heroNote:
    'Choose a PDF to see where its bytes go: images, fonts, page content, attachments and the rest, with the largest objects listed. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'A PDF is a set of numbered objects, and the large ones are streams: images, font files, page drawings and attached files. This tool reads every object in a background worker and adds up the stream bytes by kind.',
      'Sizes are the bytes as stored in the file, so they are already compressed. A 2 MB figure for images means the images take 2 MB of this file, not 2 MB once decoded.',
      'Whatever is not a stream is counted as structure: dictionaries, cross-reference data and compressed object streams. It is the file size minus all stream bytes, so the kinds always add up to the exact file size.',
      'The ten largest streams are listed with their object number, their kind and a label, such as "Image 3000 × 2000, DCTDecode" or "Page 4 content".',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the breakdown to see which kind takes the most space.',
      'Look at the largest objects to find the one image or font behind it.',
      'To make the file smaller, open the PDF compressor linked on the page.',
    ],
    tips: [
      'If images take most of the space, the PDF compressor will help most. It re-renders the pages as images to reach the size you ask for.',
      'If fonts take most of the space, the file probably embeds whole fonts rather than subsets. Re-export it with font subsetting turned on.',
      'A large attachment is easy to miss, because it does not show on any page. The attachments line shows it.',
      'A scanned document is usually one large image per page, so its size grows with the page count and the scan resolution.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded to analyse it?',
        a: 'No. The PDF is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'What does "structure" mean?',
        a: 'Everything that is not a stream: the dictionaries that describe pages and fonts, the cross-reference data that lets a reader find objects, and object streams that pack small objects together. It is worked out as the file size minus the stream bytes.',
      },
      {
        q: 'Why is one image so much bigger than the others?',
        a: 'Look at its pixel size and filter. A 4000 × 3000 photo stored with FlateDecode instead of DCTDecode (JPEG) can be many times larger than the same photo as a JPEG.',
      },
      {
        q: 'Can this tool make the file smaller?',
        a: 'No, it only reads. The PDF compressor linked from the results makes a smaller copy.',
      },
    ],
  },
  article: {
    heading: 'Finding the one object that makes a PDF 40 MB',
    paragraphs: [
      'A 40 MB PDF is rarely 40 MB of everything. Usually one kind of object takes almost all of it. Open a typical product brochure here and the breakdown might read: images 38.2 MB, fonts 1.1 MB, page content 0.4 MB, structure 0.3 MB. That tells you at once that fonts and text are not the problem. The photos are.',
      'The list of largest objects then names them. A row such as "object 57, images, Image 6000 × 4000, FlateDecode, 31.5 MB" points at a single photo pasted in at full camera resolution and stored without JPEG compression. Replacing that one image fixes most of the file. A row such as "Font data: ABCDEF+NotoSansCJK" at several megabytes points at a large font, which is common for Chinese, Japanese and Korean text.',
      'The kinds are read from the file, not guessed. Images are image streams. Fonts are font files and the tables that go with them, such as ToUnicode maps and the glyph drawings of Type 3 fonts. Page content is each page’s drawing instructions and the reusable drawings they call. Attachments are files embedded in the PDF. XMP metadata is the document information written as XML. Anything else with a stream is counted as other streams, and all the rest is structure.',
      'The sizes are the bytes the file stores. They are what you would save by removing an object, which is the number that matters when an email bounces for being too big. If images are the problem, the PDF compressor linked from the results renders each page as an image at the quality that fits the size you ask for.',
      'The tool has limits. Objects packed inside compressed object streams cannot be measured one by one, so they are counted together under structure. It measures the file as it is and does not predict how much any change would save. A password-protected PDF cannot be read until the password is removed. And it only reads: to shrink the file, use the compressor.',
    ],
  },
};

export default copy;
