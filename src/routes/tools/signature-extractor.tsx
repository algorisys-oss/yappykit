import KeyOutTool from '../../components/KeyOutTool';
import { Preview } from '../previews/signature-extractor';
import copy from '../../catalogue/signature-extractor/copy';

/** Signature Extractor (English only; see src/catalogue). The shared colour-removal page in its "signature" mode. */
export default function Tool() {
  return <KeyOutTool tool="signature-extractor" copy={copy} preview={Preview} mode="signature" suffix="signature" />;
}
