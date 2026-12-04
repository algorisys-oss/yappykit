import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/edge-detection';
import copy from '../../catalogue/edge-detection/copy';

/** Edge Detection (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="edge-detection"
      copy={copy}
      preview={Preview}
      effect="edges"
      suffix="edges"
      presets={[
        { label: 'Outlines on white', value: { mode: 'dark-on-white', gain: 2, size: 0.1 }, hint: 'Dark lines on white, like a drawing to trace or colour in.' },
        { label: 'Outlines on black', value: { mode: 'light-on-black', gain: 2, size: 0.1 }, hint: 'Bright lines on black. Stronger edges glow brighter.' },
        { label: 'Colour edges', value: { mode: 'colour', gain: 2, size: 0.1 }, hint: 'Each edge in its own colours on black, so a red-green border shows even at equal brightness.' },
      ]}
      fineTune={{
        label: 'Sensitivity',
        min: 50,
        max: 600,
        step: 25,
        unit: '%',
        read: (p) => Math.round(p.gain * 100),
        write: (n, p) => ({ ...p, gain: n / 100 }),
      }}
      note="Every change in brightness counts as an edge, including noise and texture. A grainy or busy photo gives busy lines; a light blur first, with Blur Image, gives cleaner ones."
    />
  );
}
