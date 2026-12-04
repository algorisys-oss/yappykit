import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { SegmentedControl } from '../../lib/zen';
import CountShell, { Stats, dec, lastValue, n, plural } from '../../components/CountShell';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { lineStats } from '@core/text/line-stats';
import { Preview } from '../previews/line-counter';
import copy from '../../catalogue/line-counter/copy';

type Width = 'off' | '72' | '80' | '100' | '120';

// The worked example from the article: a guest list with a header row, a stray blank line and one long row.
const EXAMPLE =
  'name,table,diet\n' +
  'Priya Nair,1,vegetarian\n' +
  'Tom Becker,1,\n' +
  '\n' +
  'Lena Okafor,2,vegan\n' +
  'Dr. Alejandro Fernández de la Vega y Castillo,2,"no shellfish, no nuts, and a seat near the door, please"\n' +
  'Sam Li,3,\n';

/** Line numbers as "2, 5 and 9", cut short after a dozen. */
function lineList(lines: number[]): string {
  const shown = lines.slice(0, 12).map(n);
  if (lines.length > 12) return `${shown.join(', ')} and ${n(lines.length - 12)} more`;
  if (shown.length === 1) return shown[0]!;
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

const count = lastValue((t: string) => lineStats(t).lines);

/** Line Counter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('line-counter', copy);
  const [width, setWidth] = createSignal<Width>('off');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="line-counter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <CountShell
        id="line-counter"
        example={EXAMPLE}
        headline={(t) => {
          const c = count(t);
          return { value: n(c), unit: c === 1 ? 'line' : 'lines' };
        }}
        controls={
          <div>
            <p class="mb-1 text-sm font-medium" aria-hidden="true">
              Flag lines longer than
            </p>
            <SegmentedControl
              aria-label="Flag lines longer than"
              options={[
                { value: 'off', label: 'Off' },
                { value: '72', label: '72' },
                { value: '80', label: '80' },
                { value: '100', label: '100' },
                { value: '120', label: '120' },
              ]}
              value={width()}
              onChange={setWidth}
            />
          </div>
        }
      >
        {(text) => {
          const s = createMemo(() => lineStats(text(), width() === 'off' ? undefined : Number(width())));
          const longestText = () => {
            const l = s().longest;
            if (!l) return '';
            const line = text().split(/\r\n|\n|\r/)[l.line - 1] ?? '';
            return line.length > 300 ? `${line.slice(0, 300)}…` : line;
          };
          return (
            <>
              <Stats
                label="More about these lines"
                items={[
                  { value: n(s().nonBlank), label: 'with text' },
                  { value: n(s().blank), label: s().blank === 1 ? 'blank line' : 'blank lines' },
                  { value: n(s().lineBreaks), label: s().lineBreaks === 1 ? 'line break' : 'line breaks' },
                  { value: n(s().longest?.length ?? 0), label: 'characters in the longest' },
                  { value: dec(s().averageLength), label: 'characters per line on average' },
                ]}
              />

              <Show when={s().lines > 0}>
                <p class="m-0 text-sm text-fg">
                  {s().endsWithBreak
                    ? `The text ends with a line break, so wc -l and this page agree: ${plural(s().lines, 'line', 'lines')}.`
                    : `The last line has no line break after it, so wc -l would report ${n(s().lineBreaks)}, one fewer than the ${plural(s().lines, 'line', 'lines')} counted here.`}
                </p>
              </Show>

              <Show when={s().longest && s().longest!.length > 0}>
                <section>
                  <h2 class="mb-2 text-base font-bold">
                    Longest line: line {n(s().longest!.line)}, {plural(s().longest!.length, 'character', 'characters')}
                  </h2>
                  <pre class="m-0 overflow-x-auto whitespace-pre-wrap break-all rounded border border-border bg-surface p-3 font-mono text-sm text-fg">
                    {longestText()}
                  </pre>
                </section>
              </Show>

              <Show when={width() !== 'off' && s().lines > 0}>
                <p class="m-0 text-sm text-fg" role="status">
                  {s().over.length === 0
                    ? `No line is longer than ${width()} characters.`
                    : `${plural(s().over.length, 'line is', 'lines are')} longer than ${width()} characters: line ${lineList(s().over)}.`}
                </p>
              </Show>
            </>
          );
        }}
      </CountShell>

      <ToolContent route="line-counter" copy={copy} />
    </main>
  );
}
