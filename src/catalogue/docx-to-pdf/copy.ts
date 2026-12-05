import type { ToolCopy } from '../types';

/** Word to PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Word to PDF: Convert DOCX to PDF in Your Browser | YappyKit',
  seoDescription:
    'Turn a Word .docx file into a PDF with real, selectable text, working links, lists, tables and pictures. A4 or US Letter. The file is not uploaded.',
  heroTitle: 'Word to PDF',
  heroNote:
    'Choose a .docx file and get a clean PDF with selectable text. Headings, lists, tables, links and pictures come across. The file is read in this tab and is not uploaded.',
  content: {
    howItWorks: [
      'A .docx file is a ZIP of XML files. The tool opens it in your browser and reads the main document, the style list that says which paragraphs are headings, and the numbering list that says which lists are numbered.',
      'Each paragraph, heading, list, table and picture is laid out again on A4 or US Letter pages with the standard PDF fonts. The text is real text, so you can select it, search it and copy it out of the PDF.',
      'The work runs in a background worker in this tab. Nothing is sent to a server, and the PDF is made on your device.',
    ],
    steps: [
      'Choose a .docx file, or paste one with Ctrl+V.',
      'Pick A4 or US Letter, and leave Number the pages on unless you do not want page numbers.',
      'Press Convert to PDF.',
      'Check the page count and any notes under it, then press Download.',
    ],
    tips: [
      'Have an old .doc file? Open it in Word, LibreOffice or Google Docs, save it as .docx, then convert that.',
      'Pictures come across when they are PNG or JPEG, which covers photos and screenshots. Clip art saved as EMF or WMF is listed as not carried over.',
      'Headings made with the Heading 1 to Heading 6 styles become real PDF headings. Text that is only made big and bold stays a normal paragraph.',
      'Page numbers appear only when the PDF has more than one page.',
    ],
    faqs: [
      {
        q: 'Is my Word file uploaded?',
        a: 'No. The file is read and the PDF is written inside your browser tab.',
      },
      {
        q: 'Will the PDF look exactly like my document in Word?',
        a: 'No. The content comes across: headings, paragraphs, bold, italic, links, lists, tables and pictures. The look is a clean, standard layout instead of your fonts, colours, spacing and margins. Use Save as PDF in Word when the exact look matters.',
      },
      {
        q: 'Can I select and copy the text in the PDF?',
        a: 'Yes. The text is written as real text with the standard PDF fonts, not as a picture of the page, so it can be selected, searched and copied. Links in the document stay clickable.',
      },
      {
        q: 'Why does my PDF show a question mark instead of some characters?',
        a: 'The standard PDF fonts cover English and Western European letters only. Chinese, Japanese, Korean, Cyrillic, Greek, Arabic and emoji cannot be drawn, so each is printed as "?" and the page lists them after the conversion.',
      },
      {
        q: 'Does it convert password-protected or .doc files?',
        a: 'No. A password-protected .docx and an old .doc file both look the same from outside, and the tool tells you so. Remove the password, or save the file as .docx, then convert it here.',
      },
      {
        q: 'How large a file can it convert?',
        a: 'Up to 50 MB. Most of a large Word file is pictures, and the browser holds the file, its pictures and the PDF in memory at the same time.',
      },
    ],
  },
  article: {
    heading: 'What a Word file holds, and what comes across into the PDF',
    paragraphs: [
      'A .docx file is not one document. It is a ZIP archive of small XML files. The text lives in word/document.xml, the meaning of each style lives in word/styles.xml, the list numbering lives in word/numbering.xml, and pictures sit in a folder called word/media. To make a PDF without Word, a converter has to read those parts and put them back together. This tool does that inside your browser tab, so the file never leaves your device.',
      'The tool keeps the structure of the document and lays it out again. A paragraph with the Heading 1 style becomes a large heading with a rule under it. A paragraph in a bulleted list becomes a bullet point, and a numbered list keeps its numbers, including a list that carries on at 4 after a paragraph breaks it up. Bold and italic text stay bold and italic, and a hyperlink stays a link you can click in the PDF. A table becomes a table with its first row shaded as the header. A picture keeps the size it had in Word and is only made smaller when it is wider than the page.',
      'The text in the PDF is real text. The tool writes each word with the standard PDF fonts, Helvetica and Courier, which every PDF reader already has. Because of that, you can select, search and copy the text, and the file stays small. For example, a nine-page report of plain text came out at about 15 KB in our test. A search tool can index the text, which is not true of a PDF made from pictures of pages.',
      'The work runs in a background worker, so the page stays usable while a long document converts. Tracked changes are handled the way Word shows the final version: inserted text is kept and deleted text is left out. Fields such as a date or a page reference show the value Word last saved for them. Hidden text stays hidden.',
      'There are honest limits. The PDF does not copy the look of your document: fonts, colours, line spacing, margins, columns and text alignment are replaced with one clean layout. Headers and footers, footnotes, endnotes, comments, text boxes, equations and charts are not carried over, and the page lists the ones your file contains. Pictures come across only when they are PNG or JPEG; EMF, WMF, GIF, TIFF and SVG pictures are counted and listed instead. A picture that floats beside text is placed between paragraphs, and pictures inside a table are placed after it. Every level of a numbered list uses 1, 2, 3, even where Word shows a, b, c or i, ii, iii. A line break inside a paragraph becomes a space. The standard fonts cannot draw Chinese, Japanese, Korean, Cyrillic, Greek or Arabic text. Old .doc files, password-protected files and files over 50 MB are refused with a message that says what to do.',
    ],
  },
};

export default copy;
