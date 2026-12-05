import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { FieldLabel, GhostButton, SelectField, TextField, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/font-pairing';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities } from '@core/capability';
import { blobSource, readFonts } from '@core/font';
import {
  CLASSIC_PAIRS,
  GENERIC_FAMILIES,
  cleanFamilyName,
  fontStack,
  guessGeneric,
  pairCss,
  quoteFamily,
  type FontPick,
  type Generic,
} from '@core/font/pairing';
import copy from '../../catalogue/font-pairing/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'font-pairing';

type Origin = 'file' | 'local' | 'classic' | 'generic';
interface Choice {
  origin: Origin;
  family: string;
}

const GENERIC_OF: Record<string, Generic> = {
  serif: 'serif',
  'sans-serif': 'sans-serif',
  monospace: 'monospace',
  cursive: 'cursive',
  'system-ui': 'sans-serif',
  'ui-serif': 'serif',
  'ui-sans-serif': 'sans-serif',
  'ui-rounded': 'sans-serif',
  'ui-monospace': 'monospace',
};

/** Each classic font once, with the fallbacks and generic its pair gave it. */
const CLASSIC_FONTS: FontPick[] = (() => {
  const seen = new Map<string, FontPick>();
  for (const p of CLASSIC_PAIRS) for (const f of [p.heading, p.body]) if (!seen.has(f.family)) seen.set(f.family, f);
  return [...seen.values()].sort((a, b) => a.family.localeCompare(b.family));
})();

const HEADING_WEIGHTS = [
  { value: '400', label: 'Regular (400)' },
  { value: '600', label: 'Semibold (600)' },
  { value: '700', label: 'Bold (700)' },
  { value: '800', label: 'Extra bold (800)' },
  { value: '900', label: 'Black (900)' },
] as const;
const BODY_WEIGHTS = [
  { value: '300', label: 'Light (300)' },
  { value: '400', label: 'Regular (400)' },
  { value: '500', label: 'Medium (500)' },
] as const;

const encode = (c: Choice) => `${c.origin}:${c.family}`;
const decode = (v: string): Choice => {
  const at = v.indexOf(':');
  return { origin: v.slice(0, at) as Origin, family: v.slice(at + 1) };
};

/**
 * Whether a family is on this device, by measuring: text set in a missing font
 * falls back, and comes out the same width as the fallback alone. Tried against
 * three fallbacks, because an installed font can match any one of them by chance.
 * Nothing leaves the page; it is the same test a design tool runs.
 */
function makeProbe(): (family: string) => boolean {
  const ctx = document.createElement('canvas').getContext('2d');
  const text = 'mmmmmmmmmmlliiWW@#0';
  return (family) => {
    if (!ctx) return false;
    for (const base of ['monospace', 'serif', 'sans-serif']) {
      ctx.font = `72px ${base}`;
      const plain = ctx.measureText(text).width;
      ctx.font = `72px ${quoteFamily(family)}, ${base}`;
      if (ctx.measureText(text).width !== plain) return true;
    }
    return false;
  };
}

/**
 * Font Pairing (English only; see src/catalogue). Every font comes from the
 * visitor's own device, a file they open, or the browser's generic families.
 * No web font is fetched from anywhere.
 */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [heading, setHeading] = createSignal<Choice>({ origin: 'classic', family: 'Georgia' });
  const [body, setBody] = createSignal<Choice>({ origin: 'classic', family: 'Verdana' });
  const [headingWeight, setHeadingWeight] = createSignal('700');
  const [bodyWeight, setBodyWeight] = createSignal('400');
  const [headline, setHeadline] = createSignal('A quiet morning on the harbour');
  const [local, setLocal] = createSignal<string[]>([]);
  const [files, setFiles] = createSignal<{ family: string; fileName: string }[]>([]);
  const [canList, setCanList] = createSignal(false);
  const [installed, setInstalled] = createSignal<Record<string, boolean>>({});
  const [note, setNote] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const { copied, copy: copyText } = useCopy();
  const faces: FontFace[] = [];

  onMount(() => {
    setCanList(detectCapabilities().localFonts);
    const probe = makeProbe();
    setInstalled(Object.fromEntries(CLASSIC_FONTS.map((f) => [f.family, probe(f.family)])));
  });
  onCleanup(() => {
    for (const f of faces) document.fonts.delete(f);
  });

  async function listLocal() {
    setBusy(true);
    setNote('');
    try {
      const query = (globalThis as { queryLocalFonts?: () => Promise<{ family: string }[]> }).queryLocalFonts!;
      const all = await query();
      const families = [...new Set(all.map((f) => cleanFamilyName(f.family)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      setLocal(families);
      setNote(`${families.length.toLocaleString('en')} font families found on this device. They are in both lists now.`);
    } catch (e) {
      const name = e instanceof Error ? e.name : '';
      setNote(
        name === 'NotAllowedError' || name === 'SecurityError'
          ? 'The browser was not allowed to list your fonts. You can still pick from the lists below or open font files.'
          : 'Listing your fonts failed. You can still pick from the lists below or open font files.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function openFiles(list: File[]) {
    setBusy(true);
    const added: { family: string; fileName: string }[] = [];
    const failed: string[] = [];
    for (const file of list) {
      let family = '';
      try {
        const [entry] = await readFonts(blobSource(file), { origin: 'file', fileName: file.name });
        family = cleanFamilyName(entry?.family ?? '');
      } catch {
        // WOFF2 names cannot be read without Brotli; the browser can still draw it.
      }
      family ||= cleanFamilyName(file.name.replace(/\.[^.]+$/, ''));
      try {
        const face = new FontFace(family, await file.arrayBuffer());
        await face.load();
        document.fonts.add(face);
        faces.push(face);
        added.push({ family, fileName: file.name });
      } catch {
        failed.push(file.name);
      }
    }
    setFiles([...files().filter((f) => !added.some((a) => a.family === f.family)), ...added]);
    if (added[0]) setHeading({ origin: 'file', family: added[0].family });
    setNote(failed.length ? `This browser could not load ${failed.join(', ')} as a font.` : '');
    setBusy(false);
  }

  const pickOf = (c: Choice): FontPick => {
    if (c.origin === 'generic') return { family: c.family, generic: GENERIC_OF[c.family] ?? 'sans-serif' };
    if (c.origin === 'classic') return CLASSIC_FONTS.find((f) => f.family === c.family) ?? { family: c.family, generic: guessGeneric(c.family) };
    return { family: c.family, generic: guessGeneric(c.family) };
  };

  const css = createMemo(() =>
    pairCss(
      { ...pickOf(heading()), weight: Number(headingWeight()) },
      { ...pickOf(body()), weight: Number(bodyWeight()) },
      files().filter((f) => [heading(), body()].some((c) => c.origin === 'file' && c.family === f.family)),
    ),
  );

  const usePair = (p: (typeof CLASSIC_PAIRS)[number]) => {
    setHeading({ origin: 'classic', family: p.heading.family });
    setBody({ origin: 'classic', family: p.body.family });
  };

  const FontSelect = (props: { id: string; label: string; value: Choice; onChange: (c: Choice) => void }) => (
    <div>
      <FieldLabel for={props.id}>{props.label}</FieldLabel>
      <select
        id={props.id}
        value={encode(props.value)}
        onChange={(e) => props.onChange(decode(e.currentTarget.value))}
        class="box-border min-h-11 w-full rounded border border-border bg-bg px-3 text-sm text-fg"
      >
        <Show when={files().length > 0}>
          <optgroup label="Fonts you opened">
            <For each={files()}>{(f) => <option value={encode({ origin: 'file', family: f.family })}>{f.family}</option>}</For>
          </optgroup>
        </Show>
        <Show when={local().length > 0}>
          <optgroup label="On this device">
            <For each={local()}>{(f) => <option value={encode({ origin: 'local', family: f })}>{f}</option>}</For>
          </optgroup>
        </Show>
        <optgroup label="Classic fonts (if installed)">
          <For each={CLASSIC_FONTS}>{(f) => <option value={encode({ origin: 'classic', family: f.family })}>{f.family}</option>}</For>
        </optgroup>
        <optgroup label="Browser families">
          <For each={GENERIC_FAMILIES}>{(g) => <option value={encode({ origin: 'generic', family: g.family })}>{g.label}</option>}</For>
        </optgroup>
      </select>
    </div>
  );

  const missing = (c: Choice) => c.origin === 'classic' && installed()[c.family] === false;

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-8">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-3">
            <FontSelect id="pair-heading" label="Heading font" value={heading()} onChange={setHeading} />
            <SelectField id="pair-heading-weight" label="Heading weight" value={headingWeight()} options={HEADING_WEIGHTS} onChange={setHeadingWeight} />
          </div>
          <div class="space-y-3">
            <FontSelect id="pair-body" label="Body font" value={body()} onChange={setBody} />
            <SelectField id="pair-body-weight" label="Body weight" value={bodyWeight()} options={BODY_WEIGHTS} onChange={setBodyWeight} />
          </div>
        </div>
        <Show when={missing(heading()) || missing(body())}>
          <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
            {[heading(), body()].filter(missing).map((c) => c.family).join(' and ')} does not seem to be on this device, so the sample shows the
            fallback from the CSS. A visitor without it sees the same.
          </p>
        </Show>

        <div class="flex flex-wrap items-center gap-3">
          <Show
            when={canList()}
            fallback={<p class="m-0 text-xs text-muted">This browser cannot list installed fonts (only Chrome and Edge on a computer can). Open font files instead.</p>}
          >
            <GhostButton onClick={() => void listLocal()} disabled={busy()}>
              List fonts on this device
            </GhostButton>
          </Show>
          <label class="inline-flex min-h-11 cursor-pointer items-center rounded border border-border px-4 text-sm font-medium text-fg hover:border-accent">
            Open font files
            <input
              type="file"
              multiple
              accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
              class="sr-only"
              onChange={(e) => {
                const list = [...(e.currentTarget.files ?? [])];
                e.currentTarget.value = '';
                if (list.length) void openFiles(list);
              }}
            />
          </label>
        </div>
        <Show when={note()}>
          <p class="m-0 text-sm text-muted" role="status">
            {note()}
          </p>
        </Show>

        <section aria-label="Sample article" class="space-y-3 rounded border border-border bg-bg p-6 text-fg">
          <TextField id="pair-headline" label="Headline" value={headline()} onInput={setHeadline} />
          <article class="space-y-3 pt-2">
            <h2 class="m-0 text-4xl leading-tight" style={{ 'font-family': fontStack(pickOf(heading())), 'font-weight': headingWeight() }}>
              {headline() || 'Headline'}
            </h2>
            <div class="space-y-3 text-lg leading-relaxed" style={{ 'font-family': fontStack(pickOf(body())), 'font-weight': bodyWeight() }}>
              <p class="m-0">
                The ferry left at seven, as it has every weekday since 1962. Thirty-one people stood at the rail, most of them holding coffee,
                a few holding nothing at all and watching the gulls work the wake.
              </p>
              <h3 class="m-0 text-2xl" style={{ 'font-family': fontStack(pickOf(heading())), 'font-weight': headingWeight() }}>
                What the crossing costs
              </h3>
              <p class="m-0">
                A single ticket is $4.50, or $38 for a book of ten. The crossing takes 24 minutes in calm water and closer to 40 when the wind
                comes from the south-west. “You learn to read the flags,” the deckhand said. “Red and you sit down.”
              </p>
            </div>
          </article>
        </section>

        <section class="space-y-2" aria-label="CSS">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="m-0 text-lg font-bold">CSS</h2>
            <GhostButton onClick={() => void copyText('css', css())}>{copied() === 'css' ? 'Copied' : 'Copy CSS'}</GhostButton>
          </div>
          <pre class="m-0 overflow-x-auto rounded border border-border bg-surface p-3 font-mono text-xs text-fg">{css()}</pre>
          <Show when={files().length > 0}>
            <p class="m-0 text-xs text-muted">The @font-face rules expect the font files beside your stylesheet. Upload them to your own site; this page sends them nowhere.</p>
          </Show>
        </section>

        <section class="space-y-3" aria-label="Classic pairs">
          <h2 class="m-0 text-lg font-bold">Classic pairs</h2>
          <p class="m-0 text-sm text-muted">
            Long-standing combinations of fonts that ship with Windows, macOS or Microsoft Office. Each works only where it is installed, so
            the CSS keeps a fallback for everyone else.
          </p>
          <ul class="m-0 list-none space-y-2 p-0">
            <For each={CLASSIC_PAIRS}>
              {(p) => {
                const found = () => installed()[p.heading.family] !== false && installed()[p.body.family] !== false;
                return (
                  <li class="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-surface p-3">
                    <div class="min-w-0">
                      <p class="m-0 text-base text-fg">
                        <span style={{ 'font-family': fontStack(p.heading), 'font-weight': '700' }}>{p.heading.family}</span>
                        {' + '}
                        <span style={{ 'font-family': fontStack(p.body) }}>{p.body.family}</span>
                      </p>
                      <p class="m-0 text-xs text-muted">
                        {p.where}. {found() ? 'Found on this device.' : 'Not all found on this device.'}
                      </p>
                    </div>
                    <GhostButton onClick={() => usePair(p)} title={`Use ${p.name}`}>
                      Try this pair
                    </GhostButton>
                  </li>
                );
              }}
            </For>
          </ul>
        </section>
      </div>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
