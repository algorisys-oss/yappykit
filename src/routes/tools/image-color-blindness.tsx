import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/image-color-blindness';
import copy from '../../catalogue/image-color-blindness/copy';

/** Color Blindness Check (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="image-color-blindness"
      copy={copy}
      preview={Preview}
      effect="colorBlindness"
      suffix="colorblind"
      presetsLabel="See it as someone with"
      presets={[
        { label: 'Deuteranopia', value: 'deuteranopia', hint: 'No green-sensing cones. The most common kind: red and green look alike.' },
        { label: 'Protanopia', value: 'protanopia', hint: 'No red-sensing cones. Red and green look alike, and reds look dark.' },
        { label: 'Tritanopia', value: 'tritanopia', hint: 'No blue-sensing cones. Rare. Blue and green look alike, and yellow turns pink.' },
        { label: 'Achromatopsia', value: 'achromatopsia', hint: 'No working cones at all. Very rare. Only brightness is left.' },
      ]}
      note="Each view shows the full form of that type. The milder forms, where a cone type works but is shifted, are more common, and look somewhere between this and the original. Use the result to check that nothing in your design is told apart by colour alone."
    />
  );
}
