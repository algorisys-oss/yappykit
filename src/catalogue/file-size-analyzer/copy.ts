import type { ToolCopy } from '../types';

/** File Size Analyzer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'File Size Analyzer: See What Takes Up Space in a Folder | YappyKit',
  seoDescription:
    'Drop a folder or many files to see the total size, the space each file type uses, the largest files and a folder tree with counts. Nothing is uploaded.',
  heroTitle: 'File Size Analyzer',
  heroNote:
    'Drop a folder, or pick files, and see where the space goes: totals by type, the largest files, and every folder with its file count and size. Only names and sizes are read.',
  content: {
    howItWorks: [
      'When you drop a folder, the browser lists every file inside it, at every depth, with its path and size. This page adds those sizes up three ways: by file extension, by single file, and by folder.',
      'Nothing is opened. The page reads names and sizes only, which the browser gives without reading the contents, so a folder of tens of thousands of files is counted in a moment and nothing needs to be uploaded.',
      'Each pick adds to what is already listed, so you can drop two folders and compare them as one. Picking the same folder twice does not count it twice, because files are matched by their path.',
    ],
    steps: [
      'Drop a folder onto the page, or press Folder and pick one. Files works too, for a handful of loose files.',
      'Read the total at the top: the number of files and their combined size.',
      'Look at By type to see which kinds of file use the most space, and Largest files for the 20 biggest.',
      'Open the folders under Folders to see each one’s file count and size, biggest first.',
    ],
    tips: [
      'Sizes use 1,024 bytes to the KB, the way Windows Explorer shows them. macOS Finder counts 1,000, so its numbers look 2% to 8% bigger for the same files.',
      'A video or disk image folder usually holds most of the space in a few files. Largest files finds them faster than the tree does.',
      'Files with no extension, such as README or LICENSE, are grouped together as "no extension". Hidden dotfiles such as .DS_Store are in that group too.',
      'The total is the sum of file sizes. The space on disk can be a little larger, because the disk stores files in whole blocks.',
    ],
    faqs: [
      {
        q: 'Are my files uploaded?',
        a: 'No. The browser gives this page each file’s name, path and size, and the page adds them up on your device. File contents are never read, and nothing is sent anywhere.',
      },
      {
        q: 'Why can’t I pick a folder on my phone?',
        a: 'Picking or dropping a whole folder relies on browser features that every current desktop browser has, but some mobile browsers lack. Where they are missing, the page says so and you can still choose several files at once.',
      },
      {
        q: 'Why does my file manager show a different total?',
        a: 'Usually for one of two reasons. Finder on a Mac counts a KB as 1,000 bytes, while this page counts 1,024. And many file managers show size on disk, which rounds every file up to a whole block, so a folder of many small files looks bigger there.',
      },
      {
        q: 'Is there a limit on the number of files?',
        a: 'The page lists up to 200,000 files at once. Past that it stops, keeps what it has, and says so, so you can look at one subfolder at a time instead.',
      },
    ],
  },
  article: {
    heading: 'Finding out why a 12 GB phone backup folder is so big',
    paragraphs: [
      'Say you copied your phone’s camera folder to a laptop and the folder is far bigger than expected. Drop it on this page. The line at the top reads something like 4,213 files · 11.84 GB. That is the sum of every file at every depth, so it matches what you would get by adding up the sizes one by one.',
      'Now look at By type. The list is sorted by space, not by count, and that order is the useful one. The top row might be .mov with 310 files and 8.91 GB, about 75% of the total. Next comes .heic with 3,620 files and 2.40 GB. Then .jpg, .png and a long tail of small types. The bars make the story plain: the photos are not the problem, even though there are ten times as many of them. A few hundred videos are.',
      'Largest files lists the 20 biggest by path. Here the top entry is DCIM/2024/IMG_4120.MOV at 1.72 GB, a long video recorded by accident in a pocket. The next five are holiday clips of 300 to 600 MB each. Deleting or archiving those six files frees about 3.5 GB, more than all 3,620 HEIC photos put together. This is the usual pattern: space is almost always concentrated in a few large files, and the list shows them without any scrolling.',
      'The Folders section shows the same space by place. Each folder shows its files and size, counting everything inside it, biggest first. Open DCIM and you might find 2023 at 7.10 GB and 2024 at 4.60 GB. Open 2023 and the biggest month stands out at once. The tree only draws a folder’s contents when you open it, so even a large backup stays quick to browse.',
      'Some limits are worth knowing. The page sums file sizes, not space on disk, so it can be slightly lower than your disk usage tool. It lists at most 200,000 files at a time. Folder picking and dropping need browser features that some mobile browsers lack, and then you can pick files but not whole folders. And it cannot delete or move anything: a web page has no right to change files on your disk, so use the list as a guide in your own file manager.',
    ],
  },
};

export default copy;
