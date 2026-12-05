import BatchImageTool from '../../components/BatchImageTool';
import { Preview } from '../previews/batch-crop';
import copy from '../../catalogue/batch-crop/copy';

/** Batch Crop (English only; see src/catalogue). The shared batch page, showing only the crop step. */
export default function Tool() {
  return (
    <BatchImageTool
      tool="batch-crop"
      copy={copy}
      preview={Preview}
      suffix="cropped"
      zipName="cropped-images.zip"
      verb="Crop"
      show={{ crop: true }}
      initial={{ crop: '1:1' }}
    />
  );
}
