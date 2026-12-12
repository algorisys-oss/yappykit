import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/fisheye-filter';
import copy from '../../catalogue/fisheye-filter/copy';

/** Fisheye Filter (English only; see src/catalogue). Presets on the shared image-effect shell; effect in core/image/pixels/effects-art. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="fisheye-filter"
      copy={copy}
      preview={Preview}
      effect="fisheye"
      suffix="fisheye"
      presets={[
        { label: 'Gentle bulge', value: 0.35, hint: 'The middle swells a little, like a wide door viewer.' },
        { label: 'Fisheye', value: 0.8, hint: 'A strong bulge, like a fisheye lens.' },
        { label: 'Big nose', value: 1.5, hint: 'Exaggerated: the centre balloons out. Fun for faces.' },
        { label: 'Pinch', value: -0.5, hint: 'The opposite: the middle is squeezed inwards.' },
      ]}
      initial={1}
      fineTune={{
        label: 'Strength (below 0 pinches)',
        min: -0.8,
        max: 2,
        step: 0.05,
        read: (p) => p,
        write: (n) => n,
      }}
      note="The lens is a circle as wide as the shorter side, centred on the photo. Outside the circle nothing moves, so crop the photo first to put the subject in the middle."
    />
  );
}
