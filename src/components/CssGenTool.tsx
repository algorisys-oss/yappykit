import { createEffect, createSignal, onMount, Show, type JSX } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';
import { useCopy } from './DesignControls';

/**
 * The shared body of the CSS generators: the controls on one side, a live
 * preview on the other, and below them the CSS to copy.
 *
 * Imports zen, so only tool routes may import it.
 *
 * The preview is a shadow root. That scopes both ways, which a class prefix
 * would not: the generated CSS can say `button { ... }` and style only the
 * preview's button, and the site's own utilities cannot leak in and make the
 * preview lie about what the CSS does on a plain page. Custom properties do
 * cross the boundary, which is why the stage reads none of ours.
 */

export type Backdrop = 'light' | 'dark' | 'checks';

export interface CssPreview {
  /** Markup for the stage. Escape anything a person typed (core/css/escape). */
  html: string;
  /** Rules for that markup, scoped to the shadow root. */
  css: string;
}

const UI = {
  preview: 'Preview',
  backdrop: 'Preview background',
  light: 'Light',
  dark: 'Dark',
  checks: 'Checks',
  copy: 'Copy CSS',
  copied: 'Copied',
};

// The backdrops are preview settings, not site chrome: a shadow on white and a
// shadow on near-black are the two cases a person needs to judge, so these are
// fixed rather than following the site theme.
const STAGE: Record<Backdrop, string> = {
  light: 'background:#ffffff;color:#1b1f3b;',
  dark: 'background:#15172e;color:#f1f2ff;',
  checks:
    'background-color:#ffffff;background-image:conic-gradient(#e3e6ef 25%,transparent 0 50%,#e3e6ef 0 75%,transparent 0);background-size:20px 20px;color:#1b1f3b;',
};

export default function CssGenTool(props: {
  id: string;
  /** The controls. */
  children: JSX.Element;
  /** The code to show and copy. */
  code: () => string;
  /** What the code box is called. Defaults to "CSS". */
  codeLabel?: string;
  /** The copy button's words. Defaults to "Copy CSS"; say "Copy code" when the box holds HTML too. */
  copyLabel?: string;
  preview: () => CssPreview;
  /** Show the light / dark / checks choice. Off where the tool paints its own backdrop. */
  backdrops?: boolean;
  initialBackdrop?: Backdrop;
  /** Height of the stage. */
  stageHeight?: string;
  /** More buttons beside Copy, such as a PNG download. */
  actions?: JSX.Element;
  /** Extra controls shown under the preview, such as a sample text. */
  previewControls?: JSX.Element;
}) {
  const [backdrop, setBackdrop] = createSignal<Backdrop>(props.initialBackdrop ?? 'light');
  const { copied, copy } = useCopy();
  let host!: HTMLDivElement;
  let style: HTMLStyleElement | undefined;
  let stage: HTMLDivElement | undefined;

  onMount(() => {
    const root = host.attachShadow({ mode: 'open' });
    style = document.createElement('style');
    stage = document.createElement('div');
    stage.className = 'stage';
    root.append(style, stage);
  });

  createEffect(() => {
    const p = props.preview();
    const b = props.backdrops === false ? '' : STAGE[backdrop()];
    if (!style || !stage) return;
    style.textContent =
      `:host{all:initial;display:block;}` +
      `.stage{box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:24px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;${b}}` +
      p.css;
    if (stage.innerHTML !== p.html) stage.innerHTML = p.html;
  });

  return (
    <div class="mt-8 space-y-6">
      <div class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div class="space-y-4 rounded border border-border bg-surface p-4">{props.children}</div>
        <div class="md:sticky md:top-4 md:self-start">
          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-medium">{UI.preview}</h2>
            <Show when={props.backdrops !== false}>
              <SegmentedControl
                aria-label={UI.backdrop}
                options={[
                  { value: 'light', label: UI.light },
                  { value: 'dark', label: UI.dark },
                  { value: 'checks', label: UI.checks },
                ]}
                value={backdrop()}
                onChange={setBackdrop}
              />
            </Show>
          </div>
          <div
            ref={host}
            id={`${props.id}-preview`}
            class="overflow-hidden rounded border border-border"
            style={{ height: props.stageHeight ?? '20rem' }}
          />
          <Show when={props.previewControls}>
            <div class="mt-3 space-y-3">{props.previewControls}</div>
          </Show>
        </div>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium" for={`${props.id}-code`}>
          {props.codeLabel ?? 'CSS'}
        </label>
        <textarea
          id={`${props.id}-code`}
          readOnly
          value={props.code()}
          spellcheck={false}
          rows={Math.min(16, Math.max(4, props.code().split('\n').length + 1))}
          class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
        />
        <div class="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => void copy('css', props.code())}>{copied() === 'css' ? UI.copied : (props.copyLabel ?? UI.copy)}</Button>
          {props.actions}
        </div>
      </div>
    </div>
  );
}
