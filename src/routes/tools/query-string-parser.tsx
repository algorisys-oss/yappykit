import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { QueryStringParserPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseQuery, queryToJson } from '@core/url/query';
import copy from '../../catalogue/query-string-parser/copy';

/** Query String Parser (English only; see src/catalogue). */
export default function Tool() {
  useSeo('query-string-parser', copy);
  const [input, setInput] = createSignal('https://shop.example/search?q=red+shoes&size=9&tag=sale&tag=new&from=caf%C3%A9');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const { params } = parseQuery(input());
    if (params.length === 0) {
      throw new Error('There is no query string here. A query starts after the ? in a URL, like ?q=shoes&size=9.');
    }
    return [
      {
        title: params.length === 1 ? '1 parameter' : `${params.length} parameters`,
        rows: params.map((p) => ({
          label: p.key === '' ? '(no name)' : p.key,
          value: p.value,
          hint:
            [
              p.repeated ? 'This name appears more than once.' : '',
              p.hasValue ? '' : 'No = sign: a flag with no value.',
              ...p.problems.map((x) => `Not decoded ${x}.`),
            ]
              .filter(Boolean)
              .join(' ') || undefined,
        })),
      },
      {
        title: 'As JSON',
        rows: [{ label: 'JSON', value: JSON.stringify(queryToJson(params)) }],
        note: 'A name that appears more than once becomes a list, which is how most server frameworks read it.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="query-string-parser" preview={QueryStringParserPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="query-parser" compute={compute} empty="Paste a URL or a query string such as ?q=shoes&size=9.">
        <CalcField
          id="query-parser-input"
          label="URL or query string"
          value={input()}
          onInput={setInput}
          inputMode="url"
          placeholder="?q=shoes&size=9"
          hint="A whole URL, ?a=1&b=2, or just a=1&b=2."
        />
      </CalcTool>
      <ToolContent route="query-string-parser" copy={copy} />
    </main>
  );
}
