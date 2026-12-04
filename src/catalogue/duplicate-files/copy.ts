import type { ToolCopy } from '../types';

/** Duplicate File Finder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Duplicate File Finder: Find Identical Files by Hash | YappyKit',
  seoDescription:
    'Drop a folder to find files that are exact copies of each other, matched by size and SHA-256 hash, with the space they waste. Nothing is uploaded or deleted.',
  heroTitle: 'Duplicate File Finder',
  heroNote:
    'Drop a folder, or pick files, and get every set of identical files with the space the extra copies take. Files are compared on your device by their contents, not their names.',
  content: {
    howItWorks: [
      'Two files can only be identical if they are the same size. So the page first sorts every file by size, which costs nothing, and sets aside each file whose size no other file shares. Those cannot have a copy.',
      'The files that are left are read one at a time in a background worker and hashed with SHA-256. Files with the same size and the same hash are identical, byte for byte. A different name, date or folder does not matter.',
      'The sets are listed with the most wasted space first. Wasted space is the size of the file times the number of extra copies, which is what you would free by keeping just one.',
      'Empty files are set aside and counted, because every empty file matches every other and none of them takes space.',
    ],
    steps: [
      'Drop a folder onto the page, or press Folder and pick one. You can also pick files, and add more folders after the first.',
      'Wait while the files that share a size are read. The progress bar counts the bytes that need reading.',
      'Read the sets of identical files, biggest savings first, each with its file paths.',
      'Press Download CSV to keep the list, then remove the extra copies in your file manager.',
    ],
    tips: [
      'Drop two folders one after the other, for example an old backup and your current photos, to find what the backup already holds.',
      'Only identical files match. A photo saved again at a different quality, or resized, is a different file and is not listed.',
      'If most of your files have different sizes, the check is quick, because only the files that share a size are read at all.',
      'Keep the copy in the folder you actually use, and delete the copies in Downloads or old backup folders.',
    ],
    faqs: [
      {
        q: 'Are my files uploaded?',
        a: 'No. The browser reads the files from your disk and a worker on your own device hashes them. Only the list of matches is shown on the page. Nothing is sent anywhere.',
      },
      {
        q: 'Does it delete the duplicates?',
        a: 'No. A web page is not allowed to delete or move files on your disk. You get the list, and a CSV of it, and you decide which copies to remove in your own file manager.',
      },
      {
        q: 'Could two different files get the same hash?',
        a: 'Not in practice. SHA-256 has never had a collision found, even by researchers trying on purpose, and the page also requires the sizes to match. If two files are listed together, they are the same bytes.',
      },
      {
        q: 'Why was a large file skipped?',
        a: 'Hashing with the browser’s Web Crypto needs the whole file in memory, which limits one file to about 2 GB on most computers. A file that is too big is left out, and the page says how many were.',
      },
    ],
  },
  article: {
    heading: 'Cleaning up three copies of the same holiday photos',
    paragraphs: [
      'Suppose you have three folders that grew over the years: Photos, Downloads and an old Backup-2021 folder. Between them there are 6,400 files and 38 GB, and you suspect a lot of it is the same pictures saved more than once. Drop all three folders onto this page, one after the other. Each drop adds to the list, so the search runs across all three.',
      'First the page groups the files by size. A typical photo is a few megabytes, and its exact size in bytes is almost never shared by chance, so most files are ruled out straight away without being read. In this example only 1,900 files share a size with another, holding 11.2 GB. Only those are read and hashed. The progress bar counts those 11.2 GB, not the whole 38 GB, which is why the check takes minutes rather than an hour.',
      'The answer at the top might read 812 sets of identical files · 9.40 GB in extra copies. The first set could be a 1.10 GB video with three copies: Photos/2021/beach.mov, Downloads/beach.mov and Backup-2021/beach (1).mov. The names differ and so do the folders, but the hashes match, so the bytes are the same. Keeping one copy frees 2.20 GB, twice the file size, because there are two extra copies. That is the figure the list is sorted by.',
      'Press Download CSV and you get one row per file, with its set number, path, size in bytes and SHA-256. Open it in a spreadsheet, sort by folder, and the plan becomes simple: delete every copy that sits in Downloads or Backup-2021 and keep the one in Photos. The page does not delete anything itself, because a website has no permission to change your disk.',
      'There are limits. Only exact copies are found: an edited, resized or re-saved photo has different bytes and will not match, even if it looks the same to you. Each file is hashed whole in the browser’s memory, so a file over about 2 GB may be skipped, and the page counts those. Folder dropping needs browser features that some mobile browsers lack. And the page lists up to 200,000 files at a time; for a whole disk, check one folder at a time.',
    ],
  },
};

export default copy;
