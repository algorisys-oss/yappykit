import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { PdfPicker, MarkupWorkbench, type LoadedPdf } from '../../components/PdfMarkup';
import { Preview } from '../previews/pdf-editor';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/pdf-editor/copy';

/**
 * PDF Editor (English only; see src/catalogue). The annotator's marks plus
 * deleting, turning and reordering pages, saved together in one pass and
 * undone together from one history (components/PdfMarkup).
 */
export default function Tool() {
  useSeo('pdf-editor', copy);
  const [pdf, setPdf] = createSignal<LoadedPdf | null>(null);

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-editor" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <PdfPicker id="pdf-editor-file" source={pdf()} onLoad={setPdf} />
        <Show when={pdf()} keyed>
          {(p) => <MarkupWorkbench pdf={p} tool="pdf-editor" pageOps={true} saveLabel="Save the edited PDF" />}
        </Show>
      </div>
      <ToolContent route="pdf-editor" copy={copy} />
    </main>
  );
}
