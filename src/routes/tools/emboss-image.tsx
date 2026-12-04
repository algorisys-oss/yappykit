import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/emboss-image';
import copy from '../../catalogue/emboss-image/copy';

/** Emboss Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="emboss-image"
      copy={copy}
      preview={Preview}
      effect="emboss"
      suffix="emboss"
      presets={[
        { label: 'Soft relief', value: { from: 'top-left', depth: 1, size: 0.1 }, hint: 'Light from the top left, a shallow relief like a coin.' },
        { label: 'Deep relief', value: { from: 'top-left', depth: 2.5, size: 0.2 }, hint: 'Higher ridges and darker shadows. Strong edges turn white and black.' },
        { label: 'Pressed in', value: { from: 'bottom-right', depth: 1.5, size: 0.15 }, hint: 'Light from the bottom right, so shapes look stamped into the surface.' },
      ]}
      fineTune={{
        label: 'Depth',
        min: 25,
        max: 400,
        step: 25,
        unit: '%',
        read: (p) => Math.round(p.depth * 100),
        write: (n, p) => ({ ...p, depth: n / 100 }),
      }}
      note="The relief is read from brightness, so the result is grey. Flat areas of any colour become the same mid-grey; only edges and texture stand out."
    />
  );
}
