import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/gamma-correction';
import copy from '../../catalogue/gamma-correction/copy';
import { autoGamma } from '@core/image/pixels/effects-tone';

const twoPlaces = (n: number) => Math.round(n * 100) / 100;

/** Gamma Correction (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="gamma-correction"
      copy={copy}
      preview={Preview}
      effect="gamma"
      suffix="gamma"
      presets={[
        { label: 'Auto balance', value: 'auto', hint: 'Moves the average brightness of this photo towards mid-grey.' },
        { label: 'Lift shadows', value: 1.8, hint: 'Opens up a dark photo. Black and white stay where they are.' },
        { label: 'Brighten midtones', value: 1.3, hint: 'A gentle lift for a photo that is a little dull.' },
        { label: 'Deepen midtones', value: 0.75, hint: 'Richer, darker middle tones for a washed-out photo.' },
      ]}
      fineTune={{
        label: 'Gamma (above 1 is brighter)',
        min: 0.3,
        max: 3,
        step: 0.05,
        read: (p, preview) => twoPlaces(p === 'auto' ? autoGamma(preview) : p),
        write: (n) => n,
      }}
      note="Gamma bends the middle of the brightness scale and leaves both ends pinned. Pure black stays black and pure white stays white, so nothing burns out the way it does with a plain brightness slider."
    />
  );
}
