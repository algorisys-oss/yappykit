import type { ToolCopy } from '../types';

/** ZIP Extractor: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'ZIP Extractor: Open, Preview and Unzip Files in Your Browser | YappyKit',
  seoDescription:
    'Open a ZIP to see every file inside with its size, compression and date. Preview text and pictures, then extract one file or all of them. Nothing is uploaded.',
  heroTitle: 'ZIP Extractor',
  heroNote:
    'Choose a ZIP to list what is inside, preview text files and pictures, and extract one file or the whole archive. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'A ZIP ends with a table of contents, called the central directory. This tool reads that table first, so it can list a large archive by reading only its last few kilobytes and the table itself.',
      'Unpacking happens in a background worker. Stored entries are copied out as they are. Deflated entries, which is most of them, are unpacked by your browser’s own DecompressionStream. Every file is checked against the CRC checksum the archive recorded for it.',
      'Two checks protect you from a hostile archive. A name such as ../../etc/passwd is marked unsafe and never written, and an entry that unpacks to more than it declared is stopped, which is how zip bombs work.',
    ],
    steps: [
      'Choose a ZIP file, or drop it on the page.',
      'Read the list: each file’s size, how much smaller it is packed, and when it was last changed.',
      'Press Preview on a text file or a picture to look at it without extracting anything.',
      'Press Download on one file, or extract them all. In Chrome and Edge you pick a folder and the archive’s folders are recreated inside it.',
    ],
    tips: [
      'A .docx, .xlsx, .pptx or .epub file is a ZIP too. Open one here to see the XML parts and the original pictures inside it.',
      'The Saved column shows how well each file compressed. Photos and videos show 0% or close to it, because they were already compressed.',
      'If the archive has more than 20 entries, type part of a name in the filter box to find a file quickly.',
      'Dates are shown exactly as the ZIP stores them. The format has no time zone, so the time is whatever the clock said on the computer that made it.',
    ],
    faqs: [
      {
        q: 'Is my ZIP uploaded anywhere?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. Nothing about it, not even its name, is sent to a server. You can disconnect from the internet after the page loads and it still works.',
      },
      {
        q: 'Why can I not extract some entries?',
        a: 'This tool unpacks the two methods almost every ZIP uses: stored and deflate. Entries that are password protected, or packed with methods such as LZMA, BZIP2 or Zstandard, are listed but cannot be unpacked here. 7-Zip opens all of those.',
      },
      {
        q: 'What is a zip-slip path, and why was an entry skipped?',
        a: 'A ZIP entry name is just text, and a hostile archive can name a file ../../startup/evil.bat or C:/Windows/system.dll. A careless extractor writes that file outside the folder you chose. This tool marks such names as unsafe, explains why, and never writes them.',
      },
      {
        q: 'Is there a size limit?',
        a: 'Listing has no practical limit. Extracting is capped at 1 GB unpacked for a single file, and 1 GB for everything at once, because the tab holds what it unpacks in memory. ZIP64 archives, the format used past 4 GB or 65,535 entries, are not supported.',
      },
      {
        q: 'Why did Download all give me many separate files?',
        a: 'Firefox and Safari cannot write into a folder from a web page, so each file is downloaded on its own, with its folder path joined into the name with underscores. Chrome and Edge let you choose a folder, and the structure is recreated there.',
      },
    ],
  },
  article: {
    heading: 'What happens when you open a ZIP someone sent you',
    paragraphs: [
      'Take a file called project-files.zip, 2.1 MB, sent by a client. Opening it here lists 14 entries: a folder called assets with 9 PNG pictures, a brief.docx, a notes.txt and a budget.xlsx. The summary line says 6.4 MB unpacked and 2.1 MB packed, 67% smaller. That number hides a split. The text file and the Office documents shrank by 70 to 90 percent, and the PNG pictures shrank by almost nothing, because PNG is already compressed.',
      'Before extracting anything, you can press Preview on notes.txt and read it in the page. The tool unpacks only the first 64 KB of that one entry to show it, so a quick look at a large log file costs almost nothing. A PNG preview unpacks the whole picture, up to 20 MB, and shows it in an image element. Images shown this way cannot run scripts, so a hostile file name or picture does nothing on this page.',
      'Now suppose the archive also held an entry called ../../.bashrc. On many systems, a simple unzip script would write it two folders above the destination, into the home folder, and replace the shell settings there. This is the zip-slip attack, and it has affected real libraries in Java, Python and JavaScript. Here that entry is listed with an unsafe path badge and a sentence explaining why. It is never written, whichever way you extract.',
      'Zip bombs are the other classic trick. A file of a few kilobytes can declare, or actually produce, many gigabytes, enough to fill a disk or crash a tab. This tool checks every entry twice. Before unpacking, the declared size must be under the 1 GB limit. During unpacking, the stream is stopped the moment it passes the declared size, because the nastier bombs lie about their size. An archive that claims to unpack to over 100 MB from something more than 100 times smaller also gets a warning before you start.',
      'The tool has honest limits. It reads ordinary ZIP files only, not RAR, 7z or TAR. It does not open password protected entries, or entries packed with LZMA, BZIP2, Zstandard or other rare methods. It cannot read ZIP64 archives, which are used past 4 GB. Everything it unpacks sits in the tab’s memory until it is saved, so extraction stops at 1 GB. For archives beyond those limits, a desktop tool such as 7-Zip is the right choice.',
    ],
  },
};

export default copy;
