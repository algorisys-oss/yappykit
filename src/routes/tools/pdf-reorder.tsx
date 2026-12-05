import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-reorder';
import copy from '../../catalogue/pdf-reorder/copy';

/** Reorder PDF Pages (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-reorder" copy={copy} preview={Preview} mode="reorder" />;
}
