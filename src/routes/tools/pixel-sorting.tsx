import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/pixel-sorting';
import copy from '../../catalogue/pixel-sorting/copy';

/** Pixel Sorting (English only; see src/catalogue). Presets on the shared image-effect shell; effect in core/image/pixels/effects-art. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="pixel-sorting"
      copy={copy}
      preview={Preview}
      effect="pixelSort"
      suffix="pixel-sorted"
      presets={[
        { label: 'Melt the midtones', value: { by: 'brightness', axis: 'columns', low: 60, high: 200 }, hint: 'Midtones streak downwards; deep shadows and bright highlights hold the shape.' },
        { label: 'Sideways streaks', value: { by: 'brightness', axis: 'rows', low: 60, high: 200 }, hint: 'The same, across the picture.' },
        { label: 'Highlights only', value: { by: 'brightness', axis: 'columns', low: 150, high: 255 }, hint: 'Only the bright parts, such as sky, are sorted.' },
        { label: 'Rainbow by hue', value: { by: 'hue', axis: 'rows', low: 40, high: 230 }, hint: 'Sorted by colour instead of brightness, for bands of hue.' },
        { label: 'Everything', value: { by: 'brightness', axis: 'columns', low: 0, high: 255 }, hint: 'Every column sorted top to bottom: the photo becomes a gradient.' },
      ]}
      presetsLabel="Look"
      fineTune={{
        label: 'Sort pixels brighter than',
        min: 0,
        max: 250,
        step: 5,
        read: (p) => p.low,
        write: (n, p) => ({ ...p, low: Math.min(n, p.high) }),
      }}
      note="Pixels inside the brightness range are sorted along each row or column, dark to light; everything else stays in place, which is what keeps the picture recognisable. Lower the slider to sort more of the image."
    />
  );
}
