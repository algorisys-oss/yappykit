import PdfPagesTool from '../../components/PdfPagesTool';
import { Preview } from '../previews/pdf-reverse';
import copy from '../../catalogue/pdf-reverse/copy';

/** Reverse PDF Page Order (English only; see src/catalogue). The page is one mode of the shared PDF page tool. */
export default function Tool() {
  return <PdfPagesTool tool="pdf-reverse" copy={copy} preview={Preview} mode="reverse" />;
}
