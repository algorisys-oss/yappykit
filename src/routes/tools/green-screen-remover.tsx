import KeyOutTool from '../../components/KeyOutTool';
import { Preview } from '../previews/green-screen-remover';
import copy from '../../catalogue/green-screen-remover/copy';

/** Green Screen Remover (English only; see src/catalogue). The shared colour-removal page in its "chroma" mode. */
export default function Tool() {
  return <KeyOutTool tool="green-screen-remover" copy={copy} preview={Preview} mode="chroma" suffix="keyed" />;
}
