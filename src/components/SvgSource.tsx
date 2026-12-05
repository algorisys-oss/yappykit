import { createSignal, For, Show, type JSX } from 'solid-js';
import { usePageDrop } from './ImagePicker';
import { GhostButton } from './DesignControls';
import { runOnce, workerOrNull } from '@core/workers/once';
import { MAX_SVG_CHARS, svgJob, type SvgReply, type SvgRequest } from '@core/svg/jobs';

/**
 * The SVG input the four SVG tools share: a file, a drop anywhere on the page,
 * or pasted code. Everything after this works on the text.
 *
 * SAFETY, for every page that uses it: a visitor's SVG is active content (it
 * can hold scripts and event handlers), so it is never put into this page's
 * DOM as markup. It is parsed as plain data (core/svg/xml) and shown only as
 * an image from a blob: URL, which browsers draw without running any script
 * and without loading anything external.
 */

const makeWorker = workerOrNull(() => new Worker(new URL('../core/svg/svg.worker.ts', import.meta.url), { type: 'module' }));

type ResultOf<O extends SvgRequest['op']> = Extract<SvgReply, { op: O }>['result'];

/** Run one SVG job in a worker, or here where the browser has none. */
export async function runSvg<R extends SvgRequest>(req: R): Promise<ResultOf<R['op']>> {
  const reply = await runOnce<SvgRequest, SvgReply>(makeWorker, req, { fallback: svgJob });
  return reply.result as ResultOf<R['op']>;
}

/** A blob: URL that draws the SVG as an image. The caller revokes it. */
export function svgImageUrl(text: string): string {
  return URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
}

/** The file's name without its extension, for naming what the tool saves. */
export const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'image';

export type Backdrop = 'checker' | 'light' | 'dark';

export const BACKDROPS: { value: Backdrop; label: string }[] = [
  { value: 'checker', label: 'Checkerboard' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/**
 * A surface to judge a picture on. Light and dark borrow the site's own two
 * themes through data-theme, so they stay inside the palette; the checkerboard
 * shows which parts are transparent.
 */
export function SvgBackdrop(props: { backdrop: Backdrop; class?: string; children: JSX.Element }) {
  return (
    <div
      data-theme={props.backdrop === 'dark' ? 'dark' : props.backdrop === 'light' ? 'default' : undefined}
      class={`rounded border border-border bg-bg ${props.class ?? ''}`}
      style={
        props.backdrop === 'checker'
          ? {
              'background-image':
                'conic-gradient(var(--zen-color-border) 25%, transparent 0 50%, var(--zen-color-border) 0 75%, transparent 0)',
              'background-size': '16px 16px',
            }
          : undefined
      }
    >
      {props.children}
    </div>
  );
}

/** A row of toggle buttons choosing the backdrop. */
export function BackdropPicker(props: { value: Backdrop; onChange: (b: Backdrop) => void }) {
  return (
    <div role="radiogroup" aria-label="Background" class="inline-flex overflow-hidden rounded border border-border">
      <For each={BACKDROPS}>
        {(b) => (
          <button
            type="button"
            role="radio"
            aria-checked={props.value === b.value}
            onClick={() => props.onChange(b.value)}
            class={`min-h-11 border-0 px-3 text-sm ${props.value === b.value ? 'bg-accent text-accent-fg' : 'bg-bg text-fg'}`}
          >
            {b.label}
          </button>
        )}
      </For>
    </div>
  );
}

const isSvg = (f: File) => f.type === 'image/svg+xml' || /\.svgz?$/i.test(f.name);

export default function SvgSource(props: { id: string; onText: (text: string, name: string) => void; busy?: boolean }) {
  const [code, setCode] = createSignal('');
  const [error, setError] = createSignal('');

  async function take(file: File) {
    setError('');
    if (!isSvg(file)) return setError(`${file.name} is not an SVG file.`);
    if (/\.svgz$/i.test(file.name)) return setError('This is a compressed .svgz file. Unzip it to .svg first; gzip tools do this.');
    // UTF-16 text is two bytes a character, so the byte size can be twice the
    // character cap; the job itself checks the real length.
    if (file.size > MAX_SVG_CHARS * 2) return setError(`${file.name} is larger than this page will parse.`);
    props.onText(await file.text(), file.name);
  }

  const over = usePageDrop((files) => {
    const f = files.find(isSvg);
    if (f) void take(f);
  });

  return (
    <div class={`space-y-4 rounded border border-dashed p-4 ${over() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
      <div>
        <label class="mb-2 block text-sm font-medium" for={props.id}>
          SVG file
        </label>
        <input
          id={props.id}
          type="file"
          accept=".svg,image/svg+xml"
          disabled={props.busy}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void take(f);
          }}
          class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
        />
        <p class="mt-2 text-xs text-muted">Or drop one anywhere on this page. It is read here and never uploaded.</p>
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium" for={`${props.id}-code`}>
          Or paste SVG code
        </label>
        <textarea
          id={`${props.id}-code`}
          rows="3"
          spellcheck={false}
          placeholder={'<svg xmlns="http://www.w3.org/2000/svg" …'}
          value={code()}
          onInput={(e) => setCode(e.currentTarget.value)}
          class="box-border block w-full rounded border border-border bg-bg p-2 font-mono text-xs text-fg"
        />
        <div class="mt-2">
          <GhostButton onClick={() => code().trim() && props.onText(code(), 'pasted.svg')} disabled={!code().trim() || props.busy}>
            Use pasted code
          </GhostButton>
        </div>
      </div>
      <Show when={error()}>
        <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}
