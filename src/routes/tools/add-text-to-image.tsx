import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField, FieldLabel, GhostButton, RangeField, SelectField } from '../../components/DesignControls';
import { ErrorNote, FORMAT_LABEL, ImagePicker, Pills, PlanNote, SourceLine, useImageSources } from '../../components/ImageGeometryShell';
import { SaveNote, ScenePreview, measureText, useSceneDownload } from '../../components/MockupTool';
import { Preview } from '../previews/add-text-to-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { extFor, geometryName, outputType } from '@core/image/geometry/plan';
import { FONTS, clampCentre, hitTest, newBox, placeBox, textScene, type Effect, type FontId, type TextBox } from '@core/image/text-overlay/boxes';
import copy from '../../catalogue/add-text-to-image/copy';

/**
 * Add Text to Image (English only; see src/catalogue).
 *
 * Text boxes are dragged on the preview itself, and the preview is the same
 * drawing as the download, only smaller, so what is placed is what is saved.
 * The picture keeps its own pixel size. Position is also offered as buttons,
 * because a drag is no use from a keyboard.
 */

/** Boxes past this are hard to tell apart on the preview; ten covers a labelled diagram. */
const MAX_BOXES = 10;

export default function AddTextToImage() {
  useSeo('add-text-to-image', copy);
  const input = useImageSources({ multiple: false });
  const save = useSceneDownload();
  const [boxes, setBoxes] = createSignal<TextBox[]>([]);
  const [selected, setSelected] = createSignal(0);
  let drag: { index: number; dx: number; dy: number } | null = null;

  const source = () => input.sources()[0] ?? null;
  // A new picture starts with one box in the middle, ready to type into. Only
  // on a new picture: removing the last box on purpose leaves none.
  createEffect(
    on(source, (s) => {
      if (s && boxes().length === 0) setBoxes([newBox()]);
    }),
  );

  const placed = createMemo(() => {
    const s = source();
    return s ? boxes().map((b) => placeBox(b, s.image.width, s.image.height, measureText)) : [];
  });
  const scene = createMemo(() => {
    const s = source();
    return s ? textScene(s.image, boxes(), measureText) : null;
  });
  const type = () => outputType(source()?.type ?? '');
  const current = () => boxes()[selected()];

  const update = (patch: Partial<TextBox>) => setBoxes((list) => list.map((b, i) => (i === selected() ? { ...b, ...patch } : b)));
  function add() {
    if (boxes().length >= MAX_BOXES) return;
    // Each new box starts a little lower, so it does not hide the one before.
    const y = Math.min(0.9, 0.2 + 0.15 * (boxes().length % 5));
    setBoxes([...boxes(), { ...newBox(), y }]);
    setSelected(boxes().length - 1);
  }
  function remove() {
    setBoxes(boxes().filter((_, i) => i !== selected()));
    setSelected(Math.max(0, selected() - 1));
  }

  function pointer(kind: 'down' | 'move' | 'up', x: number, y: number, e: PointerEvent) {
    const s = source();
    if (!s) return;
    if (kind === 'down') {
      const hit = hitTest(placed().map((p) => p.bounds), x, y);
      if (hit < 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setSelected(hit);
      const b = boxes()[hit]!;
      drag = { index: hit, dx: b.x * s.image.width - x, dy: b.y * s.image.height - y };
    } else if (kind === 'move' && drag) {
      const p = placed()[drag.index];
      if (!p) return;
      const c = clampCentre(x + drag.dx, y + drag.dy, p.bounds.w, p.bounds.h, s.image.width, s.image.height);
      setBoxes((list) => list.map((b, i) => (i === drag!.index ? { ...b, ...c } : b)));
    } else if (kind === 'up') drag = null;
  }

  const sel = () => placed()[selected()]?.bounds;
  const area = 'box-border block w-full resize-y rounded border border-border bg-bg p-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="add-text-to-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="add-text-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>
        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={scene()}>
          {(sc) => (
            <>
              <div class="relative mx-auto w-fit max-w-full">
                <ScenePreview scene={sc()} images={[source()!.image]} label="The picture with its text, as it will be saved. Drag a text box to move it." onPointer={pointer} />
                <Show when={sel()}>
                  {(b) => (
                    <div
                      aria-hidden="true"
                      class="pointer-events-none absolute border-2 border-dashed border-accent"
                      style={{
                        left: `${(b().x / sc().width) * 100}%`,
                        top: `${(b().y / sc().height) * 100}%`,
                        width: `${(b().w / sc().width) * 100}%`,
                        height: `${(b().h / sc().height) * 100}%`,
                      }}
                    />
                  )}
                </Show>
              </div>
              <p class="m-0 text-xs text-muted">Drag text on the picture to move it. The dashed box marks the one you are editing.</p>

              <div class="flex flex-wrap items-center gap-2">
                <Show when={boxes().length > 1}>
                  <div class="flex flex-wrap gap-2" role="group" aria-label="Text boxes">
                    <For each={boxes()}>
                      {(b, i) => (
                        <button
                          type="button"
                          aria-pressed={selected() === i()}
                          onClick={() => setSelected(i())}
                          class={`min-h-9 max-w-40 cursor-pointer truncate rounded-full border px-3 py-1.5 text-xs font-medium ${
                            selected() === i() ? 'border-accent bg-accent text-accent-fg' : 'border-border bg-surface text-fg'
                          }`}
                        >
                          {b.text.trim() || `Box ${i() + 1}`}
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
                <GhostButton onClick={add} disabled={boxes().length >= MAX_BOXES}>
                  Add a text box
                </GhostButton>
              </div>

              <Show when={current()}>
                {(b) => (
                  <div class="space-y-4 rounded border border-border bg-surface p-4">
                    <div>
                      <FieldLabel for="add-text-text">Text on the picture</FieldLabel>
                      <textarea id="add-text-text" rows={2} value={b().text} onInput={(e) => update({ text: e.currentTarget.value })} class={area} />
                    </div>
                    <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                      <RangeField id="add-text-size" label="Text size" unit="%" min={2} max={30} value={b().size} onChange={(v) => update({ size: Math.min(30, Math.max(2, v)) })} />
                      <ColorField id="add-text-colour" label="Text colour" value={b().colour} onChange={(v) => update({ colour: v })} />
                      <SelectField<FontId> id="add-text-font" label="Font" value={b().font} options={FONTS.map((f) => ({ value: f.id, label: f.label }))} onChange={(v) => update({ font: v })} />
                      <CheckField id="add-text-bold" label="Bold" checked={b().bold} onChange={(v) => update({ bold: v })} />
                    </div>
                    <Pills<Effect>
                      label="Keep it readable on a busy picture"
                      options={[{ value: 'outline', label: 'Outline' }, { value: 'shadow', label: 'Soft shadow' }, { value: 'none', label: 'Neither' }]}
                      value={b().effect}
                      onChange={(v) => update({ effect: v })}
                    />
                    <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                      <Pills<'top' | 'middle' | 'bottom'>
                        label="Move to"
                        options={[{ value: 'top', label: 'Top' }, { value: 'middle', label: 'Middle' }, { value: 'bottom', label: 'Bottom' }]}
                        value={b().y < 0.34 ? 'top' : b().y > 0.66 ? 'bottom' : 'middle'}
                        onChange={(v) => update({ x: 0.5, y: v === 'top' ? 0 : v === 'bottom' ? 1 : 0.5 })}
                      />
                      <Pills<TextBox['align']>
                        label="Line up the lines"
                        options={[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Centre' }, { value: 'right', label: 'Right' }]}
                        value={b().align}
                        onChange={(v) => update({ align: v })}
                      />
                    </div>
                    <GhostButton onClick={remove}>Remove this text box</GhostButton>
                  </div>
                )}
              </Show>

              <PlanNote>
                Result: {sc().width} × {sc().height} pixels, {FORMAT_LABEL[type()]}, with {boxes().length} text {boxes().length === 1 ? 'box' : 'boxes'}. The picture keeps its own size.
              </PlanNote>
              <Button
                onClick={() => void save.save(sc(), [source()!.image], geometryName(source()!.name, 'text', extFor(type())), type(), type() === 'image/png' ? undefined : 0.92)}
                disabled={save.busy()}
              >
                {save.busy() ? 'Saving…' : `Download ${FORMAT_LABEL[type()]}`}
              </Button>
            </>
          )}
        </Show>
        <SaveNote save={save} />
      </div>
      <ToolContent route="add-text-to-image" copy={copy} />
    </main>
  );
}
