import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/image-dithering';
import copy from '../../catalogue/image-dithering/copy';

/** Image Dithering (English only; see src/catalogue). Presets on the shared image-effect shell; effect in core/image/pixels/effects-art. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="image-dithering"
      copy={copy}
      preview={Preview}
      effect="dither"
      suffix="dithered"
      presets={[
        { label: 'Black and white', value: { palette: 'bw', method: 'floyd', dot: 0.15 }, hint: 'Two colours only, with Floyd-Steinberg spreading the error, like an early Mac screen.' },
        { label: 'Crisp mono', value: { palette: 'bw', method: 'atkinson', dot: 0.15 }, hint: 'Atkinson dithering: cleaner highlights and deeper shadows than Floyd-Steinberg.' },
        { label: 'Pattern', value: { palette: 'bw', method: 'ordered', dot: 0.25 }, hint: 'Ordered (Bayer) dithering: a regular cross-hatch pattern instead of noise.' },
        { label: 'Four greys', value: { palette: 'gray4', method: 'floyd', dot: 0.2 }, hint: 'Black, white and two greys.' },
        { label: 'Handheld green', value: { palette: 'handheld', method: 'ordered', dot: 0.4 }, hint: 'Four shades of green, as on an old handheld game screen.' },
        { label: 'Four-colour PC', value: { palette: 'cga', method: 'floyd', dot: 0.3 }, hint: 'Black, cyan, magenta and white, the palette of early PC graphics.' },
        { label: 'Eight colours', value: { palette: 'rgb8', method: 'floyd', dot: 0.2 }, hint: 'Pure red, green, blue, their mixes, black and white.' },
      ]}
      presetsLabel="Look"
      fineTune={{
        label: 'Dot size, % of the long side',
        min: 0.05,
        max: 1.5,
        step: 0.05,
        unit: '%',
        read: (p) => p.dot,
        write: (n, p) => ({ ...p, dot: n }),
      }}
      note="Dithering limits the picture to a few colours and fakes the rest with patterns of dots. Bigger dots give a chunkier, more retro look; the smallest size is one pixel."
    />
  );
}
