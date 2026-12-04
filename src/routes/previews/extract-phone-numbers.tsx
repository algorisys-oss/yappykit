import { pulledPreview } from './pulled';

/** Phone numbers pulled out of a page of text, one per line. */
export function Preview() {
  return pulledPreview(['+44 20 7946', '(555) 0142', '020 7946']);
}
