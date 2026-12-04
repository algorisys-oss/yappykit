import ToolHero from '../../components/ToolHero';
import RetailBarcodeTool from '../../components/RetailBarcodeTool';
import { Preview } from '../previews/upc-barcode';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/upc-barcode/copy';

/** UPC Barcode Generator (English only; see src/catalogue). Shares its body and core with the EAN page. */
export default function Tool() {
  useSeo('upc-barcode', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="upc-barcode" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <RetailBarcodeTool id="upc" kinds={['upca']} placeholder="03600029145" />
      <ToolContent route="upc-barcode" copy={copy} />
    </main>
  );
}
