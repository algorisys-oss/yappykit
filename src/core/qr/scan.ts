/**
 * What a scanned QR code says, and what to be careful about before acting on it.
 *
 * A QR code hides its link until it is scanned, which is why "quishing" works:
 * a sticker over a parking meter's real code sends people to a lookalike
 * payment page. So the scanner never opens anything by itself. It shows the
 * text, names the site a link really goes to, and lists the tricks it can see
 * in the address. The checks are deliberately simple rules about the address
 * itself; they cannot tell whether a site is honest.
 */
import { parseWifi, type WifiNetwork } from './wifi';

export type Scan =
  | { kind: 'link'; text: string; url: string; host: string; site: string; openable: true; warnings: string[] }
  | { kind: 'other-link'; text: string; scheme: string; warnings: string[] }
  | { kind: 'wifi'; text: string; network: WifiNetwork }
  | { kind: 'contact'; text: string }
  | { kind: 'email'; text: string }
  | { kind: 'phone'; text: string }
  | { kind: 'text'; text: string };

/** Scale a width and height down so the long side is at most `max`; never up. */
export function fitWithin(w: number, h: number, max: number): { w: number; h: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/**
 * Second-level names that sit under a country code, as in example.co.uk.
 * A short rule rather than the full Public Suffix List, so a few unusual
 * registries (such as city-level names) are read one level too short.
 */
const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'gov', 'ac', 'edu', 'ne', 'or', 'go', 'gob', 'nic', 'mil']);

/** Endings people mistake for the end of an address when they appear in the middle. */
const TLD_LIKE = new Set(['com', 'net', 'org', 'gov', 'edu', 'co', 'io', 'uk', 'us', 'de', 'in', 'app']);

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'rebrand.ly', 't.ly', 's.id', 'qrco.de', 'lnkd.in',
]);

const isIp = (host: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');

/** The registered name a host belongs to: login.bank.co.uk is bank.co.uk. */
export function siteOf(host: string): string {
  if (isIp(host)) return host;
  const labels = host.replace(/\.$/, '').split('.');
  if (labels.length <= 2) return labels.join('.');
  const tld = labels.at(-1)!;
  const second = labels.at(-2)!;
  const take = tld.length === 2 && SECOND_LEVEL.has(second) ? 3 : 2;
  return labels.slice(-take).join('.');
}

function linkWarnings(url: URL, site: string): string[] {
  const w: string[] = [];
  const host = url.hostname;
  if (url.username || url.password)
    w.push(`The part before the @ is not where this goes. Browsers ignore it as a login name, and the link opens ${host}.`);
  if (host.split('.').some((l) => l.startsWith('xn--')))
    w.push('The address uses letters from other alphabets (shown here as xn--). Some of them look exactly like Latin letters, which is how lookalike sites copy real names.');
  if (isIp(host)) w.push('This goes to a bare IP address, not a named site. Real shops and banks almost never send people to one.');
  else {
    const sub = host.slice(0, Math.max(0, host.length - site.length - 1)).split('.').filter(Boolean);
    if (sub.some((l) => TLD_LIKE.has(l)))
      w.push(`The start of this address looks like a site name, but it is only a prefix. The site is really ${site}.`);
  }
  if (SHORTENERS.has(host.replace(/^www\./, '')))
    w.push('This is a link shortener, so the real destination is hidden until it redirects. Be careful with anything that asks you to log in or pay.');
  if (url.protocol === 'http:') w.push('This link is not encrypted (http, not https). Do not type a password or card number on the page it opens.');
  return w;
}

export function describeScan(raw: string): Scan {
  const text = raw;
  const t = raw.trim();
  const wifi = parseWifi(t);
  if (wifi) return { kind: 'wifi', text, network: wifi };
  if (/^BEGIN:VCARD/i.test(t)) return { kind: 'contact', text };
  if (/^mailto:/i.test(t)) return { kind: 'email', text };
  if (/^tel:/i.test(t)) return { kind: 'phone', text };

  // A bare www. address is a link to every phone camera, so read it as one.
  const candidate = /^www\.[^\s]+$/i.test(t) ? `https://${t}` : t;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(candidate)?.[1]?.toLowerCase();
  if (scheme === 'http' || scheme === 'https') {
    try {
      const url = new URL(candidate);
      const site = siteOf(url.hostname);
      return { kind: 'link', text, url: url.href, host: url.hostname, site, openable: true, warnings: linkWarnings(url, site) };
    } catch {
      return { kind: 'text', text };
    }
  }
  // "Note: hello" is text; "otpauth://..." is a link for another app.
  if (scheme && /^[a-z][a-z0-9+.-]*:\S/i.test(t)) {
    const warnings =
      scheme === 'javascript' || scheme === 'data'
        ? [`This is a ${scheme}: link. It runs or shows content straight from the code rather than opening a site, so it is never made clickable here.`]
        : [`This is a ${scheme}: link for another app. It is shown as text and not opened.`];
    return { kind: 'other-link', text, scheme, warnings };
  }
  return { kind: 'text', text };
}
