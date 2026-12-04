import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/halftone-generator';
import copy from '../../catalogue/halftone-generator/copy';

/** Halftone Generator (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="halftone-generator"
      copy={copy}
      preview={Preview}
      effect="halftone"
      suffix="halftone"
      presets={[
        { label: 'Newspaper', value: { mode: 'mono', size: 1.2 }, hint: 'Black dots on white, set at 45 degrees like a printed photo.' },
        { label: 'Big dots', value: { mode: 'mono', size: 2.5 }, hint: 'Large dots for a bold poster or a T-shirt print.' },
        { label: 'Colour comic', value: { mode: 'cmyk', size: 1.5 }, hint: 'Cyan, magenta, yellow and black dots, each on its own angle, like a comic book.' },
      ]}
      fineTune={{
        label: 'Dot spacing, % of the long side',
        min: 0.5,
        max: 5,
        step: 0.1,
        unit: '%',
        read: (p) => p.size,
        write: (n, p) => ({ ...p, size: n }),
      }}
      note="Each dot covers as much of its cell as the picture is dark there. Colour comic splits colours by a simple formula for the look; it is not a colour separation for a printing press."
    />
  );
}
