import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/image-effects';
import copy from '../../catalogue/image-effects/copy';
import { LOOKS } from '@core/image/pixels/gallery';

/**
 * Image Effects (English only; see src/catalogue): every effect on the site as
 * one list of named looks. The shell runs one effect per page, so the page uses
 * `look`, which runs whichever effect the chosen look names.
 */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="image-effects"
      copy={copy}
      preview={Preview}
      effect="look"
      suffix="effect"
      presetsLabel="Choose a look"
      presets={LOOKS}
      note="Each look here also has its own tool, with more presets and a Fine-tune slider. One look applies at a time; to stack two, download the first and open the file again."
    />
  );
}
