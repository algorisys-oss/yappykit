import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/sharpen-image';
import copy from '../../catalogue/sharpen-image/copy';

/** Sharpen Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="sharpen-image"
      copy={copy}
      preview={Preview}
      effect="sharpen"
      suffix="sharpened"
      presets={[
        { label: 'Gentle', value: { amount: 0.5, radius: 0.1 }, hint: 'Crisper edges with no visible halo. Safe for faces.' },
        { label: 'Crisp', value: { amount: 1, radius: 0.15 }, hint: 'Clearly sharper. Good for text, products and buildings.' },
        { label: 'Strong', value: { amount: 1.8, radius: 0.25 }, hint: 'Very punchy. Light halos may show along strong edges.' },
      ]}
      initial={1}
      fineTune={{
        label: 'Strength',
        min: 0,
        max: 300,
        step: 5,
        unit: '%',
        read: (p) => Math.round(p.amount * 100),
        write: (n, p) => ({ ...p, amount: n / 100 }),
      }}
      note="Sharpening makes edges stand out. It cannot bring back detail the camera never caught, so a badly out-of-focus photo stays out of focus."
    />
  );
}
