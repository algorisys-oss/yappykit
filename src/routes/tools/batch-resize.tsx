import BatchImageTool from '../../components/BatchImageTool';
import { Preview } from '../previews/batch-resize';
import copy from '../../catalogue/batch-resize/copy';

/** Batch Resize (English only; see src/catalogue). The shared batch page, showing only the resize step. */
export default function Tool() {
  return (
    <BatchImageTool
      tool="batch-resize"
      copy={copy}
      preview={Preview}
      suffix="resized"
      zipName="resized-images.zip"
      verb="Resize"
      show={{ resize: true }}
    />
  );
}
