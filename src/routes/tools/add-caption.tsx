import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, FieldLabel, SelectField } from '../../components/DesignControls';
import { ErrorNote, FORMAT_LABEL, ImagePicker, Pills, PlanNote, SourceLine, useImageSources } from '../../components/ImageGeometryShell';
import { SaveNote, ScenePreview, measureText, useSceneDownload } from '../../components/MockupTool';
import { Preview } from '../previews/add-caption';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { extFor, geometryName, outputType } from '@core/image/geometry/plan';
import { CAPTION_DEFAULTS, CAPTION_SIZES, captionScene, type CaptionSize, type Place } from '@core/image/caption/band';
import { FONTS, type FontId } from '@core/image/text-overlay/boxes';
import copy from '../../catalogue/add-caption/copy';

/**
 * Add Caption (English only; see src/catalogue). A band of text above or
 * below the picture, or over its bottom edge, sized from the picture's width
 * and wrapped to fit. The preview is the download's own drawing, scaled down.
 */

/** The overlay reads as a dark lower third by default; a band outside the picture as a white card. */
const CARD = { band: '#ffffff', ink: '#111111' };
const LOWER_THIRD = { band: '#000000', ink: '#ffffff' };

export default function AddCaption() {
  useSeo('add-caption', copy);
  const input = useImageSources({ multiple: false });
  const save = useSceneDownload();
  const [text, setText] = createSignal('');
  const [place, setPlace] = createSignal<Place>(CAPTION_DEFAULTS.place);
  const [size, setSize] = createSignal<CaptionSize>(CAPTION_DEFAULTS.size);
  const [font, setFont] = createSignal<FontId>(CAPTION_DEFAULTS.font);
  const [align, setAlign] = createSignal<'left' | 'center'>(CAPTION_DEFAULTS.align);
  const [band, setBand] = createSignal(CARD.band);
  const [ink, setInk] = createSignal(CARD.ink);

  const source = () => input.sources()[0] ?? null;
  const scene = createMemo(() => {
    const s = source();
    if (!s) return null;
    const stack = FONTS.find((f) => f.id === font())!.stack;
    return captionScene(s.image, text(), { place: place(), size: size(), font: font(), align: align(), band: band(), ink: ink() }, (t, px) =>
      measureText(t, px, stack),
    );
  });
  const type = () => outputType(source()?.type ?? '');

  /** Swap to the other default colours when moving in or out of the picture, unless the visitor chose their own. */
  function choosePlace(p: Place) {
    const from = place() === 'overlay' ? LOWER_THIRD : CARD;
    const to = p === 'overlay' ? LOWER_THIRD : CARD;
    if (band() === from.band && ink() === from.ink) {
      setBand(to.band);
      setInk(to.ink);
    }
    setPlace(p);
  }

  const area = 'box-border block w-full resize-y rounded border border-border bg-bg p-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="add-caption" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="add-caption-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>
        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <div>
          <FieldLabel for="add-caption-text" hint="Press Enter to start a new line">Caption</FieldLabel>
          <textarea id="add-caption-text" rows={2} value={text()} onInput={(e) => setText(e.currentTarget.value)} class={area} />
        </div>
        <Pills<Place>
          label="Where the caption goes"
          options={[{ value: 'below', label: 'Below the picture' }, { value: 'above', label: 'Above the picture' }, { value: 'overlay', label: 'Over the bottom edge' }]}
          value={place()}
          onChange={choosePlace}
        />
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <Pills<CaptionSize> label="Text size" options={CAPTION_SIZES.map((s) => ({ value: s.id, label: s.label }))} value={size()} onChange={setSize} />
          <Pills<'left' | 'center'> label="Line up the text" options={[{ value: 'center', label: 'Centre' }, { value: 'left', label: 'Left' }]} value={align()} onChange={setAlign} />
          <SelectField<FontId> id="add-caption-font" label="Font" value={font()} options={FONTS.map((f) => ({ value: f.id, label: f.label }))} onChange={setFont} />
          <span />
          <ColorField id="add-caption-band" label="Band colour" value={band()} onChange={setBand} />
          <ColorField id="add-caption-ink" label="Text colour" value={ink()} onChange={setInk} />
        </div>

        <Show when={scene()}>
          {(sc) => (
            <>
              <ScenePreview scene={sc()} images={[source()!.image]} label="The captioned picture, as it will be saved" />
              <PlanNote>
                Result: {sc().width} × {sc().height} pixels, {FORMAT_LABEL[type()]}.{' '}
                {sc().lines.length === 0
                  ? 'Type a caption to add the band.'
                  : `The caption is ${sc().lines.length} ${sc().lines.length === 1 ? 'line' : 'lines'} of ${sc().size} px text${place() === 'overlay' ? ', over the picture' : ''}.`}
              </PlanNote>
              <Button
                onClick={() => void save.save(sc(), [source()!.image], geometryName(source()!.name, 'captioned', extFor(type())), type(), type() === 'image/png' ? undefined : 0.92)}
                disabled={save.busy()}
              >
                {save.busy() ? 'Saving…' : `Download ${FORMAT_LABEL[type()]}`}
              </Button>
            </>
          )}
        </Show>
        <SaveNote save={save} />
      </div>
      <ToolContent route="add-caption" copy={copy} />
    </main>
  );
}
