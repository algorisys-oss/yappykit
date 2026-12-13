import { createSignal } from 'solid-js';
import { Pills } from '../../components/ImageGeometryShell';
import FormScanResizer from '../../components/FormScanResizer';
import { Preview } from '../previews/signature-resizer';
import type { InkChoice, Sensitivity } from '@core/image/keyout/signature';
import { SIGNATURE_PRESETS } from '@core/photo/signature';
import copy from '../../catalogue/signature-resizer/copy';

/**
 * Signature Resizer (English only; see src/catalogue).
 *
 * The paper clean-up is Signature Extractor's thresholding: strokes are thin,
 * so ink is whatever is clearly darker than its own neighbourhood.
 */
const PENS: ReadonlyArray<{ value: Sensitivity; label: string }> = [
  { value: 'faint', label: 'Faint pen or pencil' },
  { value: 'normal', label: 'Normal pen' },
  { value: 'bold', label: 'Bold marker, grainy paper' },
];
const INKS: ReadonlyArray<{ value: InkChoice; label: string }> = [
  { value: 'keep', label: 'Keep the ink colour' },
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
];

export default function Tool() {
  const [pen, setPen] = createSignal<Sensitivity>('normal');
  const [ink, setInk] = createSignal<InkChoice>('keep');
  return (
    <FormScanResizer
      tool="signature-resizer"
      copy={copy}
      preview={Preview}
      id="signature"
      short="sig"
      presets={SIGNATURE_PRESETS}
      word="signature"
      fileWord="signature"
      hint="A photo or scan of your signature on plain paper. JPEG, PNG, HEIC and most other pictures. Nothing is uploaded."
      cleanLabel="Make the paper white and crop to the signature"
      controls={() => (
        <>
          <Pills label="The pen" options={PENS} value={pen()} onChange={setPen} />
          <Pills label="Ink colour" options={INKS} value={ink()} onChange={setInk} />
        </>
      )}
      cleanKey={() => `${pen()}-${ink()}`}
      request={(raster) => ({ kind: 'signature', raster, options: { ink: ink(), sensitivity: pen(), crop: true } })}
      noInk="No ink was found, so the picture is used as it is. Try “Faint pen or pencil”, or a photo with the signature larger in the frame."
    />
  );
}
