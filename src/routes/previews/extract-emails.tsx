import { pulledPreview } from './pulled';

/** Email addresses pulled out of a page of text, one per line. */
export function Preview() {
  return pulledPreview(['ana@a.io', 'bo@mail.uk', 'li@x.org']);
}
