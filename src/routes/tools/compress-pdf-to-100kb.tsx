import PdfTargetPage from '../../components/PdfTargetPage';
import { Preview } from '../previews/compress-pdf-to-100kb';
import copy from '../../catalogue/compress-pdf-to-100kb/copy';

export default function Tool() {
  return <PdfTargetPage tool="compress-pdf-to-100kb" copy={copy} initial="100kb" preview={Preview} />;
}
