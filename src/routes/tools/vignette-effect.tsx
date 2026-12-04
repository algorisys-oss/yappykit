import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/vignette-effect';
import copy from '../../catalogue/vignette-effect/copy';

/** Vignette Effect (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="vignette-effect"
      copy={copy}
      preview={Preview}
      effect="vignette"
      suffix="vignette"
      presets={[
        { label: 'Subtle', value: 0.3, hint: 'The corners darken a little. Most people will not notice it, only the focus.' },
        { label: 'Classic', value: 0.55, hint: 'Darker corners that draw the eye to the middle, like an old lens.' },
        { label: 'Dramatic', value: 0.85, hint: 'The corners fall almost to black. Good for a moody portrait.' },
        { label: 'Soft white edges', value: -0.6, hint: 'The edges fade towards white, for a light, dreamy look.' },
      ]}
      initial={1}
      fineTune={{
        label: 'Edge strength (below 0 lightens)',
        min: -100,
        max: 100,
        unit: '%',
        read: (p) => Math.round(p * 100),
        write: (n) => n / 100,
      }}
      note="The fade is an oval that fits the frame and is measured from the picture's own width and height, so the preview and the full-size download match. An oval in the middle, about half the width and half the height, is never touched."
    />
  );
}
