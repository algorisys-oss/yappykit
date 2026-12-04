import type { ToolCopy } from '../types';

/** ZIP Creator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'ZIP Creator: Bundle Files and Folders into a ZIP Online | YappyKit',
  seoDescription:
    'Drop files or a whole folder and download one ZIP with the folder structure kept. The files are zipped in your browser and never uploaded to a server.',
  heroTitle: 'ZIP Creator',
  heroNote:
    'Add files or a whole folder, then download them as one ZIP with the folders kept. Everything is zipped on this device; nothing is uploaded.',
  content: {
    howItWorks: [
      'Each file you add is read in a background worker and written into a standard ZIP archive, together with its path. A folder you drop or choose keeps its structure inside the archive.',
      'The files are stored as they are, not compressed again. Photos, videos, PDFs and Office documents are already compressed, so a second pass would cost time and save almost nothing. A folder of plain text or CSV files, which would shrink, ends up about its original size.',
      'Paths are cleaned before they are written: no leading slash, no drive letter and no .. parts, so the archive unpacks safely anywhere. Two files with the same name get -2, -3 added rather than one silently replacing the other.',
    ],
    steps: [
      'Choose files, choose a folder, or drop either onto the page. You can add more in several goes.',
      'Check the list and the total size.',
      'Type an archive name if you want one. Otherwise it is named after the folder, or after the single file.',
      'Press Create ZIP. The archive downloads when it is ready.',
    ],
    tips: [
      'To send photos by email, check the total first. Many email services refuse attachments over 20 to 25 MB, and zipping photos will not make them smaller.',
      'The archive gives every file the same date, 1 January 1980. That keeps the archive free of when the files were made, and makes the same files give the same ZIP every time.',
      'Dropping a folder keeps its name as the top folder in the archive, so it unpacks into one tidy folder instead of spilling files everywhere.',
      'Press Clear to start again. Files are only held in this tab and disappear when you close it.',
    ],
    faqs: [
      {
        q: 'Are my files uploaded?',
        a: 'No. The files are read by JavaScript in this tab and the ZIP is built in memory here. Nothing is sent to a server, and the page works offline once it has loaded.',
      },
      {
        q: 'Why is the ZIP not smaller than my files?',
        a: 'Because the files are stored, not compressed. Most files people send, such as photos, videos and PDFs, are already compressed, and compressing them again saves a percent or two. If you need text files to shrink, a desktop tool such as 7-Zip with Deflate will do it.',
      },
      {
        q: 'How large can the archive be?',
        a: 'Up to 500 MB of files, and up to 65,535 files, at a time. The files and the finished archive both sit in this tab’s memory, so larger batches could crash the tab on a phone or a small laptop. Split a big folder into several archives.',
      },
      {
        q: 'Will the ZIP open on Windows and Mac?',
        a: 'Yes. It is a standard ZIP with UTF-8 file names, which Windows Explorer, macOS Archive Utility, Linux unzip and 7-Zip all open. File names in other alphabets, such as Hindi or Japanese, keep their characters.',
      },
    ],
  },
  article: {
    heading: 'Sending a folder of holiday photos as one file',
    paragraphs: [
      'Say you have a folder called goa-2024 with 48 photos from a phone, each about 3 MB, plus a small notes.txt. Attaching 49 files to a message is tedious, and some apps refuse more than ten at once. Dropping the folder onto this page lists all 49 files with their paths, goa-2024/IMG_0001.jpg and so on, and a total of about 144 MB. The archive name fills in as goa-2024.zip.',
      'Press Create ZIP and the archive downloads at about the same 144 MB. That surprises people, so here is the reason. A JPEG is already compressed, and squeezing it again with ZIP’s Deflate method usually saves one or two percent while costing real time on a phone. So this tool stores each file as it is, which makes the archive the files plus about a hundred bytes per entry. The point of the ZIP here is one file instead of 49, with the folder kept.',
      'The size also tells you how to send it. At 144 MB it is too big for most email attachments, which stop at around 20 to 25 MB, so a file transfer or a shared drive link is the right route. If you only need a few of the photos, press Clear, add just those, and make a smaller archive. Nothing you added is kept after you close the tab.',
      'The archive is built to unpack cleanly anywhere. Every path is relative, with no drive letters and no .. parts, so it cannot write outside the folder it is unpacked into. File names are stored as UTF-8 and marked as such, so names with accents or non-Latin letters arrive intact. Every entry carries the date 1 January 1980, the earliest a ZIP can record. That keeps the archive from carrying when the files were made, and means the same files always produce the same archive.',
      'There are limits worth knowing. Files are stored, never compressed, so text-heavy folders do not shrink. A batch is capped at 500 MB and 65,535 files, because the files and the archive must both fit in the tab’s memory, and ZIP64 for archives over 4 GB is not written. Archives cannot be password protected. For any of those needs, a desktop tool such as 7-Zip is the better choice.',
    ],
  },
};

export default copy;
