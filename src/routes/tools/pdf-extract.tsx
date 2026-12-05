import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-extract';
import copy from '../../catalogue/pdf-extract/copy';

/** Extract Pages from a PDF (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-extract" copy={copy} preview={Preview} mode="extract" />;
}
