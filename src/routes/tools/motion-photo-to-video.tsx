import { createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Downloads, FilePicker, fileSize } from '../../components/VideoJobTool';
import { Preview } from '../previews/motion-photo-to-video';
import { useSeo } from '../../lib/seo';
import { outputName } from '@core/video/audio';
import { findEmbeddedVideo } from '@core/video/motion-photo';
import copy from '../../catalogue/motion-photo-to-video/copy';

/**
 * Motion Photo to Video (English only; see src/catalogue).
 *
 * The video is already inside the photo, appended after the picture, so this
 * only finds where it starts and slices it out: no engine, no re-encode, the
 * original quality. A photo is a few megabytes, so the scan is quick on the
 * main thread; the cap keeps a mistaken drop of a large file from stalling it.
 */
const MAX_BYTES = 100 * 1024 * 1024;

interface Item {
  name: string;
  url?: string;
  bytes?: number;
  outName?: string;
  problem?: string;
  unplayable?: boolean;
}

async function extract(file: File): Promise<Item> {
  if (file.size > MAX_BYTES) return { name: file.name, problem: `This file is ${fileSize(file.size)}; a Motion Photo is a few megabytes, so it is probably not one.` };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const found = findEmbeddedVideo(bytes);
  if (!found) {
    return { name: file.name, problem: 'No video inside. It may be an ordinary photo, or the motion was removed when the photo was edited, shared or uploaded somewhere that strips it.' };
  }
  const blob = new Blob([bytes.subarray(found.start, found.end)], { type: 'video/mp4' });
  return { name: file.name, url: URL.createObjectURL(blob), bytes: blob.size, outName: outputName(file.name, '', 'mp4') };
}

export default function Tool() {
  useSeo('motion-photo-to-video', copy);
  const [items, setItems] = createSignal<Item[]>([]);
  const [busy, setBusy] = createSignal(false);
  const revoke = () => items().forEach((i) => i.url && URL.revokeObjectURL(i.url));
  onCleanup(revoke);

  const pick = async (files: File[]) => {
    revoke();
    setItems([]);
    setBusy(true);
    const out: Item[] = [];
    for (const f of files) out.push(await extract(f).catch(() => ({ name: f.name, problem: 'This file could not be read.' })));
    setItems(out);
    setBusy(false);
  };
  const markUnplayable = (name: string) => setItems((list) => list.map((i) => (i.name === name ? { ...i, unplayable: true } : i)));
  const found = () => items().filter((i) => i.url);

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="motion-photo-to-video" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <FilePicker id="motion-files" label="Choose Motion Photos" accept="image/jpeg,image/heic,image/heif,.jpg,.jpeg,.heic,.heif" multiple disabled={busy()} onFiles={(f) => void pick(f)} />
        <p class="m-0 text-xs text-muted">Pixel, Samsung and other Android phones that save Motion Photos. Several at once is fine. The photos stay on this device.</p>
        <Show when={busy()}><p class="text-sm text-muted" role="status">Looking for the video...</p></Show>
        <ul class="m-0 list-none space-y-4 p-0" data-testid="motion-results">
          <For each={items()}>
            {(i) => (
              <li class="rounded border border-border p-4">
                <p class="m-0 mb-2 break-all text-sm font-medium">{i.name}</p>
                <Show when={i.url} fallback={<p class="m-0 text-sm text-muted">{i.problem}</p>}>
                  <video src={i.url} controls loop muted playsinline class="block max-h-96 max-w-full rounded bg-fg" onError={() => markUnplayable(i.name)} />
                  <Show when={i.unplayable}>
                    <p class="mt-2 mb-0 text-xs text-muted">This browser cannot play the video's format (often HEVC), but the file is intact. Download it, or turn it into H.264 with Live Photo to Video.</p>
                  </Show>
                  <div class="mt-3">
                    <Downloads files={[{ url: i.url!, name: i.outName!, label: 'MP4', bytes: i.bytes! }]} />
                  </div>
                </Show>
              </li>
            )}
          </For>
        </ul>
        <Show when={items().length > 1}>
          <p class="m-0 text-xs text-muted">{found().length} of {items().length} photos had a video. Each is the original clip, copied out without re-encoding.</p>
        </Show>
      </div>
      <ToolContent route="motion-photo-to-video" copy={copy} />
    </main>
  );
}
