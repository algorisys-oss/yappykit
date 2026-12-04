import { createMemo, createSignal } from 'solid-js';
import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/colorize-image';
import copy from '../../catalogue/colorize-image/copy';

const CUSTOM = 'Your colour';
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Colorize Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  const [colour, setColour] = createSignal('#c06c84');
  // The colour fields build the last preset; changing one chooses it, so the preview follows.
  let choose: (index: number) => void = () => {};
  const presets = createMemo(() => [
    { label: 'Warm brown', value: { colour: [176, 122, 70], amount: 1 }, hint: 'A toned print in warm brown, like a sepia or gold toner.' },
    { label: 'Cyanotype blue', value: { colour: [40, 95, 170], amount: 1 }, hint: 'The deep Prussian blue of a cyanotype or blueprint.' },
    { label: 'Rose', value: { colour: [200, 110, 130], amount: 1 }, hint: 'A soft pink wash over the whole picture.' },
    { label: 'Light tint', value: { colour: [176, 122, 70], amount: 0.4 }, hint: 'Warm brown at 40%, so the original colours still show through.' },
    { label: CUSTOM, value: { colour: rgb(colour()), amount: 1 }, hint: 'The whole picture in shades of the colour you pick below.' },
  ]);

  return (
    <ImageEffectTool
      tool="colorize-image"
      copy={copy}
      preview={Preview}
      effect="colorize"
      suffix="tinted"
      presetsLabel="Tint"
      presets={presets()}
      control={(api) => (choose = api.choose)}
      fineTune={{
        label: 'Strength',
        min: 0,
        max: 100,
        unit: '%',
        read: (p) => Math.round(p.amount * 100),
        write: (n, current) => ({ ...current, amount: n / 100 }),
      }}
      note={
        <div class="space-y-3">
          <label class="flex items-center gap-2 text-sm font-medium text-fg">
            <input
              type="color"
              value={colour()}
              class="h-10 w-14 shrink-0 cursor-pointer rounded border border-border bg-bg p-1"
              onInput={(e) => {
                setColour(e.currentTarget.value);
                choose(presets().length - 1);
              }}
            />
            Tint colour
          </label>
          <p class="m-0">
            This is a one-colour tint. Each pixel keeps its brightness and takes on the tint, so the whole picture comes
            out in shades of one colour. It does not work out the real colours of an old black-and-white photo; that
            needs an AI model, and this tool does not use one.
          </p>
        </div>
      }
    />
  );
}
