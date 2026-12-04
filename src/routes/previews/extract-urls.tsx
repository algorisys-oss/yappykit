import { pulledPreview } from './pulled';

/** Links pulled out of a page of text, one per line. */
export function Preview() {
  return pulledPreview(['https://a.io', 'www.b.org', 'http://c.dev']);
}
