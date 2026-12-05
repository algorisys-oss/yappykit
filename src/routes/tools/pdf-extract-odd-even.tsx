import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-extract-odd-even';
import copy from '../../catalogue/pdf-extract-odd-even/copy';

/** Odd and Even Pages of a PDF (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-extract-odd-even" copy={copy} preview={Preview} mode="odd-even" />;
}
