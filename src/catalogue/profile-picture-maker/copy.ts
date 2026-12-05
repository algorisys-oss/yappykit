import type { ToolCopy } from '../types';

/** Profile Picture Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Profile Picture Maker: Round-Ready Avatar PNG | YappyKit',
  seoDescription:
    'Make a square profile picture that looks right when cut to a circle. Frame your face, add a background colour or blur and a ring, and preview it round.',
  heroTitle: 'Profile Picture Maker',
  heroNote:
    'Frame a photo in a square that survives the circle every platform cuts, with a background, an optional ring, and a preview at the small sizes people really see.',
  content: {
    howItWorks: [
      'Most platforms ask for a square profile picture and then show it as a circle, cutting off the corners. This page makes that square, with the circle the platform keeps drawn on the preview.',
      'Fill the circle with your face by dragging and zooming, using the same framing as Circle Crop. Or keep the whole photo, such as a logo or a full-length shot, and fill the space around it with a colour or a blurred copy of the photo.',
      'An optional ring is drawn just inside the circle, so it survives the cut. The result is a PNG at 400, 800 or 1024 pixels, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Choose a photo, or paste one with Ctrl+V.',
      'Choose Fill the circle and drag and zoom, or Show the whole photo.',
      'Set a background colour, and add a ring if you want one.',
      'Check the small round previews, pick a size and press Download PNG.',
    ],
    tips: [
      'Check the 32 pixel preview. That is about the size your picture appears next to a comment.',
      'Leave a little space above the head. A face touching the edge of the circle looks cramped.',
      'A ring in a colour that contrasts with your background makes the picture stand out in a busy feed.',
      'Clear the corners only for a site that shows the picture as it is. Platforms that cut the circle themselves need the square.',
    ],
    faqs: [
      {
        q: 'Should a profile picture be square or round?',
        a: 'Square. Instagram, LinkedIn, X, YouTube and most others take a square and cut it to a circle themselves. A round PNG with clear corners helps only where a site shows the file as it is, such as an email signature.',
      },
      {
        q: 'What size should it be?',
        a: '800 pixels is sharp everywhere and small enough for any upload limit. 400 is the least most platforms ask for. 1024 suits sites that show large profile photos.',
      },
      {
        q: 'How is this different from Circle Crop?',
        a: 'Circle Crop cuts a round PNG straight from a photo. This page makes the square a platform expects, with a background for a photo shown whole, a ring, and round previews at small sizes. They share the same drag-and-zoom framing.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. Your photo stays in this browser tab, and the picture is drawn and saved on your device.',
      },
    ],
  },
  article: {
    heading: 'A profile picture that still works at 32 pixels',
    paragraphs: [
      'People mostly see your profile picture tiny: about 32 pixels next to a comment, 48 in a list of messages, perhaps 96 on your profile page. A photo that looks good full screen can turn into a blur of hair and background at those sizes. And every platform cuts the corners off to make a circle, so anything near a corner is lost too.',
      'Take a holiday photo of 3000 × 2000 pixels, with your face in the upper middle and a beach behind you. Choose it, keep the framing on "Fill the circle", and drag the photo until your face sits in the middle of the dashed circle. Zoom in until your head and shoulders fill most of it, with a little space above your hair. Now look at the round previews. At 96 pixels you are clearly you; at 32 pixels your face should still be the thing you notice.',
      'If the beach is busy, a ring helps separate you from it. Tick "Add a ring" and set it to about 4 percent in a colour that contrasts with the photo. The ring is drawn just inside the circle the platform keeps, so it is not cut off. For a company logo instead of a face, choose "Show the whole photo": the logo is fitted whole in the middle, and a background colour fills the rest of the circle.',
      'Pick 800 pixels and press Download PNG. The file is a square. Upload it as it is; Instagram, LinkedIn, X and the rest cut the circle themselves, and the dashed line shows what they keep. Tick "Clear the corners" only for places that show the file exactly as it is, such as an email signature or a slide, where a square photo would look out of place.',
      'The limits. The framing keeps the circle inside the photo, so you cannot zoom out past the photo\'s short side in "Fill the circle"; use "Show the whole photo" for that. If the photo gives fewer pixels than the size you pick, it is enlarged and looks softer, and the page says so. Some platforms add their own border or crop a little differently, so check the result after uploading. Photos over 8000 pixels on a side are refused, because phone browsers run out of memory on them.',
    ],
  },
};

export default copy;
