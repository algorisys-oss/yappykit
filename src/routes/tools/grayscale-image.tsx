import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/grayscale-image';
import copy from '../../catalogue/grayscale-image/copy';

/** Grayscale Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="grayscale-image"
      copy={copy}
      preview={Preview}
      effect="grayscale"
      suffix="grayscale"
      presets={[
        { label: 'Black and white', value: 1, hint: 'Each colour becomes the grey of its brightness, as the eye judges it.' },
        { label: 'Muted colour', value: 0.6, hint: 'Most of the colour drained out; a little still shows.' },
        { label: 'Faded', value: 0.3, hint: 'Colours kept, but calmer, like an old print.' },
      ]}
      fineTune={{ label: 'Strength', min: 0, max: 100, unit: '%', read: (p) => Math.round(p * 100), write: (n) => n / 100 }}
    />
  );
}
