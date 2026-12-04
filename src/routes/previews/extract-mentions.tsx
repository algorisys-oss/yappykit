import { pulledPreview } from './pulled';

/** @mentions pulled out of a thread of comments, each listed once. */
export function Preview() {
  return pulledPreview(['@ana', '@bo.dev', '@li_m']);
}
