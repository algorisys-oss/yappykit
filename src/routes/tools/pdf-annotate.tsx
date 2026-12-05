import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { PdfPicker, MarkupWorkbench, type LoadedPdf } from '../../components/PdfMarkup';
import { Preview } from '../previews/pdf-annotate';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/pdf-annotate/copy';

/**
 * PDF Annotator (English only; see src/catalogue). Text, highlights, boxes,
 * lines, arrows and pen strokes, drawn into the pages with undo. The whole
 * workflow is shared with the PDF Editor through components/PdfMarkup; this
 * page is that workflow without the page operations.
 */
export default function Tool() {
  useSeo('pdf-annotate', copy);
  const [pdf, setPdf] = createSignal<LoadedPdf | null>(null);

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-annotate" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <PdfPicker id="pdf-annotate-file" source={pdf()} onLoad={setPdf} />
        <Show when={pdf()} keyed>
          {(p) => <MarkupWorkbench pdf={p} tool="pdf-annotate" pageOps={false} saveLabel="Save the annotated PDF" />}
        </Show>
      </div>
      <ToolContent route="pdf-annotate" copy={copy} />
    </main>
  );
}
