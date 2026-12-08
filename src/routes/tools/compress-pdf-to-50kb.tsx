import PdfTargetPage from '../../components/PdfTargetPage';
import { Preview } from '../previews/compress-pdf-to-50kb';
import copy from '../../catalogue/compress-pdf-to-50kb/copy';

export default function Tool() {
  return <PdfTargetPage tool="compress-pdf-to-50kb" copy={copy} initial="50kb" preview={Preview} />;
}
