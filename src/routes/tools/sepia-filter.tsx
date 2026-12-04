import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/sepia-filter';
import copy from '../../catalogue/sepia-filter/copy';

/** Sepia Filter (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="sepia-filter"
      copy={copy}
      preview={Preview}
      effect="sepia"
      suffix="sepia"
      presets={[
        { label: 'Warm tint', value: 0.35, hint: 'A touch of brown; the original colours still show.' },
        { label: 'Old photo', value: 0.75, hint: 'Mostly brown, with a trace of the original colour.' },
        { label: 'Full sepia', value: 1, hint: 'Every pixel in shades of brown, like a print from 1900.' },
      ]}
      initial={1}
      fineTune={{ label: 'Strength', min: 0, max: 100, unit: '%', read: (p) => Math.round(p * 100), write: (n) => n / 100 }}
    />
  );
}
