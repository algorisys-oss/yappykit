import { createSignal } from 'solid-js';
import { Pills } from '../../components/ImageGeometryShell';
import FormScanResizer from '../../components/FormScanResizer';
import { Preview } from '../previews/thumb-impression-resizer';
import { THUMB_PRESETS } from '@core/photo/signature';
import copy from '../../catalogue/thumb-impression-resizer/copy';

/**
 * Thumb Impression Resizer (English only; see src/catalogue).
 *
 * Same form logic as Signature Resizer, with the thumb clean-up: the paper is
 * divided out rather than the ink thresholded, so a solid over-inked core
 * stays solid instead of coming out as a ring.
 */
const INKS: ReadonlyArray<{ value: 'keep' | 'black'; label: string }> = [
  { value: 'keep', label: 'Keep the ink colour' },
  { value: 'black', label: 'Black and white' },
];

export default function Tool() {
  const [ink, setInk] = createSignal<'keep' | 'black'>('keep');
  return (
    <FormScanResizer
      tool="thumb-impression-resizer"
      copy={copy}
      preview={Preview}
      id="thumb"
      short="thumb"
      presets={THUMB_PRESETS}
      word="thumb impression"
      fileWord="thumb"
      hint="A photo or scan of your thumb impression on white paper, with some paper showing around it. JPEG, PNG, HEIC and most other pictures. Nothing is uploaded."
      cleanLabel="Make the paper white and crop to the print"
      controls={() => <Pills label="Ink colour" options={INKS} value={ink()} onChange={setInk} />}
      cleanKey={ink}
      request={(raster) => ({ kind: 'thumb', raster, options: { ink: ink(), crop: true } })}
      noInk="No print was found, so the picture is used as it is. Try a photo with the thumb impression larger in the frame and plain paper around it."
    />
  );
}
