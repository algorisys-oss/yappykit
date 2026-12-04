/**
 * The character limits people write against, and how a text message is
 * billed. Platform limits change; these were checked in December 2026.
 */

export interface PlatformLimit {
  id: string;
  name: string;
  limit: number;
  /** Where the platform counts differently from a plain character count. */
  note?: string;
}

export const PLATFORM_LIMITS: readonly PlatformLimit[] = [
  { id: 'x', name: 'X post', limit: 280, note: 'X counts a link as 23 and most emoji and Chinese, Japanese or Korean characters as 2.' },
  { id: 'bluesky', name: 'Bluesky post', limit: 300 },
  { id: 'threads', name: 'Threads post', limit: 500 },
  { id: 'title', name: 'Page title in search', limit: 60, note: 'Google cuts titles by pixel width, so about 60.' },
  { id: 'meta', name: 'Meta description', limit: 160, note: 'Google cuts by pixel width, so aim for 150 to 160.' },
  { id: 'instagram', name: 'Instagram caption', limit: 2200 },
  { id: 'linkedin', name: 'LinkedIn post', limit: 3000 },
];

// The GSM 03.38 default alphabet, and the extension table whose characters
// are sent as an escape plus a character, so they cost two.
const GSM_BASIC = new Set(
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà',
);
const GSM_EXTENDED = new Set('^{}\\[~]|€\f');

export interface SmsInfo {
  encoding: 'GSM-7' | 'UCS-2';
  /** Septets for GSM-7, UTF-16 code units for UCS-2. */
  units: number;
  segments: number;
  /** Room in each message at this length: 160 or 153 for GSM-7, 70 or 67 for UCS-2. */
  perSegment: number;
  /** Units left before the next message starts. */
  left: number;
  /** The first character that forced UCS-2, so the visitor can swap it out. */
  culprit: string | null;
}

export function smsInfo(text: string): SmsInfo {
  let septets = 0;
  let culprit: string | null = null;
  for (const ch of text) {
    if (GSM_BASIC.has(ch)) septets += 1;
    else if (GSM_EXTENDED.has(ch)) septets += 2;
    else {
      culprit = ch;
      break;
    }
  }
  const gsm = culprit === null;
  // One character outside the GSM alphabet sends the whole message as UCS-2.
  const units = gsm ? septets : text.length;
  const single = gsm ? 160 : 70;
  // A split message spends room in each part on a header that joins them up.
  const multi = gsm ? 153 : 67;
  const segments = units === 0 ? 0 : units <= single ? 1 : Math.ceil(units / multi);
  const perSegment = segments > 1 ? multi : single;
  return { encoding: gsm ? 'GSM-7' : 'UCS-2', units, segments, perSegment, left: Math.max(segments, 1) * perSegment - units, culprit };
}
