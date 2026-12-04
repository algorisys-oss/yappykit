import { DecodeError } from './decode-error';

/**
 * The named references of HTML 4, which are the ones people actually meet in
 * text: the Latin-1 letters and symbols, Greek, arrows, maths, typographic
 * quotes and dashes. HTML5 adds about two thousand more (&NotNestedLessLess;),
 * which nobody types; one this table does not know is left as written, just as
 * a browser leaves an unknown name.
 */
const LATIN1 =
  'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml';

const GREEK_UPPER = 'Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho';
const GREEK_UPPER2 = 'Sigma Tau Upsilon Phi Chi Psi Omega';
const GREEK_LOWER = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigmaf sigma tau upsilon phi chi psi omega';

const OTHERS: Record<string, number> = {
  quot: 34, amp: 38, apos: 39, lt: 60, gt: 62,
  OElig: 338, oelig: 339, Scaron: 352, scaron: 353, Yuml: 376, fnof: 402, circ: 710, tilde: 732,
  thetasym: 977, upsih: 978, piv: 982,
  ensp: 8194, emsp: 8195, thinsp: 8201, zwnj: 8204, zwj: 8205, lrm: 8206, rlm: 8207,
  ndash: 8211, mdash: 8212, lsquo: 8216, rsquo: 8217, sbquo: 8218, ldquo: 8220, rdquo: 8221, bdquo: 8222,
  dagger: 8224, Dagger: 8225, bull: 8226, hellip: 8230, permil: 8240, prime: 8242, Prime: 8243,
  lsaquo: 8249, rsaquo: 8250, oline: 8254, frasl: 8260, euro: 8364,
  image: 8465, weierp: 8472, real: 8476, trade: 8482, alefsym: 8501,
  larr: 8592, uarr: 8593, rarr: 8594, darr: 8595, harr: 8596, crarr: 8629,
  lArr: 8656, uArr: 8657, rArr: 8658, dArr: 8659, hArr: 8660,
  forall: 8704, part: 8706, exist: 8707, empty: 8709, nabla: 8711, isin: 8712, notin: 8713, ni: 8715,
  prod: 8719, sum: 8721, minus: 8722, lowast: 8727, radic: 8730, prop: 8733, infin: 8734, ang: 8736,
  and: 8743, or: 8744, cap: 8745, cup: 8746, int: 8747, there4: 8756, sim: 8764, cong: 8773, asymp: 8776,
  ne: 8800, equiv: 8801, le: 8804, ge: 8805, sub: 8834, sup: 8835, nsub: 8836, sube: 8838, supe: 8839,
  oplus: 8853, otimes: 8855, perp: 8869, sdot: 8901, lceil: 8968, rceil: 8969, lfloor: 8970, rfloor: 8971,
  // HTML 4 said U+2329/U+232A; HTML5, and so every browser, says these.
  lang: 10216, rang: 10217,
  loz: 9674, spades: 9824, clubs: 9827, hearts: 9829, diams: 9830,
};

function build(): Record<string, string> {
  const table: Record<string, string> = {};
  const run = (names: string, from: number) =>
    names.split(' ').forEach((n, i) => (table[n] = String.fromCodePoint(from + i)));
  run(LATIN1, 160);
  run(GREEK_UPPER, 913);
  run(GREEK_UPPER2, 931); // U+03A2 is unassigned, so the run breaks there
  run(GREEK_LOWER, 945);
  for (const [n, cp] of Object.entries(OTHERS)) table[n] = String.fromCodePoint(cp);
  return table;
}

export const NAMED_ENTITIES: Readonly<Record<string, string>> = build();

/** Character to name, for encoding. The five markup characters are handled first. */
const BY_CHAR = new Map(Object.entries(NAMED_ENTITIES).map(([n, c]) => [c, n]));

const MARKUP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Escape the five characters HTML reads as markup. &#39; rather than &apos;
 * because &apos; is not in HTML 4 and old mail clients still show it raw.
 * With nonAscii, every character past ASCII is escaped too, by name where it
 * has one: for a page or an email whose encoding cannot be trusted.
 */
export function encodeHtmlEntities(text: string, opts: { nonAscii?: boolean } = {}): string {
  let out = '';
  for (const ch of text) {
    if (ch in MARKUP) out += MARKUP[ch];
    else if (opts.nonAscii && ch.codePointAt(0)! > 0x7e) {
      const name = BY_CHAR.get(ch);
      out += name ? `&${name};` : `&#${ch.codePointAt(0)};`;
    } else out += ch;
  }
  return out;
}

const REF = /&(?:#[xX]([0-9a-fA-F]+);?|#([0-9]+);?|([A-Za-z][A-Za-z0-9]*);)/g;

export function decodeHtmlEntities(input: string): string {
  return input.replace(REF, (whole, hex: string | undefined, dec: string | undefined, name: string | undefined, at: number) => {
    if (name !== undefined) return NAMED_ENTITIES[name] ?? whole;
    const cp = hex !== undefined ? parseInt(hex, 16) : parseInt(dec!, 10);
    if (cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff) || cp === 0) {
      throw new DecodeError(
        `This is not valid HTML: "${whole}" at position ${at + 1} does not stand for a character.`,
      );
    }
    return String.fromCodePoint(cp);
  });
}
