import { createMemo, createSignal, onMount, Show } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Preview } from '../previews/website-dark-mode';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { bookmarklet, DARK_LEVELS, mediaFilter, pageFilter, type DarkLevel } from '@core/darkmode/bookmarklet';
import copy from '../../catalogue/website-dark-mode/copy';

/**
 * The sample stands in for someone else's light website, so it keeps fixed
 * light colours rather than the theme tokens: in YappyKit's own dark theme a
 * token-coloured sample would already be dark and the preview would show nothing.
 */
const SITE = { paper: '#ffffff', ink: '#1f2328', soft: '#59636e', link: '#0969da' };

/** A small landscape, as an <img> so the picture rule applies to it the way it would on a real page. */
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#8ecae6"/><circle cx="122" cy="26" r="13" fill="#ffb703"/><path d="M0 70 45 34l32 26 25-18 58 34v14H0z" fill="#2a9d8f"/><path d="M0 78c40-10 90-8 160 0v12H0z" fill="#264653"/></svg>',
)}`;

/** Dark Mode for Any Website (English only; see src/catalogue). */
export default function Tool() {
  useSeo('website-dark-mode', copy);
  const [level, setLevel] = createSignal<DarkLevel>('dark');
  const [keepPictures, setKeepPictures] = createSignal(true);
  const [nudge, setNudge] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  // Phones and tablets have no bookmarks bar to drag to, and a keyboard cannot
  // drag at all: both need the copy-the-code route in view, not folded away.
  const [touch, setTouch] = createSignal(false);
  const [showCode, setShowCode] = createSignal(false);
  onMount(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setTouch(true);
      setShowCode(true);
    }
  });
  const href = createMemo(() => bookmarklet(level(), keepPictures()));
  const code = () => decodeURIComponent(href());

  async function copyCode() {
    await navigator.clipboard.writeText(code());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="website-dark-mode" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <section class="mt-8 space-y-5">
        <div class="space-y-2">
          <p class="m-0 text-sm font-medium text-fg">
            How dark
          </p>
          <SegmentedControl aria-label="How dark" options={DARK_LEVELS} value={level()} onChange={setLevel} />
        </div>
        <label class="flex items-center gap-3 text-sm text-fg">
          <Switch checked={keepPictures()} onChange={setKeepPictures} />
          Keep photos and videos in their own colours
        </label>

        <figure class="m-0">
          <div
            data-testid="dark-sample"
            class="overflow-hidden rounded border border-border p-5"
            style={{ background: SITE.paper, color: SITE.ink, filter: pageFilter(level()) }}
          >
            <p class="m-0 text-lg font-semibold">A light website, as it will look</p>
            <p class="mb-3 mt-2 text-sm" style={{ color: SITE.soft }}>
              Text and backgrounds go dark, and <span style={{ color: SITE.link, 'text-decoration': 'underline' }}>links</span> stay blue.
            </p>
            <img
              src={PHOTO}
              alt="A sample photo of hills under a blue sky"
              width="160"
              height="90"
              class="block rounded"
              style={{ filter: keepPictures() ? mediaFilter(level()) : 'none' }}
            />
          </div>
          <figcaption class="mt-2 text-xs text-muted">Preview. The bookmark applies this same filter to the page you click it on.</figcaption>
        </figure>

        <div class="rounded border border-border p-5">
          <p class="m-0 mb-3 text-sm text-fg">
            <Show when={touch()} fallback="Drag this button to your bookmarks bar:">
              No bookmarks bar to drag to? Copy the code below and save it as a bookmark, using the steps under it. On a computer, drag this button to the bookmarks bar:
            </Show>
          </p>
          <a
            href={href()}
            draggable="true"
            onClick={(e) => {
              e.preventDefault();
              setNudge(true);
              setShowCode(true);
            }}
            class="inline-flex min-h-11 cursor-grab items-center rounded-full border border-accent bg-accent px-5 text-sm font-semibold text-accent-fg no-underline"
          >
            Dark mode
          </a>
          <p class="mb-0 mt-3 text-xs text-muted" role="status">
            <Show when={nudge()} fallback="No bookmarks bar? Press Ctrl+Shift+B, or Cmd+Shift+B on a Mac.">
              Clicking it here does nothing. Drag it to the bookmarks bar, or use Copy code below, then click the bookmark on another website.
            </Show>
          </p>
        </div>

        <details class="rounded border border-border p-4" open={showCode()} onToggle={(e) => setShowCode(e.currentTarget.open)}>
          <summary class="cursor-pointer text-sm font-medium text-fg">Can't drag it, or want to read the code first?</summary>
          <p class="text-sm text-muted">
            Bookmark any page, edit the bookmark, and paste this in place of its address. It is the whole bookmark: it loads nothing else.
          </p>
          <label class="sr-only" for="dark-code">
            Bookmarklet code
          </label>
          <textarea
            id="dark-code"
            readOnly
            spellcheck={false}
            class="box-border h-40 w-full rounded border border-border bg-surface p-3 font-mono text-xs text-fg"
            value={code()}
          />
          <div class="mt-2">
            <Button onClick={() => void copyCode()}>{copied() ? 'Copied' : 'Copy code'}</Button>
          </div>
        </details>
      </section>

      <ToolContent route="website-dark-mode" copy={copy} />
    </main>
  );
}
