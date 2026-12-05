import type { ToolCopy } from '../types';

/** Contact Sheet: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Contact Sheet Maker: Photos in a Grid with Names | YappyKit',
  seoDescription:
    'Put up to 200 photos on one grid image with their file names, as PNG, JPEG or printable A4 PDF pages. Made in your browser; nothing is uploaded.',
  heroTitle: 'Contact Sheet',
  heroNote:
    'See a whole folder of pictures at a glance: a grid of small pictures with each file name under it, as one image or as A4 pages to print. Nothing is uploaded.',
  content: {
    howItWorks: [
      'You choose how many pictures go across and the shape of each cell. The sheet is 2400 pixels wide for a screen, or the printable part of an A4 page at 300 dpi for print, and the cell size follows from those choices.',
      'Each picture is fitted whole inside its cell and centred, so nothing is cropped and you see exactly what each file holds. A picture smaller than its cell is not enlarged. A long file name is shortened in the middle, so its start and its extension both stay readable.',
      'Each picture is opened in turn and shrunk to its cell straight away, so only small copies are kept in memory. The sheet is drawn in a background worker. For print, the pictures are split into A4 pages of whole rows, so no row is cut in two.',
    ],
    steps: [
      'Choose your pictures, or paste them. You can add up to 200.',
      'Pick what the sheet is for: one PNG, one smaller JPEG, or A4 pages as a PDF.',
      'Set how many pictures go across, the cell shape, the space between and the background.',
      'Press Make the contact sheet and download it.',
    ],
    tips: [
      'Tick "Sort by file name" to lay out camera files in shooting order: IMG_9 comes before IMG_10, as you would expect.',
      'Use Landscape 4:3 cells for camera photos and Portrait 3:4 for phone photos, so the pictures fill more of each cell.',
      'More pictures across means smaller pictures. Four across on A4 gives cells about 4.6 cm wide.',
      'A dark background makes the file names light, so they stay readable.',
    ],
    faqs: [
      {
        q: 'Are the pictures cropped to fit the cells?',
        a: 'No. Each picture is fitted whole and centred in its cell, with the background showing around it. A contact sheet is for checking what is in each file, so nothing is cut off.',
      },
      {
        q: 'What happens with a very large number of pictures?',
        a: 'For print, the pictures are spread over as many A4 pages as they need, in one PDF. For a screen, a sheet taller than a browser can draw is split into several pictures, which come in one ZIP.',
      },
      {
        q: 'What size do the PDF pages print at?',
        a: 'A4, 210 by 297 mm, with a 10 mm margin on every side so home printers do not clip the edge. The sheet inside is drawn at 300 dpi.',
      },
      {
        q: 'Are my photos uploaded?',
        a: 'No. They are opened, shrunk and drawn by your browser on your device. The PDF and the ZIP are written there too.',
      },
    ],
  },
  article: {
    heading: 'A printed proof sheet for a family photo shoot',
    paragraphs: [
      'A photographer has 48 picks from a family shoot and wants the family to choose 10 for prints. Sending 48 full-size files is slow and hard to compare on a phone. A printed proof sheet, with a file name under each picture, lets them circle their choices with a pen and hand the page back.',
      'Choose the 48 photos and pick "Print on A4 (PDF)". Set 4 pictures across and Landscape 4:3 cells, since the photos came from a camera. The printable width of A4 inside 10 mm margins is 190 mm, which is 2244 pixels at 300 dpi. With 16 pixels of space around each cell, each cell is 541 pixels wide and 406 tall, about 4.6 by 3.4 cm on paper.',
      'Add the file name line under each cell and the layout fits 6 rows on a page: 24 photos. So 48 photos make two full pages. The note above the button says this before anything is drawn. Tick "Sort by file name" so the pages follow the shooting order, with DSC_0098 before DSC_0102.',
      'Press the button. Each photo is opened, shrunk to its cell and let go before the next one, so even 48 photos of 24 megapixels each need little memory. The two pages are drawn as JPEGs and placed on two A4 pages in one PDF, ready to print or email. The names under the pictures are the real file names, so "DSC_0154" on paper finds the right file.',
      'There are limits. The labels are file names only, not dates or camera settings. A batch holds at most 200 pictures, and each must be under 8000 pixels on a side. The PDF holds pictures of the pages, so its text cannot be selected or searched. Print colours depend on the printer, and the sheet is drawn in standard sRGB. The pages in the PDF are JPEGs at 90% quality, which print cleanly but are not lossless; choose the PNG sheet when every pixel matters.',
    ],
  },
};

export default copy;
