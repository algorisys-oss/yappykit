import { SocialFrame } from './social-frame';

/** A story frame with the band text must stay inside. */
export function Preview() {
  return <SocialFrame w={1080} h={1920} keep={{ x: 0, y: 250, w: 1080, h: 1420 }} />;
}
