import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-rotate';
import copy from '../../catalogue/pdf-rotate/copy';

/** Rotate PDF Pages (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-rotate" copy={copy} preview={Preview} mode="rotate" />;
}
