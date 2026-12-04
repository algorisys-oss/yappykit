import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/posterize-image';
import copy from '../../catalogue/posterize-image/copy';

/** Posterize Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="posterize-image"
      copy={copy}
      preview={Preview}
      effect="posterize"
      suffix="posterized"
      presets={[
        { label: 'Subtle', value: 12, hint: 'Smooth skies start to show bands. Most of the photo looks normal.' },
        { label: 'Poster', value: 6, hint: 'Flat areas of colour, like a screen-printed poster.' },
        { label: 'Pop art', value: 3, hint: 'Bold, loud colours: at most 27 of them in the whole image.' },
      ]}
      initial={1}
      fineTune={{ label: 'Levels per colour channel', min: 2, max: 32, read: (p) => p, write: (n) => Math.round(n) }}
    />
  );
}
