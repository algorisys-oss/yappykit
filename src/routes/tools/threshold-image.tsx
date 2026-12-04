import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/threshold-image';
import copy from '../../catalogue/threshold-image/copy';
import { otsuLevel } from '@core/image/pixels/effects';

/** Threshold Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="threshold-image"
      copy={copy}
      preview={Preview}
      effect="threshold"
      suffix="bw"
      presets={[
        { label: 'Auto', value: 'auto', hint: 'Works out where ink ends and paper begins for this image.' },
        { label: 'Keep faint lines', value: 190, hint: 'Pencil and light ink stay black. Shadows on the paper may turn black too.' },
        { label: 'Clean background', value: 110, hint: 'Grey paper and shadows turn white. Very light strokes may fade out.' },
      ]}
      fineTune={{
        label: 'Cut-off brightness (0 to 255)',
        min: 1,
        max: 255,
        read: (p, preview) => (p === 'auto' ? otsuLevel(preview) : p),
        write: (n) => Math.round(n),
      }}
      note="Pixels darker than the cut-off turn black and the rest turn white. On a phone photo of a page, light the page evenly: a shadow across it is darker than the paper around it and may come out black."
    />
  );
}
