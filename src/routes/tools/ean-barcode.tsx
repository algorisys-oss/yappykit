import ToolHero from '../../components/ToolHero';
import RetailBarcodeTool from '../../components/RetailBarcodeTool';
import { Preview } from '../previews/ean-barcode';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/ean-barcode/copy';

/** EAN Barcode Generator (English only; see src/catalogue). Shares its body and core with the UPC page. */
export default function Tool() {
  useSeo('ean-barcode', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ean-barcode" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <RetailBarcodeTool id="ean" kinds={['ean13', 'ean8']} placeholder="400638133393" />
      <ToolContent route="ean-barcode" copy={copy} />
    </main>
  );
}
