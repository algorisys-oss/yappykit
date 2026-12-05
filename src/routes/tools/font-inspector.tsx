import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { CheckField, GhostButton, RangeField } from '../../components/DesignControls';
import { Preview } from '../previews/font-inspector';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatBytes } from '@core/files/sizes';
import { blobSource, FontFormatError } from '@core/font/sfnt';
import { codepointLabel } from '@core/font/text';
import { inspectFont, featureLabel, isToggleFeature, type FaceReport, type FontReport } from '@core/font/inspect';
import { codepointsIn } from '@core/font/blocks';
import { browserBrotli } from '@core/font/woff2';
import copy from '../../catalogue/font-inspector/copy';
import type { AnyToolKey, RouteKey } from '../../i18n/routes';

const KEY: string = 'font-inspector';
const SIZES = [12, 16, 24, 36, 48, 72];
const FIRST_GLYPHS = 256;
/** Each cell is a DOM node drawn in the font; past this the page slows more than the grid helps. */
const MAX_GLYPHS = 6000;
const DEFAULT_SAMPLE = 'The quick brown fox jumps over the lazy dog. 0123456789';

const WEIGHTS: Record<number, string> = { 100: 'Thin', 200: 'Extra light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Extra bold', 900: 'Black' };
const WIDTHS = ['', 'Ultra condensed', 'Extra condensed', 'Condensed', 'Semi condensed', 'Normal', 'Semi expanded', 'Expanded', 'Extra expanded', 'Ultra expanded'];
/** Tags come out of the file; only these are allowed into a CSS value. */
const SAFE_TAG = /^[A-Za-z0-9 ]{4}$/;

interface Opened {
  name: string;
  bytes: number;
  family: string | null;
  report: FontReport | null;
  /** Why the tables could not be read, when they could not. */
  note: string;
}

/**
 * Font Preview (English only; see src/catalogue). The tables are read by the
 * tested parsers in core/font; the preview is the browser's own rendering of
 * the file through the FontFace API, under a family name of ours so it cannot
 * shadow a font the page uses. Nothing is uploaded or fetched.
 */
export default function Tool() {
  useSeo(KEY as RouteKey, copy);
  const [opened, setOpened] = createSignal<Opened | null>(null);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [sample, setSample] = createSignal(DEFAULT_SAMPLE);
  const [features, setFeatures] = createSignal<Record<string, boolean>>({});
  const [axes, setAxes] = createSignal<Record<string, number>>({});
  const [showAll, setShowAll] = createSignal(false);
  let face: FontFace | null = null;
  let counter = 0;

  const unregister = () => {
    if (face) document.fonts.delete(face);
    face = null;
  };
  onCleanup(unregister);

  async function open(file: File) {
    setError('');
    setBusy(true);
    setShowAll(false);
    setFeatures({});
    try {
      let report: FontReport | null = null;
      let note = '';
      try {
        report = await inspectFont(blobSource(file), { brotli: browserBrotli() });
      } catch (e) {
        if (!(e instanceof FontFormatError)) throw e;
        if (e.code === 'woff2')
          note =
            'This browser cannot unpack WOFF2 tables for a page (it has no Brotli decoder), so the names, glyph count and coverage are unavailable. The type tester below uses the browser’s own WOFF2 support. Chrome, Edge or the TTF version of the font give the full report.';
        else if (e.code === 'damaged') return setError(`${file.name} looks damaged: its table directory points past the end of the file.`);
        else return setError(`${file.name} is not a font this page can read. It takes TTF, OTF, TTC, WOFF and WOFF2.`);
      }

      unregister();
      let family: string | null = `yk-inspect-${++counter}`;
      try {
        const f = new FontFace(family, await file.arrayBuffer());
        await f.load();
        document.fonts.add(f);
        face = f;
      } catch {
        family = null;
      }
      const first = report?.faces[0];
      setAxes(Object.fromEntries((first?.axes ?? []).map((a) => [a.tag, a.default])));
      if (first?.names.sampleText) setSample(first.names.sampleText);
      setOpened({ name: file.name, bytes: file.size, family, report, note });
    } catch (e) {
      setError(`${file.name} could not be read: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  const face0 = (): FaceReport | null => opened()?.report?.faces[0] ?? null;
  const glyphs = createMemo(() => {
    const f = face0();
    return f ? codepointsIn(f.coverage, showAll() ? MAX_GLYPHS : FIRST_GLYPHS) : [];
  });

  const fontStyle = () => {
    const o = opened();
    const style: Record<string, string> = { 'font-family': o?.family ? `"${o.family}", system-ui` : 'system-ui' };
    const on = Object.entries(features()).filter(([t]) => SAFE_TAG.test(t));
    if (on.length) style['font-feature-settings'] = on.map(([t, v]) => `"${t}" ${v ? 1 : 0}`).join(', ');
    const ax = Object.entries(axes()).filter(([t, v]) => SAFE_TAG.test(t) && Number.isFinite(v));
    if (ax.length) style['font-variation-settings'] = ax.map(([t, v]) => `"${t}" ${v}`).join(', ');
    return style;
  };

  const details = (f: FaceReport, o: Opened, r: FontReport): [string, string][] => {
    const n = f.names;
    const rows: [string, string][] = [
      ['Family', n.family || 'not named'],
      ['Style', n.style || 'not named'],
      ['Full name', n.fullName],
      ['Version', n.version],
      ['PostScript name', n.postscriptName],
      ['Format', `${r.container}, ${f.outlines === 'None found' ? 'no outlines found' : `${f.outlines} outlines`}`],
      ['File size', formatBytes(o.bytes)],
      ['Glyphs', `${f.glyphCount === null ? 'Unknown number of' : f.glyphCount.toLocaleString('en')} glyphs in the font, ${f.mapped.toLocaleString('en')} characters mapped${f.symbolic ? ' (symbol encoding)' : ''}`],
      ['Weight', f.weightClass ? `${f.weightClass}${WEIGHTS[f.weightClass] ? ` (${WEIGHTS[f.weightClass]})` : ''}` : ''],
      ['Width', f.widthClass ? WIDTHS[f.widthClass] ?? '' : ''],
      ['Italic angle', f.italicAngle ? `${f.italicAngle}°` : f.italicAngle === 0 ? 'Upright' : ''],
      ['Monospaced', f.fixedPitch === null ? '' : f.fixedPitch ? 'Yes' : 'No'],
      ['Units per em', f.unitsPerEm ? String(f.unitsPerEm) : ''],
      ['Variable axes', f.axes.map((a) => `${a.tag} ${a.min} to ${a.max}`).join(', ')],
      ['Colour tables', f.colour.join(', ')],
      ['OpenType features', f.features.map((t) => (featureLabel(t) === t ? t : `${featureLabel(t)} (${t})`)).join(', ')],
      ['Designer', n.designer],
      ['Maker', n.manufacturer],
      ['Copyright', n.copyright],
      ['Trademark', n.trademark],
      ['Licence', n.license],
      ['Licence address', n.licenseUrl],
      ['Description', n.description],
    ];
    return rows.filter(([, v]) => v);
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool={KEY as AnyToolKey} preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-8">
        <div class="rounded border border-dashed border-border bg-surface p-4">
          <label class="mb-2 block text-sm font-medium" for="font-inspect-file">
            Font file
          </label>
          <input
            id="font-inspect-file"
            type="file"
            accept=".ttf,.otf,.ttc,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (f) void open(f);
            }}
            class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
          <p class="mt-2 text-xs text-muted">TTF, OTF, TTC, WOFF or WOFF2. Read in this tab; never uploaded.</p>
        </div>

        <Show when={busy()}>
          <p class="m-0 text-sm text-muted" role="status">Reading the font…</p>
        </Show>
        <Show when={error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <Show when={opened()}>
          {(o) => (
            <>
              <Show when={o().note}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">{o().note}</p>
              </Show>
              <Show when={!o().family}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
                  This browser would not load the file as a font, so the samples below are in a fallback font.
                </p>
              </Show>
              <Show when={(o().report?.faces.length ?? 0) > 1}>
                <p class="m-0 text-sm text-muted">
                  This collection holds {o().report!.faces.length} fonts. The report shows the first; a browser can only preview the first.
                </p>
              </Show>

              <Show when={face0() && o().report ? { f: face0()!, r: o().report! } : null}>
                {(v) => (
                  <section class="space-y-2" aria-label="About this font">
                    <h2 class="m-0 text-lg font-bold">{v().f.names.fullName || o().name}</h2>
                    <dl class="m-0 grid grid-cols-1 gap-x-6 gap-y-1.5 rounded border border-border bg-surface p-4 text-sm sm:grid-cols-[max-content_1fr]">
                      <For each={details(v().f, o(), v().r)}>
                        {([k, val]) => (
                          <>
                            <dt class="text-muted">{k}</dt>
                            <dd class="m-0 whitespace-pre-line break-words text-fg">{val}</dd>
                          </>
                        )}
                      </For>
                    </dl>
                  </section>
                )}
              </Show>

              <section class="space-y-4" aria-label="Type tester">
                <h2 class="m-0 text-lg font-bold">Type tester</h2>
                <div>
                  <label class="mb-1 block text-sm font-medium" for="font-inspect-sample">
                    Sample text
                  </label>
                  <input
                    id="font-inspect-sample"
                    type="text"
                    value={sample()}
                    onInput={(e) => setSample(e.currentTarget.value)}
                    class="box-border min-h-11 w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                  />
                </div>
                <Show when={(face0()?.features.filter(isToggleFeature).length ?? 0) > 0}>
                  <fieldset class="m-0 min-w-0 border-0 p-0">
                    <legend class="mb-1 p-0 text-sm font-medium">Features</legend>
                    <div class="flex flex-wrap gap-x-4">
                      <For each={face0()!.features.filter(isToggleFeature)}>
                        {(t) => (
                          <CheckField
                            id={`font-inspect-feat-${t.replace(/[^a-z0-9]/gi, '')}`}
                            label={featureLabel(t)}
                            checked={features()[t] ?? (t === 'liga' || t === 'kern' || t === 'calt')}
                            onChange={(v) => setFeatures({ ...features(), [t]: v })}
                          />
                        )}
                      </For>
                    </div>
                  </fieldset>
                </Show>
                <For each={face0()?.axes ?? []}>
                  {(a) => (
                    <RangeField
                      id={`font-inspect-axis-${a.tag.replace(/[^a-z0-9]/gi, '')}`}
                      label={`Axis ${a.tag}`}
                      value={axes()[a.tag] ?? a.default}
                      min={a.min}
                      max={a.max}
                      step={(a.max - a.min) / 100 || 1}
                      onChange={(v) => setAxes({ ...axes(), [a.tag]: v })}
                    />
                  )}
                </For>
                <div class="space-y-3 overflow-hidden rounded border border-border bg-bg p-4">
                  <For each={SIZES}>
                    {(size) => (
                      <div class="flex items-baseline gap-3">
                        <span class="w-10 shrink-0 text-right font-mono text-xs text-muted">{size}px</span>
                        <p class="m-0 min-w-0 truncate text-fg" style={{ ...fontStyle(), 'font-size': `${size}px`, 'line-height': '1.25' }}>
                          {sample()}
                        </p>
                      </div>
                    )}
                  </For>
                </div>
              </section>

              <Show when={face0()}>
                {(f) => (
                  <>
                    <section class="space-y-2" aria-label="Unicode coverage">
                      <h2 class="m-0 text-lg font-bold">Unicode blocks covered</h2>
                      <Show when={f().blocks.length > 0} fallback={<p class="m-0 text-sm text-muted">The font maps no characters in the common blocks.</p>}>
                        <ul class="m-0 list-none space-y-2 p-0">
                          <For each={f().blocks}>
                            {(b) => (
                              <li class="text-sm">
                                <div class="flex justify-between gap-2">
                                  <span class="text-fg">{b.name}</span>
                                  <span class="font-mono text-muted">
                                    {b.covered.toLocaleString('en')} of {b.size.toLocaleString('en')}
                                  </span>
                                </div>
                                <div class="mt-1 h-2 rounded-sm bg-surface">
                                  <div class="h-2 rounded-sm bg-accent" style={{ width: `${(b.covered / b.size) * 100}%` }} />
                                </div>
                              </li>
                            )}
                          </For>
                        </ul>
                      </Show>
                    </section>

                    <section class="space-y-2" aria-label="Glyphs">
                      <h2 class="m-0 text-lg font-bold">Characters</h2>
                      <p class="m-0 text-xs text-muted">Every character the font maps, in code point order. Hover one for its name and number.</p>
                      <ul class="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1 p-0">
                        <For each={glyphs()}>
                          {(cp) => (
                            <li title={codepointLabel(cp)} class="flex flex-col items-center rounded border border-border bg-bg pt-1">
                              <span class="text-2xl leading-tight text-fg" style={fontStyle()}>
                                {String.fromCodePoint(cp)}
                              </span>
                              <span class="font-mono text-[10px] text-muted">{cp.toString(16).toUpperCase().padStart(4, '0')}</span>
                            </li>
                          )}
                        </For>
                      </ul>
                      <Show when={!showAll() && f().mapped > FIRST_GLYPHS}>
                        <GhostButton onClick={() => setShowAll(true)}>
                          Show {Math.min(f().mapped, MAX_GLYPHS).toLocaleString('en')} characters
                        </GhostButton>
                      </Show>
                      <Show when={showAll() && f().mapped > MAX_GLYPHS}>
                        <p class="m-0 text-xs text-muted">The first {MAX_GLYPHS.toLocaleString('en')} are shown.</p>
                      </Show>
                    </section>
                  </>
                )}
              </Show>
            </>
          )}
        </Show>
      </div>
      <ToolContent route={KEY as AnyToolKey} copy={copy} />
    </main>
  );
}
