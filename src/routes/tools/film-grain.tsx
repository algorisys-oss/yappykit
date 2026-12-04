import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/film-grain';
import copy from '../../catalogue/film-grain/copy';

/** Film Grain (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  return (
    <ImageEffectTool
      tool="film-grain"
      copy={copy}
      preview={Preview}
      effect="grain"
      suffix="grain"
      presets={[
        { label: 'Fine grain', value: { strength: 12, size: 0.125 }, hint: 'Barely there up close. Takes the plastic look off a smooth photo.' },
        { label: 'Classic film', value: { strength: 20, size: 0.18 }, hint: 'Visible grain, like a print from fast 35 mm film.' },
        { label: 'Heavy grain', value: { strength: 35, size: 0.3 }, hint: 'Coarse and gritty, like film pushed in the darkroom.' },
      ]}
      initial={1}
      fineTune={{
        label: 'Grain strength (levels of 255)',
        min: 0,
        max: 60,
        read: (p) => p.strength,
        write: (n, p) => ({ ...p, strength: Math.round(n) }),
      }}
      note="The grain is the same every time: the same photo and look give the same file. It is grey, so it adds texture without coloured speckles."
    />
  );
}
