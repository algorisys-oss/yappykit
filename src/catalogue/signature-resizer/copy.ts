import type { ToolCopy } from '../types';

/** Signature Resizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Signature Resizer: 140 × 60, 10–20 KB, No Upload | YappyKit',
  seoDescription:
    'Resize a signature for an exam form: the right pixels, a JPEG between the minimum and maximum KB, on white paper. Done on your device, never uploaded.',
  heroTitle: 'Resize a signature for an exam form',
  heroNote:
    'Add a photo of your signature and choose the form. This page makes the paper white, crops to the ink and saves a JPEG at the size and KB range the form asks for. The picture never leaves your device.',
  content: {
    howItWorks: [
      'Application forms for bank, SSC, UPSC and NEET exams each set their own rules for the signature: a pixel size, a file type and a file size between a minimum and a maximum. Choose the form and the page works to those numbers. If yours is not listed, choose Custom and type the numbers from your notification.',
      'First the paper is cleaned up. Each pixel is compared with the brightness around it, so ink is kept and paper is made white even when part of the photo is in shadow. The picture is then cropped to the ink with a small margin, which is what a signature box expects.',
      'Then the signature is centred in the frame and saved as a JPEG. A binary search finds the best quality under the maximum. The maximum is read as thousands of bytes and the minimum as 1,024-byte kilobytes, so the file is inside the range however the portal counts.',
      'A clean signature at 140 × 60 pixels is often only 4 to 6 KB, even at the best quality, so it falls under a 10 KB minimum. When that happens, blank comment data is added inside the JPEG to reach the minimum. Every image viewer skips it, so the picture is unchanged. The page tells you when it has done this.',
    ],
    steps: [
      'Sign on plain white paper with a dark pen, and photograph or scan it in good light.',
      'Add the picture here, or paste it.',
      'Choose the form, or Custom with your form’s own numbers.',
      'Check the preview. If strokes are missing, choose “Faint pen or pencil”. If the paper texture shows, choose “Bold marker, grainy paper”.',
      'Download the JPEG and upload it to the form.',
    ],
    tips: [
      'Sign larger than usual and fill most of the photo with the signature. More pixels of ink give a cleaner result at a small size.',
      'Many forms ask for black or blue ink. If you signed in another colour, choose Black or Blue under Ink colour.',
      'Do not sign in capital letters if the notification forbids it. Several exam bodies reject a signature written in capitals.',
      'Check the notification for your exam and year. The presets were checked on the date shown, but limits change between cycles.',
    ],
    faqs: [
      {
        q: 'What is the signature size for IBPS and SBI forms?',
        a: 'The bank exam notifications ask for a signature of 140 × 60 pixels as a JPEG between 10 KB and 20 KB, in black ink on white paper. Choose “IBPS, SBI, RRB banks” and the page makes exactly that. Check your own notification, because a few exams set different numbers.',
      },
      {
        q: 'Why does the portal say my signature is too small?',
        a: 'Because it is under the minimum file size. A clean signature has little detail, so even at the best quality it can be only a few KB. This page adds blank comment data inside the JPEG to reach the minimum without changing the picture, and says so when it does.',
      },
      {
        q: 'Is adding padding to the file allowed?',
        a: 'The padding is a standard part of the JPEG format, a comment block that viewers ignore. The minimum exists to reject over-compressed, blurry scans. Here the picture is saved at the best quality the maximum allows, so the reason for the minimum is met.',
      },
      {
        q: 'Is my signature uploaded anywhere?',
        a: 'No. The picture is cleaned up, resized and saved inside this browser tab. No request carries it, which you can check on the Network tab of your browser’s developer tools.',
      },
    ],
  },
  article: {
    heading: 'The minimum file size problem, and why lowering quality makes it worse',
    paragraphs: [
      'Most signature resizers only know about the maximum. They lower the JPEG quality until the file fits under 20 KB and stop. For a signature that is rarely the problem. A signature is thin dark strokes on white, which a JPEG stores very efficiently. At 140 × 60 pixels, 8,400 pixels in all, a clean signature saved at the best quality is usually 4 to 6 KB.',
      'So when a form says 10 to 20 KB, the usual failure is the minimum. The portal says the file is too small, and the advice people find is to raise the quality, which is already at its highest, or to make the picture bigger, which the form does not allow. Some people scan the signature with a grey background so the file gets bigger, which also makes it harder to read.',
      'JPEG files have a place for data that is not part of the picture. A comment segment, marker 0xFFFE, can hold up to 65,533 bytes, and a file can have several. Every viewer and every image library skips them. This page adds blank comment segments right after the start of the file until it reaches the minimum, which this page reads as 1,024 bytes per KB to be safe. The picture data is the same bytes it was before.',
      'The two ends of the range are read differently on purpose. Portals count a kilobyte as either 1,000 or 1,024 bytes and rarely say which. For 10 to 20 KB, this page aims at no less than 10,240 bytes and no more than 20,000 bytes. A file in that range passes both kinds of portal.',
      'The cleaned paper matters as much as the size. A phone photo of white paper is rarely white: it is grey in the shadow of your hand and warm under a bulb. The clean-up compares each pixel with the brightness around it, so it keeps the ink and whitens the paper in both places, then crops to the ink. Check the preview before you download, and if a light stroke has gone missing, choose “Faint pen or pencil”.',
    ],
  },
};

export default copy;
