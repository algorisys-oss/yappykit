import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/invert-image';
import copy from '../../catalogue/invert-image/copy';

/** Invert Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="invert-image"
      copy={copy}
      preview={Preview}
      effect="invert"
      suffix="inverted"
      presets={[
        { label: 'Colour negative', value: 'colour', hint: 'Each colour becomes its opposite: blue turns orange, white turns black.' },
        { label: 'Black and white negative', value: 'mono', hint: 'Grey first, then flipped: light becomes dark and nothing else changes.' },
      ]}
    />
  );
}
