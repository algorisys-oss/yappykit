import { createMemo, createSignal, For, Match, Show, Switch as Case } from 'solid-js';
import { Button, SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { WhitespaceVisualizerPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { cleanWhitespace, summarize, visualize, type Glyph } from '@core/text/whitespace';
import copy from '../../catalogue/whitespace-visualizer/copy';

type Endings = 'keep' | 'lf' | 'crlf';

/** Past this many marks the view stops drawing; the counts still cover the whole text. */
const MAX_GLYPHS = 20000;

const n = (v: number) => v.toLocaleString('en');
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;

/** Line numbers as "2, 5 and 9", cut short after a dozen. */
function lineList(lines: number[]): string {
  const shown = lines.slice(0, 12).map(n);
  if (lines.length > 12) return `${shown.join(', ')} and ${n(lines.length - 12)} more`;
  if (shown.length === 1) return shown[0]!;
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

const mark = 'text-accent';
const flag = 'mx-px rounded-sm border border-danger bg-danger-soft px-0.5 align-middle font-sans text-[0.65rem] text-fg';

function GlyphView(props: { g: Glyph }) {
  return (
    <Case fallback={<span>{props.g.text}</span>}>
      <Match when={props.g.kind === 'space'}>
        <span class={mark}>·</span>
      </Match>
      <Match when={props.g.kind === 'tab'}>
        <span class={mark}>{'→   '}</span>
      </Match>
      <Match when={props.g.kind === 'lf'}>
        <span class={mark} title="Line feed (LF)">
          ↵
        </span>
        {'\n'}
      </Match>
      <Match when={props.g.kind === 'crlf'}>
        <span class={mark} title="Carriage return and line feed (CRLF)">
          ␍↵
        </span>
        {'\n'}
      </Match>
      <Match when={props.g.kind === 'cr'}>
        <span class={mark} title="Carriage return (CR)">
          ␍
        </span>
        {'\n'}
      </Match>
      <Match when={props.g.kind === 'nbsp' || props.g.kind === 'other-space'}>
        <span class={`${mark} rounded-sm bg-accent-soft`} title={props.g.name}>
          ⍽
        </span>
      </Match>
      <Match when={props.g.kind === 'invisible' || props.g.kind === 'control'}>
        <span class={flag} title={props.g.name}>
          {props.g.name?.match(/U\+[0-9A-F]+/)?.[0]}
        </span>
      </Match>
    </Case>
  );
}

/** Whitespace Visualizer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('whitespace-visualizer', copy);
  const [text, setText] = createSignal('');
  const [fileName, setFileName] = createSignal('');
  const [nbsp, setNbsp] = createSignal(true);
  const [invisible, setInvisible] = createSignal(true);
  const [trailing, setTrailing] = createSignal(true);
  const [endings, setEndings] = createSignal<Endings>('keep');
  const [copied, setCopied] = createSignal(false);
  let fileInput: HTMLInputElement | undefined;

  const glyphs = createMemo(() => visualize(text()));
  const summary = createMemo(() => summarize(text()));
  const cleaned = createMemo(() =>
    cleanWhitespace(text(), {
      nbsp: nbsp(),
      invisible: invisible(),
      trailing: trailing(),
      lineEndings: (() => {
        const e = endings();
        return e === 'keep' ? null : e;
      })(),
    }),
  );

  const facts = createMemo(() => {
    const s = summary();
    const breaks = s.lineBreaks.lf + s.lineBreaks.crlf + s.lineBreaks.cr;
    const kinds = (['lf', 'crlf', 'cr'] as const).filter((k) => s.lineBreaks[k] > 0).map((k) => k.toUpperCase());
    const out = [
      plural(s.spaces, 'space', 'spaces'),
      plural(s.tabs, 'tab', 'tabs'),
      `${plural(breaks, 'line break', 'line breaks')}${kinds.length ? ` (${kinds.join(', ')})` : ''}`,
    ];
    if (s.nbsp) out.push(plural(s.nbsp, 'no-break space', 'no-break spaces'));
    if (s.otherSpaces) out.push(plural(s.otherSpaces, 'other space', 'other spaces'));
    if (s.invisible) out.push(plural(s.invisible, 'invisible character', 'invisible characters'));
    if (s.control) out.push(plural(s.control, 'control character', 'control characters'));
    return out;
  });

  const warnings = createMemo(() => {
    const s = summary();
    const out: string[] = [];
    const kinds = (['lf', 'crlf', 'cr'] as const).filter((k) => s.lineBreaks[k] > 0);
    if (kinds.length > 1) out.push('Mixed line endings: some lines end differently from others.');
    if (s.trailingLines.length) out.push(`Trailing spaces or tabs on line ${lineList(s.trailingLines)}.`);
    if (s.mixedIndentLines.length) out.push(`Tabs and spaces mixed in the indent of line ${lineList(s.mixedIndentLines)}.`);
    return out;
  });

  async function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    // ignoreBOM keeps a leading byte order mark in the text, where it can be seen and counted.
    setText(new TextDecoder('utf-8', { ignoreBOM: true }).decode(await file.arrayBuffer()));
    setFileName(file.name);
    setCopied(false);
  }

  async function copyCleaned() {
    await navigator.clipboard.writeText(cleaned());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([cleaned()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName() || 'cleaned.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const secondary =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="whitespace-visualizer" preview={WhitespaceVisualizerPreview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
            <label class="block text-sm font-medium" for="whitespace-input">
              Text
            </label>
            <button type="button" class={secondary} onClick={() => fileInput?.click()}>
              Open a file
            </button>
            <input ref={fileInput} type="file" class="hidden" onChange={(e) => void onPick(e)} />
          </div>
          <textarea
            id="whitespace-input"
            value={text()}
            onInput={(e) => {
              setText(e.currentTarget.value);
              setFileName('');
              setCopied(false);
            }}
            spellcheck={false}
            aria-describedby="whitespace-input-hint"
            class="box-border h-40 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
          />
          <p id="whitespace-input-hint" class="mt-1 text-xs text-muted">
            <Show when={fileName()} fallback="A text box turns every line ending into LF. To check CRLF line endings, open the file instead.">
              Showing {fileName()} exactly as saved, line endings included.
            </Show>
          </p>
        </div>

        <Show when={text() !== ''}>
          <section>
            <h2 class="mb-2 text-base font-bold">What is in it</h2>
            <p class="text-sm text-fg">{facts().join(' · ')}</p>
            <Show when={warnings().length}>
              <ul class="mt-2 space-y-1 text-sm text-fg">
                <For each={warnings()}>{(w) => <li>{w}</li>}</For>
              </ul>
            </Show>
            <pre
              class="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-all rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
              aria-label="The text with its whitespace drawn in"
            >
              <For each={glyphs().slice(0, MAX_GLYPHS)}>{(g) => <GlyphView g={g} />}</For>
            </pre>
            <Show when={glyphs().length > MAX_GLYPHS}>
              <p class="mt-1 text-xs text-muted">The view stops part way through a text this long. The counts above cover all of it.</p>
            </Show>
            <p class="mt-1 text-xs text-muted">
              · space, → tab, ↵ LF, ␍↵ CRLF, ⍽ no-break or other odd space, U+… an invisible character. Hover a mark for its name.
            </p>
          </section>

          <section class="space-y-4">
            <h2 class="text-base font-bold">Clean it up</h2>
            <div class="flex flex-col gap-3">
              <label class="flex items-center gap-3 text-sm text-fg">
                <Switch checked={nbsp()} onChange={setNbsp} />
                Turn no-break and odd spaces into plain spaces
              </label>
              <label class="flex items-center gap-3 text-sm text-fg">
                <Switch checked={invisible()} onChange={setInvisible} />
                Remove invisible characters
              </label>
              <label class="flex items-center gap-3 text-sm text-fg">
                <Switch checked={trailing()} onChange={setTrailing} />
                Remove trailing spaces and tabs
              </label>
              <SegmentedControl
                aria-label="Line endings"
                options={[
                  { value: 'keep', label: 'Keep line endings' },
                  { value: 'lf', label: 'LF (macOS, Linux)' },
                  { value: 'crlf', label: 'CRLF (Windows)' },
                ]}
                value={endings()}
                onChange={setEndings}
              />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium" for="whitespace-output">
                Cleaned text
              </label>
              <textarea
                id="whitespace-output"
                readOnly
                value={cleaned()}
                class="box-border h-40 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
              />
              <p class="mt-1 text-xs text-muted">
                {cleaned() === text() ? 'Nothing to change with these settings.' : 'Cleaned with the settings above.'}
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <Button onClick={() => void copyCleaned()}>{copied() ? 'Copied' : 'Copy cleaned text'}</Button>
              <button type="button" class={secondary} onClick={download}>
                Download
              </button>
            </div>
          </section>
        </Show>
      </div>

      <ToolContent route="whitespace-visualizer" copy={copy} />
    </main>
  );
}
