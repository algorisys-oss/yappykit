import BatchImageTool from '../../components/BatchImageTool';
import { Preview } from '../previews/image-transform';
import copy from '../../catalogue/image-transform/copy';

/** Rotate, Flip and Crop (English only; see src/catalogue). The shared batch page, showing the turn, flip and crop steps. */
export default function Tool() {
  return (
    <BatchImageTool
      tool="image-transform"
      copy={copy}
      preview={Preview}
      suffix="transformed"
      zipName="transformed-images.zip"
      verb="Transform"
      show={{ turn: true, crop: true }}
    />
  );
}
