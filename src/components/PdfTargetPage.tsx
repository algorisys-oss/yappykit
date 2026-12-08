import type { JSX } from 'solid-js';
import ToolHero from './ToolHero';
import ToolContent from '../routes/tool-content';
import { useSeo } from '../lib/seo';
import { PdfCompressPanel, type TargetValue } from '../routes/tools/pdf-compressor';
import type { ToolCopy } from '../catalogue/types';
import type { AnyToolKey } from '../i18n/routes';

/**
 * An English "Compress PDF to N KB" page: the shared compressor, opened on the
 * limit the visitor searched for, with that page's own copy around it.
 */
export default function PdfTargetPage(props: { tool: AnyToolKey; copy: ToolCopy; initial: TargetValue; preview: () => JSX.Element }) {
  useSeo(props.tool, props.copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={props.copy.heroTitle} tool={props.tool} preview={props.preview}>
        {props.copy.heroNote}
      </ToolHero>
      <PdfCompressPanel initial={props.initial} />
      <ToolContent route={props.tool} copy={props.copy} />
    </main>
  );
}
