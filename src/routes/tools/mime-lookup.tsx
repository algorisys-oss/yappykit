import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import ReferenceTool from '../../components/ReferenceTool';
import { MimeLookupPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { lookupMime, mimeEntries } from '@core/reference/mime';
import copy from '../../catalogue/mime-lookup/copy';

const ENTRIES = mimeEntries();

/** MIME Type Lookup (English only; see src/catalogue). */
export default function Tool() {
  useSeo('mime-lookup', copy);
  const [input, setInput] = createSignal('photo.webp');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const { type, note } = lookupMime(input());
    return [
      {
        rows: [
          { label: 'MIME type', value: type.mime },
          { label: 'Extensions', value: type.exts.map((e) => `.${e}`).join(' ') },
          { label: 'What it is', value: type.description },
          ...(type.older ? [{ label: 'Also seen as', value: type.older.join(', ') }] : []),
        ],
        note,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="mime-lookup" preview={MimeLookupPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="mime" compute={compute} empty="Type a file name, an extension or a MIME type.">
        <CalcField
          id="mime-input"
          label="File name, extension or MIME type"
          value={input()}
          onInput={setInput}
          placeholder="report.pdf, .webp or image/webp"
        />
      </CalcTool>
      <h2 class="mt-12 text-xl font-bold">Every type in the table</h2>
      <ReferenceTool id="mime-table" entries={ENTRIES} searchLabel="Search the table" placeholder="webp, video, office…" />
      <ToolContent route="mime-lookup" copy={copy} />
    </main>
  );
}
