import PdfTargetPage from '../../components/PdfTargetPage';
import { Preview } from '../previews/compress-pdf-to-500kb';
import copy from '../../catalogue/compress-pdf-to-500kb/copy';

export default function Tool() {
  return <PdfTargetPage tool="compress-pdf-to-500kb" copy={copy} initial="500kb" preview={Preview} />;
}
