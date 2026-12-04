import ToolHero from '../../components/ToolHero';
import TransformTool, { sizeNote } from '../../components/TransformTool';
import { SqlMinifierPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { minifySql } from '@core/format/sql';
import copy from '../../catalogue/sql-minifier/copy';

/** SQL Minifier (English only; see src/catalogue). */
export default function Tool() {
  useSeo('sql-minifier', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sql-minifier" preview={SqlMinifierPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="sql-minifier"
        inputLabel="Your SQL"
        outputLabel="SQL on one line"
        placeholder="SELECT * FROM orders -- paste a query"
        transform={minifySql}
        note={sizeNote}
        extension="sql"
      />
      <ToolContent route="sql-minifier" copy={copy} />
    </main>
  );
}
