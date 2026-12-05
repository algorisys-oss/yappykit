/**
 * What to say when a recorder cannot start, per device.
 *
 * The causes come from core/media/diagnose (classifyMediaError); this adds
 * the screen, whose rules differ: refusing the screen picker and pressing
 * its Cancel button both arrive as NotAllowedError, and phones have no
 * screen sharing for web pages at all.
 */
import type { MediaFault } from '../diagnose';

export type RecordSource = 'microphone' | 'camera' | 'screen';

const NAME = { microphone: 'microphone', camera: 'camera', screen: 'screen' } as const;
const Cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export function recorderProblem(fault: MediaFault, source: RecordSource): string {
  const d = NAME[source];
  if (source === 'screen') {
    switch (fault) {
      case 'denied':
        return 'Screen sharing was cancelled or blocked. Press Start recording and pick a screen, window or tab. If no picker appears, allow screen sharing for this site in your browser settings.';
      case 'unsupported':
        return 'This browser cannot share the screen with a web page. Phones and tablets do not offer it at all; use Chrome, Edge, Firefox or Safari on a computer.';
      case 'notFound':
        return 'The browser found nothing to share. Try again and pick a screen, window or tab.';
      case 'inUse':
        return 'The screen could not be captured. On a Mac, allow your browser under System Settings, Privacy and Security, Screen Recording, then restart the browser.';
      default:
        break;
    }
  }
  switch (fault) {
    case 'insecure':
      return `Recording only works on a secure (https) page. Open this page over https and try again.`;
    case 'unsupported':
      return `This browser does not offer a ${d} to web pages. Try a current version of Chrome, Edge, Firefox or Safari.`;
    case 'denied':
      return `${Cap(d)} access was refused. Allow the ${d} for this site in your browser's site settings, then press Start recording again.`;
    case 'notFound':
      return `No ${d} was found on this device. Connect one, or choose another in the list, then try again.`;
    case 'inUse':
      return `The ${d} is in use by another app, such as a video call. Close that app, then press Start recording again.`;
    case 'overconstrained':
      return `The ${d} could not start with the settings asked for. Choose another device or a lower resolution, then try again.`;
    case 'unknown':
      return `The ${d} could not be started. Check that it is connected and allowed, then try again.`;
  }
}

/** Whether getDisplayMedia exists here; it is absent on phones and on plain http. */
export function screenSupport(md: { getDisplayMedia?: unknown } | undefined, secure: boolean): 'ok' | 'insecure' | 'unsupported' {
  if (typeof md?.getDisplayMedia === 'function') return 'ok';
  return secure ? 'unsupported' : 'insecure';
}
