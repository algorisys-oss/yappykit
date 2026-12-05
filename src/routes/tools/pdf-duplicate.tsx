import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-duplicate';
import copy from '../../catalogue/pdf-duplicate/copy';

/** Duplicate PDF Pages (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-duplicate" copy={copy} preview={Preview} mode="duplicate" />;
}
