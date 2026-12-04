import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/photo-to-sketch';
import copy from '../../catalogue/photo-to-sketch/copy';

/** Photo to Sketch (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="photo-to-sketch"
      copy={copy}
      preview={Preview}
      effect="sketch"
      suffix="sketch"
      presets={[
        { label: 'Pencil', value: { radius: 0.6, depth: 1 }, hint: 'Fine grey pencil lines on white paper.' },
        { label: 'Soft shading', value: { radius: 1.5, depth: 1 }, hint: 'Wider, softer strokes, as if shaded with the side of the pencil.' },
        { label: 'Bold lines', value: { radius: 0.6, depth: 2.5 }, hint: 'The same lines, much darker, like a soft 6B pencil or charcoal.' },
      ]}
      fineTune={{
        label: 'Line darkness',
        min: 100,
        max: 400,
        step: 25,
        unit: '%',
        read: (p) => Math.round(p.depth * 100),
        write: (n, p) => ({ ...p, depth: n / 100 }),
      }}
      note="Works best on a photo with clear shapes and good light. Flat areas turn to white paper, so a dim, low-contrast photo may come out faint."
    />
  );
}
