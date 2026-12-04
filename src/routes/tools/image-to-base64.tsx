import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { type GeneratedOutput } from '../../components/GenerateTool';
import { ImageBase64Preview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isImage } from '../../lib/paste';
import { dataUrlSnippets, sniffImageType, toDataUrl } from '@core/generate/data-url';
import copy from '../../catalogue/image-to-base64/copy';

/**
 * Image to Base64 (English only; see src/catalogue).
 *
 * Picking the file is the action: the type is read from its bytes, and every
 * form of the result is shown at once, each with its own Copy.
 */

/** Past this, a data URL usually costs the page more than the request it saves. */
const LARGE = 10 * 1024;
/** Five copies of a data URL this size in text boxes is already heavy for a phone. */
const MAX_FILE = 10 * 1024 * 1024;

const UI = {
  pickLabel: 'Choose an image',
  notImage: 'This file is not an image this page recognises. It reads PNG, JPEG, GIF, WebP, AVIF, SVG, ICO and BMP.',
  tooBig: 'This image is over 10 MB. As Base64 it would be over 13 MB of text, far too much to inline in a page. Use it as a normal file instead.',
  failed: 'This file could not be read.',
};

const size = (n: number) => (n < 1024 ? `${n} bytes` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

interface Encoded {
  name: string;
  type: string;
  bytes: number;
  dataUrl: string;
}

export default function Tool() {
  const { m } = useI18n();
  useSeo('image-to-base64', copy);
  const [image, setImage] = createSignal<Encoded | null>(null);
  const [error, setError] = createSignal('');

  async function read(file: File) {
    setError('');
    setImage(null);
    if (file.size > MAX_FILE) return setError(UI.tooBig);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = sniffImageType(bytes);
      if (!type) return setError(UI.notImage);
      setImage({ name: file.name, type, bytes: bytes.length, dataUrl: toDataUrl(bytes, type) });
    } catch {
      setError(UI.failed);
    }
  }

  function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const picked = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (picked) void read(picked);
  }

  usePasteFiles(isImage, (files) => void read(files[0]!));

  function generate(): GeneratedOutput[] {
    const img = image();
    if (!img) return [];
    const s = dataUrlSnippets(img.dataUrl, img.name);
    return [
      { label: 'Data URL', text: s.dataUrl, rows: 3 },
      { label: 'Base64 only', text: s.base64, rows: 3 },
      { label: 'HTML <img>', text: s.html, rows: 3 },
      { label: 'CSS background', text: s.css, rows: 3 },
      { label: 'Markdown', text: s.markdown, rows: 3 },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="image-to-base64" preview={ImageBase64Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8">
        <label class="mb-2 block text-sm font-medium" for="b64-image-file">
          {UI.pickLabel}
        </label>
        <input
          id="b64-image-file"
          type="file"
          accept="image/*,.svg,.ico,.avif"
          onChange={onPick}
          class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
        />
        <p class="mt-2 text-xs text-muted">{m.content.pasteHintFile}</p>
      </div>

      <Show when={error()}>
        <p class="mt-6 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>

      <Show when={image()}>
        {(img) => (
          <div class="mt-6 flex flex-wrap items-center gap-4 rounded border border-border bg-surface p-4">
            <img src={img().dataUrl} alt={`Preview of ${img().name}`} class="h-16 w-16 rounded border border-border bg-bg object-contain" />
            <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt class="text-muted">Type</dt>
              <dd class="font-mono">{img().type}</dd>
              <dt class="text-muted">File</dt>
              <dd>{size(img().bytes)}</dd>
              <dt class="text-muted">Data URL</dt>
              <dd>
                {size(img().dataUrl.length)} of text, {Math.round((img().dataUrl.length / img().bytes - 1) * 100)}% more
              </dd>
            </dl>
            <Show when={img().dataUrl.length > LARGE}>
              <p class="w-full text-sm text-fg" role="status">
                This is over 10 KB of text. Inlined in HTML or CSS it is downloaded again with every copy of that file and cannot be cached on its
                own, so a normal image file is likely to load faster.
              </p>
            </Show>
          </div>
        )}
      </Show>

      <GenerateTool id="b64-image" generate={generate} regenerate={false} />
      <ToolContent route="image-to-base64" copy={copy} />
    </main>
  );
}
