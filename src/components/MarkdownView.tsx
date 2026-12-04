import { createMemo, createSignal, Show } from 'solid-js';
import { safeHtml } from '@core/markdown/safe-html';

/**
 * Rendered Markdown in the page, for the Markdown preview and editor.
 *
 * Takes the raw HTML from the Markdown worker and puts it through safeHtml
 * first: nothing in it can run, restyle the page or post a form, and images
 * from other sites stay unloaded until the visitor asks for them, since
 * loading one tells its server the document was opened.
 *
 * The typography is scoped to .yk-md and uses the theme's colour tokens, so
 * it follows light and dark without touching the rest of the page.
 */

const CSS = `
.yk-md { color: var(--zen-color-foreground); line-height: 1.6; overflow-wrap: anywhere; }
.yk-md > :first-child { margin-top: 0; }
.yk-md > :last-child { margin-bottom: 0; }
.yk-md h1, .yk-md h2, .yk-md h3, .yk-md h4, .yk-md h5, .yk-md h6 { line-height: 1.25; margin: 1.4em 0 0.5em; font-weight: 700; }
.yk-md h1 { font-size: 1.75em; padding-bottom: 0.25em; border-bottom: 1px solid var(--zen-color-border); }
.yk-md h2 { font-size: 1.4em; padding-bottom: 0.2em; border-bottom: 1px solid var(--zen-color-border); }
.yk-md h3 { font-size: 1.2em; }
.yk-md h4, .yk-md h5, .yk-md h6 { font-size: 1em; }
.yk-md p, .yk-md ul, .yk-md ol, .yk-md blockquote, .yk-md pre, .yk-md table { margin: 0 0 1em; }
.yk-md ul, .yk-md ol { padding-left: 1.75em; }
.yk-md li + li { margin-top: 0.25em; }
.yk-md a { color: var(--zen-color-primary); text-decoration: underline; }
.yk-md blockquote { padding: 0 1em; color: var(--zen-color-muted-fg); border-left: 4px solid var(--zen-color-border); }
.yk-md code { font-family: ui-monospace, monospace; font-size: 0.9em; padding: 0.15em 0.35em; border-radius: 4px; background: var(--zen-color-muted); }
.yk-md pre { padding: 0.9em 1em; overflow-x: auto; border-radius: 6px; background: var(--zen-color-muted); }
.yk-md pre code { padding: 0; background: none; font-size: 0.875em; }
.yk-md table { border-collapse: collapse; display: block; overflow-x: auto; }
.yk-md th, .yk-md td { padding: 0.4em 0.8em; border: 1px solid var(--zen-color-border); }
.yk-md th { font-weight: 700; background: var(--zen-color-muted); }
.yk-md hr { height: 0; margin: 1.5em 0; border-top: 1px solid var(--zen-color-border); }
.yk-md img { max-width: 100%; }
.yk-md img:not([src]) { display: inline-block; min-width: 1.5em; min-height: 1em; border: 1px dashed var(--zen-color-border); }
.yk-md input[type="checkbox"] { margin: 0 0.4em 0 0; }
`;

/** A link in the document opens in a new tab, so following one never loses what was typed here. */
function openOutside(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.('a[href]');
  const href = a?.getAttribute('href');
  if (!href || href.startsWith('#')) return;
  e.preventDefault();
  window.open((a as HTMLAnchorElement).href, '_blank', 'noopener,noreferrer');
}

export default function MarkdownView(props: { html: string; label: string; class?: string }) {
  const [webImages, setWebImages] = createSignal(false);
  const safe = createMemo(() => safeHtml(props.html, { webImages: webImages() }));

  return (
    <div>
      <style>{CSS}</style>
      <Show when={safe().held > 0}>
        <p class="mb-3 flex flex-wrap items-center gap-3 rounded border border-border bg-surface p-3 text-sm text-fg">
          <span>
            {safe().held === 1 ? '1 image or file from the web is' : `${safe().held} images or files from the web are`} not
            loaded. Loading one tells its server this document was opened.
          </span>
          <button
            type="button"
            onClick={() => setWebImages(true)}
            class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent"
          >
            Load them
          </button>
        </p>
      </Show>
      <div
        role="region"
        aria-label={props.label}
        class={`yk-md ${props.class ?? ''}`}
        onClick={openOutside}
        innerHTML={safe().html}
      />
    </div>
  );
}
