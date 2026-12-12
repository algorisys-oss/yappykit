import type { ToolCopy } from '../types';

/** Add Date Stamp to Photo: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Add Date Stamp to Photo: Film Camera Style | YappyKit",
  "seoDescription": "Add an orange film-camera date stamp to a photo, using the date it was taken from its EXIF data. Choose style, corner, size and colour. Nothing uploads.",
  "heroTitle": "Add a date stamp to a photo",
  "heroNote": "Put the glowing orange date of a film compact camera in the corner of your photo, using the date it was taken. Choose the style, corner, size and colour, and download it full size.",
  "content": {
    "howItWorks": [
      "Most phone and camera photos record the date and time they were taken inside the file, in EXIF data. The tool reads that date and stamps it in the style film cameras used, such as '26 12 3. If the photo has no capture date, it uses the file's date and says so, and you can change the date to anything you like.",
      "The digits are drawn as seven-segment numbers, like the LED display that burned the date onto film, with a soft glow around them. Choose the order of year, month and day, whether to add the time, which corner, how large, and orange, red or yellow ink.",
      "The stamp size is a share of the photo's short side, so it looks the same on a small or large photo. The preview shows exactly what will be saved.",
      "The download is the full-size photo, in the same format where possible. The new file does not carry over the original's location or other metadata. Your photo never leaves your device."
    ],
    "steps": [
      "Pick, paste or drop a photo.",
      "Check the date. Change it if the photo has no capture date or it is wrong.",
      "Choose the style, corner, size and colour.",
      "Download the stamped photo."
    ],
    "tips": [
      "The bottom right corner is where most film cameras put the date.",
      "Orange on a dark area of the photo looks most like the real thing.",
      "Screenshots and edited images often lose their capture date; set it yourself.",
      "Keep the original too: a stamp cannot be removed later."
    ],
    "faqs": [
      {
        "q": "How do I add the date to a photo?",
        "a": "Open the photo here. The tool reads the date it was taken from the photo, shows it, and stamps it in the corner you choose. Download the result."
      },
      {
        "q": "Where does the date come from?",
        "a": "From the EXIF data the camera or phone saved in the photo. If there is none, the tool uses the file's date instead and tells you, since that may be when the file was copied rather than when the photo was taken."
      },
      {
        "q": "Can I change the date?",
        "a": "Yes. Edit the date and time field and the stamp updates at once."
      },
      {
        "q": "Is my photo uploaded?",
        "a": "No. The photo is read, stamped and saved in your browser."
      }
    ]
  },
  "article": {
    "heading": "The film-camera date stamp, and where the date comes from",
    "paragraphs": [
      "From the 1980s to the early 2000s, many compact film cameras could print the date onto each picture. A small panel of LED digits inside the back of the camera flashed onto the film as each shot was taken, leaving a glowing orange date in the corner of the print. It was a practical feature at the time, and it has since become a symbol of that era of photography.",
      "The look has a few recognisable details. The digits are seven-segment numbers, the same shapes as a digital clock, often leaning slightly. The year is written as two digits after an apostrophe, and month and day usually have no leading zeros. The light spread a little in the film, so the digits glow, and they are usually orange or red-orange, though some cameras used yellow. This tool draws all of those, with the order of the date matching the common styles.",
      "The date itself comes from the photo. Cameras and phones record when each picture was taken in a block of metadata called EXIF, stored inside the image file. The tool reads the original capture date from there, so a photo taken last summer is stamped with last summer's date, not today's.",
      "Not every image has that information. Screenshots, images saved from messaging apps and many edited files lose their EXIF data. In that case the tool falls back to the file's modified date, which might be when the file was downloaded or copied, and says so clearly. You can always type a different date and time.",
      "The stamp is painted into the picture, so it cannot be removed later; keep the original. The new file is a fresh image and does not copy the original's metadata, which also means its location data is not passed on when you share it."
    ]
  }
};

export default copy;
