import type { ToolCopy } from '../types';

/** Thumb Impression Resizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Thumb Impression Resizer: 240×240, 20-50 KB for Banks | YappyKit",
  "seoDescription": "Resize your left thumb impression for IBPS, SBI, RBI or NEET forms: the right pixels, a JPEG inside the KB limits, the paper made white. In your browser.",
  "heroTitle": "Thumb impression resizer",
  "heroNote": "Make your thumb impression the file the form accepts: 240 × 240 pixels and 20 to 50 KB for bank exams, or inside NEET's limits. The paper is made white and the print cropped. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Bank exam forms from IBPS, SBI and RBI ask for a left thumb impression in black or blue ink on white paper, 240 × 240 pixels and between 20 and 50 KB. NEET UG asks for 10 to 200 KB. A phone photo is the wrong size, the wrong file size and usually on grey paper. Choose the form here and the page makes a file that fits.",
      "The paper is made white and the picture is cropped to the print, centred in the frame with a little room. Unlike a signature clean-up, the print keeps its tones: a heavily inked thumb with a solid middle stays solid instead of turning into a ring, and the ridges keep their contrast.",
      "The page then finds the best JPEG quality that stays under the maximum. If even the best quality is under the minimum, as a small clean scan often is, it adds blank comment data so the portal accepts it, without changing the picture.",
      "Everything happens in your browser. Your thumb impression, which is biometric, never leaves your device."
    ],
    "steps": [
      "Press your left thumb on a stamp pad and then on plain white paper.",
      "Photograph or scan it with some paper showing around it.",
      "Choose the form, or enter its own numbers.",
      "Check the preview and download the JPEG."
    ],
    "tips": [
      "Roll the thumb gently once; pressing twice smudges the ridges.",
      "Photograph in daylight from straight above, without a flash.",
      "Black and white makes faint blue ink easier to read.",
      "Check the numbers in your notification; forms change between cycles."
    ],
    "faqs": [
      {
        "q": "What size should a thumb impression be for IBPS or SBI?",
        "a": "Bank exam notifications ask for 240 × 240 pixels at 200 DPI, as a JPG between 20 and 50 KB. Choose the bank preset and the page makes exactly that. Check your notification, since forms can change."
      },
      {
        "q": "My file is under 20 KB. Why does the portal refuse it?",
        "a": "The portal has a minimum as well as a maximum. A clean 240 × 240 JPEG is often smaller than 20 KB even at the best quality. The page adds blank comment data to reach the minimum without changing the picture."
      },
      {
        "q": "Can I use my right thumb?",
        "a": "Bank notifications allow the right thumb if the left is missing. The page works the same for either."
      },
      {
        "q": "Is my thumb impression uploaded?",
        "a": "No. It is read and processed in your browser. A fingerprint is biometric data, so it should not go to a website you do not need to send it to."
      }
    ]
  },
  "article": {
    "heading": "Getting a thumb impression past the upload portal",
    "paragraphs": [
      "Many Indian recruitment and admission forms ask for a scan of the candidate's left thumb impression alongside the photo and signature. It is checked against the impression taken at the exam centre. Bank exams run by IBPS, SBI and RBI share one format: black or blue ink on white paper, 240 by 240 pixels at 200 DPI, saved as a JPG of 20 to 50 KB. NTA's NEET UG asks only for a JPG between 10 and 200 KB.",
      "Uploads fail for three reasons. The picture is the wrong size: a phone camera makes thousands of pixels, not 240. The file is the wrong size, often too big, but just as often too small, because a clean square image compresses below the 20 KB floor. And the background is grey or shadowed, which makes the ridges hard to see and can lead to rejection at verification.",
      "This page fixes all three. It measures the paper across the photo, including the shadow from your hand, and divides it out, so the paper becomes white everywhere while the ink keeps its own darkness. That matters for thumbs. A signature tool decides pixel by pixel whether something is ink, which works for thin strokes but turns the solid centre of a heavily inked thumb into an empty ring. Here the solid part stays solid and the ridges keep their contrast.",
      "Next it crops to the print, centres it in the size the form asks for, and searches for the highest JPEG quality that stays under the maximum. If the best file is still under the minimum, the page adds comment segments to the JPEG. Every image viewer skips them, so the picture is unchanged, but the portal sees a file of the right size. It says when it has done this.",
      "A fingerprint is biometric data. You cannot change it if it leaks, so it should be handled with care. This page does all of its work in your browser, and the image is never uploaded. Close the tab and it is gone."
    ]
  }
};

export default copy;
