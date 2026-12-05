import { For, Show } from 'solid-js';
import { ColorField, FieldLabel, GhostButton, TextField, useCopy } from './DesignControls';
import type { DecodedImage } from '@core/image/canvas-codec';
import type { SquareMode } from '@core/image/ico/ico';
import { FAVICON_RENDER_SIZES, faviconEntries, linkTags, sizedSvg, svgAspect, type ManifestInfo } from '@core/image/favicon/favicon';
import { domCanvas, renderIcons, type IconJob, type RenderedIcon, type RenderRequest } from '@core/image/favicon/render';
import { runOnce, workerOrNull } from '@core/workers/once';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { fileSize } from '@core/image/view/zoom';

/**
 * What the favicon generator and the text favicon share: painting an SVG to a
 * bitmap, drawing the sizes in a worker, packing the ZIP in another, and the
 * result panel (tab and home-screen previews, the tags, the download).
 *
 * Imported by those two tool routes only.
 */

/**
 * An SVG painted to a bitmap with its long side at `side` pixels. Browsers
 * will not decode an SVG with createImageBitmap, so it goes through an image element.
 * As an image the SVG cannot run scripts or load anything, which is also why
 * a text icon names system fonts only.
 */
export async function rasterizeSvg(svg: string, side = 1024): Promise<DecodedImage> {
  const k = svgAspect(svg);
  const w = Math.max(1, Math.round(k >= 1 ? side : side * k));
  const h = Math.max(1, Math.round(k >= 1 ? side / k : side));
  const url = URL.createObjectURL(new Blob([sizedSvg(svg, w, h)], { type: 'image/svg+xml' }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('The SVG could not be drawn.'));
      el.src = url;
    });
    const canvas = domCanvas(w, h);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser could not make a drawing surface.');
    ctx.drawImage(img, 0, 0, w, h);
    const bitmap = await createImageBitmap(canvas);
    return { bitmap, width: w, height: h, close: () => bitmap.close() };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Every job drawn and encoded: in a worker where the browser has OffscreenCanvas, else on the page. */
export function renderJobs(r: RenderRequest): Promise<RenderedIcon[]> {
  const make =
    typeof OffscreenCanvas === 'undefined'
      ? null
      : workerOrNull(() => new Worker(new URL('../core/image/favicon/render.worker.ts', import.meta.url), { type: 'module' }));
  return runOnce<RenderRequest, RenderedIcon[]>(make, r, { fallback: (req) => renderIcons(req, domCanvas) });
}

export async function zipItems(items: ZipItem[]): Promise<Uint8Array> {
  const make = workerOrNull(() => new Worker(new URL('../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
  return runOnce<ZipItem[], Uint8Array>(make, items, { fallback: buildZip });
}

export interface FaviconSet {
  zip: { url: string; name: string; bytes: number };
  /** Object URLs of the PNGs by size, for the previews. */
  png: Record<number, string>;
  files: { name: string; bytes: number }[];
  tags: string;
}

export function revokeSet(s: FaviconSet | null) {
  if (!s) return;
  URL.revokeObjectURL(s.zip.url);
  Object.values(s.png).forEach((u) => URL.revokeObjectURL(u));
}

/**
 * Draw every size and pack the set. The 180 pixel apple-touch-icon is always
 * filled with the background colour: an iPhone home-screen icon is a solid
 * tile, with nothing see-through.
 */
export async function makeFaviconSet(o: {
  bitmap: ImageBitmap;
  mode: SquareMode;
  /** Painted under every size, or null to keep transparency. */
  fill: string | null;
  manifest: ManifestInfo;
  svg?: string;
  /** What fills the apple-touch-icon when `fill` is null. Defaults to the manifest's background colour. */
  touchFill?: string;
}): Promise<FaviconSet> {
  const jobs: IconJob[] = FAVICON_RENDER_SIZES.map((size) => ({
    path: String(size),
    size,
    art: 1,
    background: size === 180 ? (o.fill ?? o.touchFill ?? o.manifest.backgroundColor) : o.fill,
  }));
  const icons = await renderJobs({ bitmap: o.bitmap, mode: o.mode, jobs });
  const pngs = Object.fromEntries(icons.map((i) => [i.size, i.bytes]));
  const entries = faviconEntries({ pngs, manifest: o.manifest, svg: o.svg });
  const bytes = await zipItems(entries.map((e) => ({ path: e.name, file: new Blob([e.bytes as BlobPart]) })));
  const png: Record<number, string> = {};
  for (const i of icons) png[i.size] = URL.createObjectURL(new Blob([i.bytes as BlobPart], { type: 'image/png' }));
  return {
    zip: { url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' })), name: 'favicons.zip', bytes: bytes.length },
    png,
    files: entries.map((e) => ({ name: e.name, bytes: e.bytes.length })),
    tags: linkTags(o.manifest, o.svg !== undefined),
  };
}

/** The site details the manifest and the tags need. */
export function ManifestFields(props: { id: string; value: ManifestInfo; onChange: (v: ManifestInfo) => void }) {
  const set = (patch: Partial<ManifestInfo>) => props.onChange({ ...props.value, ...patch });
  return (
    <div class="grid gap-3 sm:grid-cols-2">
      <TextField id={`${props.id}-name`} label="Site name" value={props.value.name} onInput={(v) => set({ name: v })} />
      <TextField id={`${props.id}-short`} label="Short name" value={props.value.shortName} onInput={(v) => set({ shortName: v })} />
      <ColorField id={`${props.id}-theme`} label="Theme colour" value={props.value.themeColor} onChange={(v) => set({ themeColor: v })} />
      <ColorField id={`${props.id}-bg`} label="Background colour" value={props.value.backgroundColor} onChange={(v) => set({ backgroundColor: v })} />
      <div class="sm:col-span-2">
        <TextField id={`${props.id}-base`} label="Folder on your site" value={props.value.base} mono onInput={(v) => set({ base: v })} />
        <p class="m-0 mt-1 text-xs text-muted">Where the files will live. "/" is the site root, which browsers check for favicon.ico by themselves.</p>
      </div>
    </div>
  );
}

const checks = { background: 'repeating-conic-gradient(var(--zen-color-muted) 0 25%, var(--zen-color-background) 0 50%) 0 0 / 8px 8px' };

/** The finished set: download, a browser tab and a home screen to judge it in, and the tags. */
export function FaviconResult(props: { set: FaviconSet; siteName: string }) {
  const { copied, copy } = useCopy();
  const name = () => props.siteName.trim() || 'My site';
  return (
    <div class="space-y-5">
      <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
        {props.set.zip.name} is ready: {props.set.files.length} files, {fileSize(props.set.zip.bytes)}.
      </p>
      <a href={props.set.zip.url} download={props.set.zip.name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
        Download {props.set.zip.name}
      </a>

      <div>
        <h2 class="m-0 mb-2 text-sm font-medium">How it looks</h2>
        <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div class="overflow-hidden rounded border border-border bg-surface" aria-label="A browser tab bar showing the icon" role="img">
            <div class="flex items-end gap-1 px-2 pt-2">
              <div class="flex min-w-0 items-center gap-2 rounded-t-lg bg-bg px-3 py-2 text-fg">
                <img src={props.set.png[32]} width="16" height="16" alt="" />
                <span class="truncate text-xs">{name()}</span>
                <span class="text-xs text-muted" aria-hidden="true">×</span>
              </div>
              <div class="flex items-center gap-2 px-3 py-2 text-xs text-muted">
                <img src={props.set.png[16]} width="16" height="16" alt="" style={{ 'image-rendering': 'pixelated' }} />
                <span>Another tab</span>
              </div>
            </div>
            <div class="bg-bg px-3 py-2 text-xs text-muted">example.com</div>
          </div>
          <div class="flex items-end justify-center gap-4 rounded border border-border bg-fg p-3" aria-label="A phone home screen showing the icon" role="img">
            <figure class="m-0 flex flex-col items-center gap-1">
              <img src={props.set.png[180]} width="60" height="60" alt="" style={{ 'border-radius': '22%' }} />
              <figcaption class="max-w-16 truncate text-xs text-bg">{name()}</figcaption>
            </figure>
            <figure class="m-0 flex flex-col items-center gap-1">
              <img src={props.set.png[192]} width="60" height="60" alt="" style={{ 'border-radius': '50%' }} />
              <figcaption class="max-w-16 truncate text-xs text-bg">{name()}</figcaption>
            </figure>
          </div>
        </div>
        <p class="m-0 mt-2 text-xs text-muted">Switch this site between light and dark to see the tab bar both ways. The tile on the right is cut to the shapes iPhones and Android launchers use.</p>
        <ul class="m-0 mt-3 flex list-none flex-wrap items-end gap-3 p-0">
          <For each={[16, 32, 48, 180, 192, 512]}>
            {(s) => (
              <li class="flex flex-col items-center gap-1">
                <img src={props.set.png[s]} alt={`${s} pixel icon`} width={Math.min(s, 64)} height={Math.min(s, 64)} class="rounded border border-border" style={checks} />
                <span class="text-xs text-muted">{s} px</span>
              </li>
            )}
          </For>
        </ul>
      </div>

      <div>
        <FieldLabel for="favicon-tags">Tags for your page’s head</FieldLabel>
        <textarea
          id="favicon-tags"
          readOnly
          value={props.set.tags}
          rows={props.set.tags.split('\n').length + 1}
          spellcheck={false}
          class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
        />
        <div class="mt-2">
          <GhostButton onClick={() => void copy('tags', props.set.tags)}>{copied() === 'tags' ? 'Copied' : 'Copy the tags'}</GhostButton>
        </div>
      </div>

      <div>
        <h2 class="m-0 mb-2 text-sm font-medium">In the ZIP</h2>
        <ul class="m-0 list-none space-y-1 p-0 font-mono text-xs">
          <For each={props.set.files}>
            {(f) => (
              <li class="flex justify-between gap-4 border-b border-border py-1">
                <span>{f.name}</span>
                <span class="text-muted">{fileSize(f.bytes)}</span>
              </li>
            )}
          </For>
        </ul>
        <Show when={props.set.files.some((f) => f.name === 'favicon.svg')}>
          <p class="m-0 mt-2 text-xs text-muted">favicon.svg stays sharp at any size. Browsers that do not read SVG icons use favicon.ico instead.</p>
        </Show>
      </div>
    </div>
  );
}
