import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/solarize-image';
import copy from '../../catalogue/solarize-image/copy';

/** Solarize Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="solarize-image"
      copy={copy}
      preview={Preview}
      effect="solarize"
      suffix="solarized"
      presets={[
        { label: 'Sabattier', value: 128, hint: 'The bright half of every tone folds back to dark. The classic darkroom look.' },
        { label: 'Highlights only', value: 192, hint: 'Only skies, skin highlights and white walls turn over. Most of the photo stays.' },
        { label: 'Deep fold', value: 64, hint: 'Almost everything turns over; only the deepest shadows stay as they were.' },
      ]}
      fineTune={{
        label: 'Fold-over level (0 to 255)',
        min: 0,
        max: 255,
        read: (p) => p,
        write: (n) => Math.round(n),
      }}
      note="Each red, green and blue value above the fold-over level is turned upside down. Colours split where one channel crosses the level and the others do not, so a colour photo picks up strange, bright hues along its edges."
    />
  );
}
