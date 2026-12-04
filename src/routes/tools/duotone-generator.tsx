import { createMemo, createSignal } from 'solid-js';
import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/duotone-generator';
import copy from '../../catalogue/duotone-generator/copy';

const CUSTOM = 'Your colours';
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Duotone Effect (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  const [dark, setDark] = createSignal('#1b264f');
  const [light, setLight] = createSignal('#ff8a65');
  // The colour fields build the last preset; changing one chooses it, so the preview follows.
  let choose: (index: number) => void = () => {};
  const presets = createMemo(() => [
    { label: 'Navy and coral', value: { dark: [27, 38, 79], light: [255, 138, 101] }, hint: 'Deep blue shadows, warm coral highlights.' },
    { label: 'Purple and yellow', value: { dark: [62, 20, 96], light: [255, 214, 10] }, hint: 'The bold poster look of music and festival artwork.' },
    { label: 'Teal and cream', value: { dark: [0, 62, 70], light: [244, 236, 214] }, hint: 'Calm and printed-looking, like a two-ink risograph.' },
    { label: 'Black and red', value: { dark: [20, 10, 10], light: [230, 57, 70] }, hint: 'Hard and graphic. Shadows go black, light areas go red.' },
    { label: CUSTOM, value: { dark: rgb(dark()), light: rgb(light()) }, hint: 'The dark colour replaces black and the light colour replaces white.' },
  ]);
  const field = 'h-10 w-14 shrink-0 cursor-pointer rounded border border-border bg-bg p-1';

  return (
    <ImageEffectTool
      tool="duotone-generator"
      copy={copy}
      preview={Preview}
      effect="duotone"
      suffix="duotone"
      presetsLabel="Colour pair"
      presets={presets()}
      control={(api) => (choose = api.choose)}
      note={
        <div class="space-y-3">
          <p class="m-0 text-sm font-medium text-fg">Your colours</p>
          <div class="flex flex-wrap gap-4">
            <label class="flex items-center gap-2 text-sm text-fg">
              <input
                type="color"
                value={dark()}
                class={field}
                onInput={(e) => {
                  setDark(e.currentTarget.value);
                  choose(presets().length - 1);
                }}
              />
              Shadow colour
            </label>
            <label class="flex items-center gap-2 text-sm text-fg">
              <input
                type="color"
                value={light()}
                class={field}
                onInput={(e) => {
                  setLight(e.currentTarget.value);
                  choose(presets().length - 1);
                }}
              />
              Highlight colour
            </label>
          </div>
          <p class="m-0">
            Each pixel's brightness picks a point on a straight line between the two colours. A dark shadow colour and
            a light highlight colour keep the picture readable; two colours of the same brightness flatten it.
          </p>
        </div>
      }
    />
  );
}
