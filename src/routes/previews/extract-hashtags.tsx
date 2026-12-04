import { pulledPreview } from './pulled';

/** Hashtags pulled out of a caption, each listed once. */
export function Preview() {
  return pulledPreview(['#travel', '#Lisbon', '#food']);
}
