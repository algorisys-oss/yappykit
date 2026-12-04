import type { ToolCopy } from '../types';

/** Color Blindness Check (Image): the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Color Blindness Simulator: Check an Image or Design | YappyKit',
  seoDescription:
    'See a photo, chart or screenshot of your design as people with protanopia, deuteranopia, tritanopia or achromatopsia see it. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Colour Blindness Check',
  heroNote:
    'Upload a photo, a chart or a screenshot of your design and see it the way someone with colour blindness does. Use it to check that nothing is told apart by colour alone. The image never leaves this browser tab.',
  content: {
    howItWorks: [
      'The image is converted from sRGB to linear light, because colour vision responds to light, not to the stored pixel numbers. Then a 3 by 3 matrix is applied and the result is converted back to sRGB.',
      'The matrices are from Machado, Oliveira and Fernandes (2009), at full severity, which models the complete loss of one cone type. Achromatopsia, with no working cones, is shown as the brightness of the light alone.',
      'The preview is a small copy, so you can switch between types at once. The download, a full-size simulated copy, is made in a background worker.',
    ],
    steps: [
      'Take a screenshot of your page, chart, map or palette, or choose any photo. Drop it on the file box or paste it with Ctrl+V.',
      'Click Deuteranopia, Protanopia, Tritanopia and Achromatopsia in turn, and use Show original to compare.',
      'Look for things that only colour tells apart, such as red and green status dots or chart lines. Download a copy to share with your team.',
    ],
    tips: [
      'Red and green next to each other is the classic problem. Add a label, an icon or a pattern, or make one of them clearly darker.',
      'Check charts with Achromatopsia too: if two lines turn the same grey, they also merge when printed in black and white.',
      'Error messages that are only red text are hard to spot for many people. Add an icon or a word such as "Error".',
    ],
    faqs: [
      {
        q: 'Can I use this to check my website or app design?',
        a: 'Yes. Take a screenshot of the page or screen and drop it here. You see the whole design as each type of colour blindness would, which is the quickest way to spot red and green status colours, chart lines or links that only differ by colour.',
      },
      {
        q: 'Is this exactly what a colour blind person sees?',
        a: 'It is a well-tested model, not a recording of anyone\'s vision. Colour vision varies from person to person, and the milder forms, where a cone type is shifted rather than missing, are much more common than the full forms shown here. Treat it as the worst case for each type.',
      },
      {
        q: 'Which type should I check first?',
        a: 'Deuteranopia and protanopia, the red-green types. Between them and their milder forms they cover nearly all colour blindness. Tritanopia and achromatopsia are rare.',
      },
      {
        q: 'Is my image uploaded?',
        a: 'No. It is read, changed and saved inside this browser tab. Nothing is sent to a server, which matters for screenshots of work that is not public yet.',
      },
    ],
  },
  article: {
    heading: 'Checking a design for colour blindness, and how the simulation works',
    paragraphs: [
      'Most people see colour with three kinds of cone cell in the eye, tuned to long, medium and short wavelengths, roughly red, green and blue. Colour blindness is when one kind is missing or shifted. About 1 in 12 men and 1 in 200 women of Northern European descent have a red-green type. That is a large share of the visitors to any website, which is why accessibility guidelines say colour should never be the only way information is shown.',
      'There are four types this tool shows. Protanopia is the loss of the red-sensing cones; reds look dark and are easily confused with greens. Deuteranopia is the loss of the green-sensing cones; red and green also merge, but reds keep more of their brightness. Tritanopia, the loss of the blue-sensing cones, is rare and confuses blue with green and yellow with pink. Achromatopsia, with no working cones at all, is very rare and leaves only brightness.',
      'A worked example shows why the check matters. A typical "error" red, 230, 57, 70, and a typical "success" green, 46, 160, 67, look nothing alike to most people. Simulated for deuteranopia, they become 152, 137, 64 and 149, 136, 74: two almost identical olive browns. A status dashboard that uses only those two colours tells a deuteranope nothing. Adding an icon, a word, or a clear difference in brightness fixes it.',
      'The simulation uses the matrices published by Machado, Oliveira and Fernandes in 2009, which come from a model of how the cone signals combine, at full severity. They are applied in linear light: each sRGB value is first decoded to the amount of light it stands for, the matrix is applied, and the result is encoded back. That step matters. Applied to the stored numbers instead, the same matrix turns pure red into a near-black 39, 29, 0 for a protanope, where the correct result is a dark olive, 109, 95, 0. Achromatopsia is the relative luminance of the light, shown as grey.',
      'The limits are important. This shows the full form of each type, and the milder forms (protanomaly, deuteranomaly and tritanomaly), which are far more common, fall somewhere between the simulation and the original. No model matches every person. A screenshot shows only one state of a design, so hover colours, focus rings and animations need their own screenshots. The tool checks colour, not contrast; for text contrast use the Contrast Checker. The largest image it takes is 24 megapixels.',
    ],
  },
};

export default copy;
