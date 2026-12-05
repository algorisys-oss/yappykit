import BatchImageTool from '../../components/BatchImageTool';
import { Preview } from '../previews/batch-images';
import copy from '../../catalogue/batch-images/copy';

/** Batch Image Processor (English only; see src/catalogue). The shared batch page, showing every step: turn and flip, crop, resize and format. */
export default function Tool() {
  return (
    <BatchImageTool
      tool="batch-images"
      copy={copy}
      preview={Preview}
      suffix="edited"
      zipName="batch-images.zip"
      verb="Process"
      show={{ resize: true, crop: true, turn: true, format: true }}
    />
  );
}
