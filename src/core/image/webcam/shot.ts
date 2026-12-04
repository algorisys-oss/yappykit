/**
 * The parts of taking a webcam photo that are not the camera itself: what to
 * call the file, which camera comes next, and what to say when the camera
 * cannot be used.
 *
 * The failure messages matter most. A camera page that shows a black box
 * when permission was refused, or when another app holds the camera, reads as
 * "this site is broken". Each cause has its own plain sentence, using the same
 * classification as the camera test (core/media/diagnose).
 */
import type { MediaFault } from '../../media/diagnose';

export const COUNTDOWNS = [0, 3, 5, 10] as const;

const two = (n: number) => String(n).padStart(2, '0');

/** photo-2026-12-05-140309.jpg, in local time, so it sorts by when it was taken. */
export function photoName(at: Date, ext: 'jpg' | 'png'): string {
  const date = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const time = `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`;
  return `photo-${date}-${time}.${ext}`;
}

/** The camera after `current`, wrapping round; null with fewer than two cameras. */
export function nextCamera(ids: readonly string[], current: string | null): string | null {
  if (ids.length < 2) return null;
  const at = current === null ? -1 : ids.indexOf(current);
  // An unknown current camera is almost always the default, which is listed first.
  return ids[at === -1 ? 1 : (at + 1) % ids.length]!;
}

export function cameraProblem(fault: MediaFault): string {
  switch (fault) {
    case 'insecure':
      return 'Cameras only work on a secure (https) page. Open this page over https and try again.';
    case 'unsupported':
      return 'This browser does not offer a camera to web pages. Try a current version of Chrome, Edge, Firefox or Safari.';
    case 'denied':
      return 'Camera access was refused. Allow the camera for this site in your browser’s site settings, then press Start the camera again.';
    case 'notFound':
      return 'No camera was found on this device. Connect a webcam, or open this page on a phone or laptop that has one.';
    case 'inUse':
      return 'The camera is in use by another app, such as a video call. Close that app, then press Start the camera again.';
    case 'overconstrained':
      return 'This camera could not start with the settings asked for. Switch to another camera, or try again.';
    case 'unknown':
      return 'The camera could not be started. Check that it is connected and not in use, then try again.';
  }
}
