import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-delete-pages';
import copy from '../../catalogue/pdf-delete-pages/copy';

/** Delete Pages from a PDF (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-delete-pages" copy={copy} preview={Preview} mode="delete" />;
}
