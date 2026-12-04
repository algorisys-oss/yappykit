import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/hue-shift';
import copy from '../../catalogue/hue-shift/copy';

/** Hue Shift (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="hue-shift"
      copy={copy}
      preview={Preview}
      effect="hueShift"
      suffix="hue"
      presets={[
        { label: 'Nudge (30°)', value: 30, hint: 'Reds lean orange, greens lean teal. Enough to make a variant of a graphic.' },
        { label: 'A third round (120°)', value: 120, hint: 'Red becomes green, green becomes blue, blue becomes red.' },
        { label: 'Complementary (180°)', value: 180, hint: 'Each colour becomes its opposite on the colour wheel. Red becomes cyan.' },
        { label: 'Two thirds round (240°)', value: 240, hint: 'Red becomes blue, blue becomes green, green becomes red.' },
      ]}
      initial={2}
      fineTune={{ label: 'Turn the colour wheel by', min: 0, max: 359, unit: '°', read: (p) => p, write: (n) => Math.round(n) }}
      note="Only the hue moves. Greys, black and white have no hue, so they stay exactly as they were, and each colour keeps its saturation and lightness."
    />
  );
}
