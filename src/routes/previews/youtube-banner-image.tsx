import { SocialFrame } from './social-frame';

/** A YouTube banner with the centre strip every device shows. */
export function Preview() {
  return <SocialFrame w={2560} h={1440} keep={{ x: 507, y: 508, w: 1546, h: 423 }} />;
}
