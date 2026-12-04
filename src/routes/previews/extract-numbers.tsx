import { pulledPreview } from './pulled';

/** Numbers pulled out of a page of text, one per line, as written. */
export function Preview() {
  return pulledPreview(['1,234.50', '-3', '2.5e3']);
}
