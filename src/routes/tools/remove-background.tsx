import KeyOutTool from '../../components/KeyOutTool';
import { Preview } from '../previews/remove-background';
import copy from '../../catalogue/remove-background/copy';

/** Remove Solid Background (English only; see src/catalogue). The shared colour-removal page in its "remove" mode. */
export default function Tool() {
  return <KeyOutTool tool="remove-background" copy={copy} preview={Preview} mode="remove" suffix="no-background" />;
}
