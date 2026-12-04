import { createSignal, For } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { QueryStringBuilderPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildQuery, joinUrl, type SpaceStyle } from '@core/url/query';
import copy from '../../catalogue/query-string-builder/copy';

interface Row {
  id: number;
  key: string;
  value: string;
}

/** Query String Builder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('query-string-builder', copy);
  let next = 3;
  const [base, setBase] = createSignal('https://example.com/search');
  const [spaces, setSpaces] = createSignal<SpaceStyle>('percent');
  const [rows, setRows] = createSignal<Row[]>([
    { id: 1, key: 'q', value: 'fish & chips' },
    { id: 2, key: 'city', value: 'Zürich' },
  ]);

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = () => setRows((rs) => [...rs, { id: next++, key: '', value: '' }]);
  const remove = (id: number) => setRows((rs) => rs.filter((r) => r.id !== id));

  function compute(): CalcSection[] | null {
    const query = buildQuery(rows(), spaces());
    if (query === '') return null;
    const out: CalcSection[] = [{ rows: [{ label: 'Query string', value: `?${query}` }] }];
    if (base().trim() !== '') out[0]!.rows.push({ label: 'Full URL', value: joinUrl(base(), query) });
    return out;
  }

  const input = 'box-border min-h-11 w-full min-w-0 rounded border border-border bg-bg px-3 font-mono text-sm text-fg';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="query-string-builder" preview={QueryStringBuilderPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="query-builder" compute={compute} empty="Give at least one parameter a name.">
        <CalcField
          id="query-builder-base"
          label="Base URL (optional)"
          value={base()}
          onInput={setBase}
          inputMode="url"
          placeholder="https://example.com/search"
        />
        <fieldset class="m-0 space-y-2 border-0 p-0">
          <legend class="mb-1 text-sm font-medium">Parameters</legend>
          <For each={rows()}>
            {(row, i) => (
              <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                <input
                  aria-label={`Name ${i() + 1}`}
                  placeholder="name"
                  value={row.key}
                  onInput={(e) => update(row.id, { key: e.currentTarget.value })}
                  spellcheck={false}
                  autocomplete="off"
                  class={input}
                />
                <input
                  aria-label={`Value ${i() + 1}`}
                  placeholder="value"
                  value={row.value}
                  onInput={(e) => update(row.id, { value: e.currentTarget.value })}
                  spellcheck={false}
                  autocomplete="off"
                  class={input}
                />
                <button
                  type="button"
                  onClick={() => remove(row.id)}
                  aria-label={`Remove parameter ${i() + 1}`}
                  class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent"
                >
                  Remove
                </button>
              </div>
            )}
          </For>
          <button
            type="button"
            onClick={add}
            class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent"
          >
            Add a parameter
          </button>
        </fieldset>
        <div>
          <p class="mb-1 text-sm font-medium">Write spaces as</p>
          <SegmentedControl
            aria-label="Write spaces as"
            options={[
              { value: 'percent', label: '%20' },
              { value: 'plus', label: '+ (form style)' },
            ]}
            value={spaces()}
            onChange={setSpaces}
          />
        </div>
      </CalcTool>
      <ToolContent route="query-string-builder" copy={copy} />
    </main>
  );
}
