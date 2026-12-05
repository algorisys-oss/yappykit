import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-delete-blank';
import copy from '../../catalogue/pdf-delete-blank/copy';

/** Remove Blank Pages from a PDF (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-delete-blank" copy={copy} preview={Preview} mode="delete-blank" />;
}
