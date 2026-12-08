import PdfTargetPage from '../../components/PdfTargetPage';
import { Preview } from '../previews/compress-pdf-to-200kb';
import copy from '../../catalogue/compress-pdf-to-200kb/copy';

export default function Tool() {
  return <PdfTargetPage tool="compress-pdf-to-200kb" copy={copy} initial="200kb" preview={Preview} />;
}
