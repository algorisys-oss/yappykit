import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { SqlFormatterPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatSql, type SqlFormatOptions } from '@core/format/sql';
import copy from '../../catalogue/sql-formatter/copy';

type KeywordCase = NonNullable<SqlFormatOptions['keywordCase']>;

/** SQL Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sql-formatter', copy);
  const [keywordCase, setKeywordCase] = createSignal<KeywordCase>('upper');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sql-formatter" preview={SqlFormatterPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="sql-formatter"
        inputLabel="Your SQL"
        outputLabel="Formatted SQL"
        placeholder="select id, name from users where active = 1 order by name"
        transform={(sql) => formatSql(sql, { keywordCase: keywordCase() })}
        extension="sql"
        options={
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-sm font-medium">Keywords</span>
            <SegmentedControl
              aria-label="Keywords"
              options={[
                { value: 'upper', label: 'SELECT' },
                { value: 'lower', label: 'select' },
                { value: 'preserve', label: 'As typed' },
              ]}
              value={keywordCase()}
              onChange={setKeywordCase}
            />
          </div>
        }
      />
      <ToolContent route="sql-formatter" copy={copy} />
    </main>
  );
}
