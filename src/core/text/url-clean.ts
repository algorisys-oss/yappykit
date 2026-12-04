/**
 * Tracking parameters out of links.
 *
 * The query string is edited as text rather than through new URL(), which
 * would re-encode the path and lower-case the host: a link that had nothing to
 * remove comes back byte for byte as it went in.
 */

const ANYWHERE = new Set([
  'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'yclid', 'twclid', 'ttclid',
  'li_fat_id', 'igshid', 'mc_cid', 'mc_eid', '_hsenc', '_hsmi', '__hssc', '__hstc', '__hsfp',
  'hsctatracking', 'mkt_tok', 'oly_anon_id', 'oly_enc_id', 'vero_id', 'vero_conv', '_gl', 'srsltid',
  'rb_clickid', 'irclickid', 'epik', '_openstat', 'wickedid', 'sccid',
]);

/** Parameters that track only on these sites; elsewhere the same name may matter. */
const BY_HOST: [RegExp, Set<string>][] = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, new Set(['si', 'pp'])],
  [/(^|\.)spotify\.com$/, new Set(['si'])],
  [/(^|\.)instagram\.com$/, new Set(['igsh'])],
  [/(^|\.)(twitter\.com|x\.com)$/, new Set(['s', 't'])],
  [/(^|\.)tiktok\.com$/, new Set(['_r', '_t', 'is_from_webapp', 'sender_device'])],
];

function hostOf(url: string): string {
  return (url.match(/^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^:/?#]+)/i)?.[1] ?? '').toLowerCase();
}

function isTracking(name: string, host: string): boolean {
  let key = name.toLowerCase();
  try {
    key = decodeURIComponent(key);
  } catch {
    // A malformed escape is just a name we do not recognise.
  }
  if (key.startsWith('utm_') || ANYWHERE.has(key)) return true;
  return BY_HOST.some(([re, names]) => re.test(host) && names.has(key));
}

export function cleanUrl(url: string): { url: string; removed: string[] } {
  const hash = url.indexOf('#');
  const beforeHash = hash < 0 ? url : url.slice(0, hash);
  const fragment = hash < 0 ? '' : url.slice(hash);
  const q = beforeHash.indexOf('?');
  if (q < 0) return { url, removed: [] };
  const host = hostOf(url);
  const removed: string[] = [];
  const kept = beforeHash
    .slice(q + 1)
    .split('&')
    .filter((pair) => {
      if (pair === '') return false;
      const name = pair.split('=')[0]!;
      if (!isTracking(name, host)) return true;
      removed.push(name);
      return false;
    });
  if (removed.length === 0) return { url, removed };
  return { url: beforeHash.slice(0, q) + (kept.length ? `?${kept.join('&')}` : '') + fragment, removed };
}

/**
 * Cleans every http(s) link inside a block of text. Punctuation that ends a
 * sentence is not part of the link, and neither is a closing bracket whose
 * opening one is outside it.
 */
export function cleanUrlsInText(text: string): { text: string; links: number; removed: number } {
  let links = 0;
  let removed = 0;
  const out = text.replace(/https?:\/\/[^\s<>"'`]+/gi, (match) => {
    let url = match.replace(/[.,;:!?]+$/, '');
    while (url.endsWith(')') && (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)) {
      url = url.slice(0, -1).replace(/[.,;:!?]+$/, '');
    }
    const tail = match.slice(url.length);
    const cleaned = cleanUrl(url);
    links += 1;
    removed += cleaned.removed.length;
    return cleaned.url + tail;
  });
  return { text: out, links, removed };
}
