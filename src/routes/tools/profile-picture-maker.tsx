import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, ColorField, GhostButton, RangeField, download } from '../../components/DesignControls';
import { ErrorNote, ImagePicker, Pills, PlanNote, SourceLine, kb, useImageSources } from '../../components/ImageGeometryShell';
import { paintPreview, renderInBackground } from '../../components/SocialCanvasTool';
import { Preview } from '../previews/profile-picture-maker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { circleSource, clampView, nudgeView, MAX_ZOOM, MIN_ZOOM, type CircleView } from '@core/image/geometry/circle';
import { avatarName, avatarScene } from '@core/social/image/avatar';
import copy from '../../catalogue/profile-picture-maker/copy';

/**
 * Profile Picture Maker (English only; see src/catalogue).
 *
 * Circle Crop cuts a circle out of a photo. This makes the square that
 * platforms then cut into a circle themselves: the same move-and-zoom view
 * (core/image/geometry/circle), plus a background for a photo shown whole, a
 * ring, and a preview of the result at the small round sizes it is really seen at.
 */

type Side = '400' | '800' | '1024';
const SIDES: ReadonlyArray<{ value: Side; label: string }> = [
  { value: '400', label: '400 px' },
  { value: '800', label: '800 px' },
  { value: '1024', label: '1024 px' },
];
const START: CircleView = { cx: 0.5, cy: 0.5, zoom: 1 };
/** The round sizes shown under the preview: a profile page, a comment, a chat list. */
const SMALL = [96, 48, 32];

export default function ProfilePictureMaker() {
  useSeo('profile-picture-maker', copy);
  const { path } = useI18n();
  const [view, setView] = createSignal<CircleView>(START);
  const input = useImageSources({ multiple: false, onChange: () => { setView(START); setStatus(''); } });
  const [framing, setFraming] = createSignal<'fill' | 'whole'>('fill');
  const [behind, setBehind] = createSignal<'blur' | 'color'>('blur');
  const [color, setColor] = createSignal('#e8eef5');
  const [ring, setRing] = createSignal(false);
  const [ringWidth, setRingWidth] = createSignal(4);
  const [ringColor, setRingColor] = createSignal('#2563eb');
  const [round, setRound] = createSignal(false);
  const [side, setSide] = createSignal<Side>('800');
  const [status, setStatus] = createSignal('');
  const [error, setError] = createSignal('');
  const [saving, setSaving] = createSignal(false);
  const [drag, setDrag] = createSignal<{ x: number; y: number; view: CircleView } | null>(null);
  let surface!: HTMLDivElement;
  let big!: HTMLCanvasElement;
  const smalls: HTMLCanvasElement[] = [];

  const source = () => input.sources()[0] ?? null;
  const px = () => Number(side());

  const scene = createMemo(() => {
    const s = source();
    if (!s) return null;
    return avatarScene({
      side: px(),
      iw: s.image.width,
      ih: s.image.height,
      framing: framing(),
      view: view(),
      behind: behind(),
      color: color(),
      ring: ring() ? { width: ringWidth() / 100, color: ringColor() } : null,
      round: round(),
    });
  });

  createEffect(() => {
    const sc = scene();
    const s = source();
    if (!sc || !s || !big) return;
    const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
    paintPreview(big, sc, [s.image.bitmap], Math.min(1, (320 * dpr) / sc.width));
    SMALL.forEach((n, i) => smalls[i] && paintPreview(smalls[i]!, sc, [s.image.bitmap], Math.min(1, (n * dpr) / sc.width)));
  });

  const update = (v: CircleView) => {
    setStatus('');
    setView(v);
  };

  /** How many photo pixels the square covers, to warn before a soft enlargement. */
  const coverage = () => {
    const s = source();
    if (!s) return 0;
    return framing() === 'fill' ? circleSource(s.image.width, s.image.height, view()).w : Math.max(s.image.width, s.image.height);
  };

  function onPointerMove(e: PointerEvent) {
    const d = drag();
    const s = source();
    if (!d || !s) return;
    const rect = surface.getBoundingClientRect();
    // The photo follows the pointer, so the view moves the other way, in photo pixels.
    const k = circleSource(s.image.width, s.image.height, d.view).w / rect.width;
    update(nudgeView(s.image.width, s.image.height, d.view, -(e.clientX - d.x) * k, -(e.clientY - d.y) * k));
  }

  function onKey(e: KeyboardEvent) {
    const s = source();
    if (!s || framing() !== 'fill') return;
    const step = Math.max(1, Math.round(Math.min(s.image.width, s.image.height) * (e.shiftKey ? 0.1 : 0.01)));
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      update(nudgeView(s.image.width, s.image.height, view(), m[0], m[1]));
    } else if (e.key === '+' || e.key === '=' || e.key === '-') {
      e.preventDefault();
      const zoom = e.key === '-' ? view().zoom / 1.1 : view().zoom * 1.1;
      update(clampView(s.image.width, s.image.height, { ...view(), zoom }));
    }
  }

  async function save() {
    const sc = scene();
    const s = source();
    if (!sc || !s) return;
    setSaving(true);
    setError('');
    setStatus('');
    try {
      const { results } = await renderInBackground([{ scene: sc, type: 'image/png' }], [s.image.bitmap]);
      const name = avatarName(s.name, px());
      download(results[0]!.blob, name);
      setStatus(`Saved ${name} (${kb(results[0]!.blob.size)}).`);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'The picture could not be made in this browser.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="profile-picture-maker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <ImagePicker id="profile-picture-maker-file" onFiles={(f) => void input.add(f)} />
          <Show when={source()}>{(s) => <SourceLine source={s()} />}</Show>
        </div>
        <Show when={input.error()}>
          <ErrorNote>{input.error()}</ErrorNote>
        </Show>

        <Show when={source()}>
          {(s) => (
            <>
              <div class="flex flex-wrap items-start gap-6">
                <div>
                  <div
                    ref={surface}
                    tabIndex={framing() === 'fill' ? 0 : -1}
                    role="group"
                    aria-label={framing() === 'fill' ? 'Profile picture. Drag the photo or use the arrow keys to move it; plus and minus zoom.' : 'Profile picture'}
                    onPointerDown={(e) => {
                      if (framing() !== 'fill') return;
                      e.preventDefault();
                      surface.setPointerCapture(e.pointerId);
                      setDrag({ x: e.clientX, y: e.clientY, view: view() });
                    }}
                    onPointerMove={onPointerMove}
                    onPointerUp={() => setDrag(null)}
                    onPointerCancel={() => setDrag(null)}
                    onKeyDown={onKey}
                    class="relative aspect-square w-80 max-w-full touch-none select-none overflow-hidden rounded border border-border bg-surface outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
                    classList={{ 'cursor-move': framing() === 'fill' }}
                  >
                    <canvas ref={big} class="block h-full w-full" />
                    {/* Where a platform cuts. A guide on the page only: it is not in the file. */}
                    <span aria-hidden="true" class="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-accent" />
                  </div>
                  <p class="mt-2 text-xs text-muted">The dashed circle is what a platform keeps. It is not drawn in the file.</p>
                </div>
                <div>
                  <p class="mb-2 text-sm font-medium">How it looks in a circle</p>
                  <div class="flex items-end gap-4">
                    <For each={SMALL}>
                      {(n, i) => (
                        <canvas
                          ref={(el) => (smalls[i()] = el)}
                          class="block rounded-full border border-border"
                          style={{ width: `${n}px`, height: `${n}px` }}
                          role="img"
                          aria-label={`Round preview at ${n} pixels`}
                        />
                      )}
                    </For>
                  </div>
                </div>
              </div>

              <Pills
                label="Framing"
                options={[
                  { value: 'fill', label: 'Fill the circle' },
                  { value: 'whole', label: 'Show the whole photo' },
                ]}
                value={framing()}
                onChange={(v) => {
                  setStatus('');
                  setFraming(v);
                }}
              />

              <Show
                when={framing() === 'fill'}
                fallback={
                  <Pills
                    label="Around the photo"
                    options={[
                      { value: 'blur', label: 'Blurred copy of the photo' },
                      { value: 'color', label: 'A colour' },
                    ]}
                    value={behind()}
                    onChange={setBehind}
                  />
                }
              >
                <RangeField
                  id="profile-picture-maker-zoom"
                  label="Zoom"
                  value={Math.round(view().zoom * 10) / 10}
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={0.1}
                  unit="×"
                  onChange={(z) => update(clampView(s().image.width, s().image.height, { ...view(), zoom: z }))}
                />
                <GhostButton onClick={() => update(START)}>Centre and zoom out</GhostButton>
              </Show>

              <ColorField id="profile-picture-maker-color" label="Background colour" value={color()} onChange={setColor} />

              <CheckField id="profile-picture-maker-ring" label="Add a ring around the edge" checked={ring()} onChange={setRing} />
              <Show when={ring()}>
                <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                  <RangeField id="profile-picture-maker-ring-width" label="Ring width" value={ringWidth()} min={1} max={12} unit="%" onChange={setRingWidth} />
                  <ColorField id="profile-picture-maker-ring-color" label="Ring colour" value={ringColor()} onChange={setRingColor} />
                </div>
              </Show>

              <Pills label="Size" options={SIDES} value={side()} onChange={setSide} />
              <CheckField id="profile-picture-maker-round" label="Clear the corners (for a site that shows the picture as it is)" checked={round()} onChange={setRound} />

              <PlanNote>
                Result: {px()} × {px()} pixels, PNG{round() ? ', round with clear corners' : ', square, ready for any platform to cut round'}.
                {coverage() < px()
                  ? ` The photo gives ${coverage()} pixels across, fewer than ${px()}, so it is enlarged and will look softer. ${framing() === 'fill' ? 'Zoom out or ' : ''}Pick a smaller size to keep it sharp.`
                  : ''}
              </PlanNote>

              <Button onClick={() => void save()} disabled={saving()}>
                {saving() ? 'Saving…' : 'Download PNG'}
              </Button>
            </>
          )}
        </Show>

        <Show when={status()}>
          <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">{status()}</p>
        </Show>
        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <p class="text-sm text-muted">
          Need a round picture with clear corners cut straight from a photo, and nothing else?{' '}
          <a href={path('circle-crop')} class="text-accent underline">Circle Crop</a> does just that.
        </p>
      </div>
      <ToolContent route="profile-picture-maker" copy={copy} />
    </main>
  );
}
