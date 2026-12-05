import type { ToolCopy } from '../types';

/** GIF Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'GIF Maker: Turn Pictures into an Animated GIF | YappyKit',
  seoDescription:
    'Make an animated GIF from photos or screenshots. Put them in order, pick how long each shows, the size and how often it loops. Runs in your browser, no upload.',
  heroTitle: 'GIF Maker',
  heroNote:
    'Add two or more pictures, put them in order, and choose how long each one shows. You get an animated GIF that plays in any chat app or page. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each picture becomes one frame of the GIF, in the order shown. Every frame stays on screen for the time you pick, from 0.1 seconds to 2 seconds.',
      'The GIF takes the shape of the first picture, at the size you choose. Pictures of another shape are fitted inside it, centred on white.',
      'A GIF can show only 256 colours at once, so one palette is built from all your pictures together and the colours are blended with fine dithering. ffmpeg does this in your browser tab.',
    ],
    steps: [
      'Add your pictures. You can add more at any time; PNG, JPEG, WebP, GIF and BMP all work.',
      'Put them in order with the arrows, and remove any you do not want.',
      'Pick how long each picture shows, the size and how many times it plays.',
      'Press Make GIF, check the result on the page, and download it.',
    ],
    tips: [
      'For a slideshow of photos, 1 or 2 seconds a picture is easy to follow. For a flip-book animation, 0.1 seconds looks like motion.',
      'Small (320 px) keeps the file small enough for most chat apps. Photos make bigger GIFs than screenshots, because they have more colours and detail.',
      'Use pictures of the same shape to avoid white bars at the sides or top.',
      'To make a GIF from a video clip instead, use Video to GIF, which can also aim for a file size.',
    ],
    faqs: [
      {
        q: 'Are my pictures uploaded?',
        a: 'No. The GIF is made by ffmpeg compiled to WebAssembly in your browser tab. The pictures are read from your device and the GIF is saved back to it.',
      },
      {
        q: 'Why do my photos look grainy in the GIF?',
        a: 'A GIF can use only 256 colours. A photo has many thousands, so the missing ones are made by mixing nearby colours in a fine pattern. That is a limit of the GIF format; WebP or a short video keeps more colour.',
      },
      {
        q: 'What do the play options mean?',
        a: 'Forever loops without end, which is what most GIFs do. 3 times plays three times and stops. Once plays once and stops on the last picture. Some apps loop every GIF forever whatever the file says.',
      },
      {
        q: 'How many pictures can I use?',
        a: 'Up to 150. Past that, the pictures and the GIF together can run out of memory in a phone browser.',
      },
      {
        q: 'Does it keep transparency?',
        a: 'No. Transparent areas become white. In a GIF, a see-through pixel shows the frame before it, so transparent pictures in a slideshow leave ghosts behind.',
      },
    ],
  },
  article: {
    heading: 'Making a GIF from pictures: timing, one shared palette and the white background',
    paragraphs: [
      'A GIF from pictures is a flip-book. Each picture is one page, and each page stays up for a set time before the next. This page asks for that time directly, as seconds per picture, because that is how you think about a slideshow: three photos at 1 second each is a 3 second GIF. Under the hood the GIF format counts in hundredths of a second, and the page writes each frame\'s time in those units. Left to the engine\'s defaults, half-second frames come out as 0.52, 0.48 and 0.48 seconds, so the page sets the timing itself and each frame gets exactly the time you chose.',
      'The pictures rarely match in size. A phone photo, a screenshot and a downloaded image can all have different shapes. The GIF takes the shape of the first picture, scaled to the size you pick, and every other picture is fitted inside that frame without stretching, centred on white. Small is 320 pixels on the long side, which suits chat apps; Up to 1000 px keeps more detail for a page or a slide. A picture is never enlarged beyond its own size.',
      'Colour is where GIFs struggle. Each frame can use at most 256 colours, and a photograph has tens of thousands. So the page builds one palette from all the pictures together, picking the 256 colours that best cover what is actually there, and then blends the missing shades with error diffusion dithering, a fine pattern that reads as smooth tone from a normal distance. One shared palette also stops colours shifting from frame to frame. Transparent areas are filled with white, because in a GIF a see-through pixel shows whatever the previous frame left, and a transparent logo in a slideshow would leave a trail.',
      'All of this runs in ffmpeg compiled to WebAssembly in your browser tab. The engine downloads once, about 10 MB, and your pictures are never uploaded.',
      'The GIF format has real limits that no tool can remove. Photos with smooth gradients look grainy in 256 colours. GIF files are large for what they show: ten photos at 640 pixels can easily pass 2 MB, where a short MP4 would be a fraction of that. Every picture shows for the same time here; there is no per-picture timing, no fades between pictures and no text. And some apps ignore the loop setting and loop every GIF forever.',
    ],
  },
};

export default copy;
