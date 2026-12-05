import type { ToolCopy } from '../types';

/** PDF Version: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Version Checker: Which PDF Version Is My File? | YappyKit',
  seoDescription:
    'Find the PDF version of a file from its header and catalog, and see which features in it need PDF 1.3, 1.4 or 1.5. Read on your device, nothing is uploaded.',
  heroTitle: 'PDF Version Checker',
  heroNote:
    'Choose a PDF to see which version of the format it declares, and whether the features it uses need that version. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'Every PDF starts with a line such as %PDF-1.7, which declares its version. A file can also set a /Version entry in its catalog. That entry wins only when it is later than the header, which lets a program raise the version when it appends changes without rewriting the first line.',
      'The tool reads both and shows the effective version. It then checks the file for a short list of features that set a minimum version: cross-reference streams and compressed object streams (1.5), transparency through soft masks or transparency groups (1.4), layers (1.5), XMP metadata streams (1.4) and embedded files (1.3).',
      'Each feature found is marked as within the declared version or above it. A feature above the declared version means the file says it is older than it really is.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the header version, the catalog version and the effective version.',
      'Check the list of features and the version each one needs.',
      'If a system asks for a specific version, compare it with the effective version and the features list.',
    ],
    tips: [
      'Some upload portals and archive systems ask for PDF 1.4. A file that uses object streams needs 1.5, whatever its header says.',
      'PDF/A is not a version number. A PDF/A-1 file is based on PDF 1.4, but this tool does not check PDF/A conformance.',
      'A file can declare 1.7 and use nothing beyond 1.3. The header says what the file may contain, not what it does.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'Why are there two version numbers?',
        a: 'The header line at the top of the file gives one, and the catalog can give another. A program that updates a file by appending to it cannot change the first line, so it writes the new version in the catalog. The later of the two is the effective version.',
      },
      {
        q: 'Does this tool check every feature in the PDF specification?',
        a: 'No. It checks six features that are common and easy to detect exactly. It does not check the encryption method, PDF 2.0 features or the many smaller additions in each version. A clean result means none of those six goes beyond the declared version, not that the whole file conforms.',
      },
      {
        q: 'Can it change the version of my PDF?',
        a: 'No. It only reads the file. To produce an older version, export again from the program that made it with a compatibility setting, or use a converter that rewrites the file.',
      },
    ],
  },
  article: {
    heading: 'What the version line at the top of a PDF does and does not tell you',
    paragraphs: [
      'The first bytes of every PDF are a line such as %PDF-1.7. It is the author’s claim about which version of the format the file follows. Readers use it as a hint, and some systems use it as a gate: an archive or a court filing portal may accept only files that declare 1.4 or 1.7. This page reads that line, then reads the catalog’s /Version entry, and shows the version that counts.',
      'The catalog entry exists for incremental updates. A program that edits a PDF by appending changes to the end leaves the first line untouched. If the change needs a newer version, it records the new version in the catalog instead. The format says the catalog value wins only when it is later than the header, so a catalog that says 1.4 in a file whose header says 1.7 leaves the effective version at 1.7.',
      'Take a four-page report written by pdf-lib. The header says 1.7 and there is no catalog version, so the effective version is 1.7. The features list shows two entries: cross-reference streams and compressed object streams, both of which need PDF 1.5. Both are within 1.7, so the file is consistent. A file whose header says 1.4 but which uses object streams would show those entries as above the declared version. A reader that really only understands 1.4 could fail to open it.',
      'The features are detected from the file itself. Cross-reference streams and object streams are found in the raw bytes, because their dictionaries are never compressed. Transparency is found from soft masks on images and from transparency groups. Layers come from the catalog’s optional content entry. XMP streams and embedded files are found as objects.',
      'The tool has limits, and they are deliberate. It checks six features, not the whole specification, so it can show that a file uses something newer than it claims but cannot prove a file is fully valid for its version. It does not look at the encryption method, at PDF 2.0 additions or at PDF/A and PDF/X conformance. For a locked file it reads the version but not the features, because the content is encrypted.',
    ],
  },
};

export default copy;
