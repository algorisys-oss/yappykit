/**
 * Sponsors: the home page's "Powered by" line and "Sponsored by" grid, and one
 * card on every tool page.
 *
 * Every slot is a plain link with self-hosted text and an optional self-hosted
 * logo. No ad network, no third-party script, no tracking pixel, and no click
 * analytics either: "no file leaves the device" and the privacy policy stay
 * true with sponsors in place. Sponsors measure clicks on their own side, from
 * the UTM tags every sponsor link carries (utm_source=yappykit,
 * utm_medium=sponsor, utm_campaign=<slot>).
 *
 * The tool-page card sits between the article and the FAQ: below the working
 * area and away from every control, which is where docs/07 allows paid
 * placements. Its height is reserved, so a sponsor arriving never shifts the
 * page.
 *
 * To sell a slot, add an entry to SPONSORS (or set HEADLINE). With none, each
 * slot invites sponsors and links to the Contact page.
 */
import type { Messages } from '../i18n/messages/en';

export interface Sponsor {
  /** The product name, shown as the heading. */
  name: string;
  /** One short line about the product. English: sponsors write their own. */
  line: string;
  /** Where the link goes. Must be https. UTM tags are added for you. */
  url: string;
  /** Optional logo under /public, e.g. '/sponsors/acme.png'. Self-hosted only. */
  logo?: string;
}

/** The home page's "Powered by" sponsor, or null for no headline line. */
export const HEADLINE: Sponsor | null = null;

/**
 * Where people who want to sponsor can reach the maintainer directly, shown
 * under the home page grid. A plain profile link: no embed, no X script.
 */
export const SPONSOR_CONTACT = { handle: '@rajeshpillai', href: 'https://x.com/rajeshpillai' } as const;

/** The sponsor grid on the home page; tool pages each show one of these. */
export const SPONSORS: readonly Sponsor[] = [
  {
    name: 'Algorisys Technologies',
    line: 'Analytics, AI and software shaped to your industry.',
    url: 'https://www.algorisys.com/',
    logo: '/sponsors/algorisys.png',
  },
];

/** Where a link sits, recorded as utm_campaign so sponsors can tell slots apart. */
export type SponsorSlot = 'tool' | 'homepage' | 'powered_by';

/**
 * A logo must be a site path and the link an https URL: both land in markup
 * as attributes, so a typo cannot become a javascript: link or a third-party
 * image request.
 */
export function isValidSponsor(s: Sponsor): boolean {
  if (!s.name.trim() || !s.line.trim()) return false;
  if (s.logo !== undefined && !/^\/[\w./-]+$/.test(s.logo)) return false;
  try {
    return new URL(s.url).protocol === 'https:';
  } catch {
    return false;
  }
}

/** The sponsor's URL with our UTM tags. Tags the sponsor set themselves win. */
export function sponsorHref(s: Sponsor, slot: SponsorSlot): string {
  const u = new URL(s.url);
  const tags = { utm_source: 'yappykit', utm_medium: 'sponsor', utm_campaign: slot };
  for (const [k, v] of Object.entries(tags)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.toString();
}

/** One rendered slot: what both renderers (Solid and prerender) draw. */
export interface SponsorView {
  title: string;
  line: string;
  cta: string;
  href: string;
  /** A paid link: leaves the site and carries rel="sponsored". */
  external: boolean;
  logo?: string;
  /** Which slot a paid link sits in, for the click event. */
  slot?: SponsorSlot;
}

/** rel for a slot's link: paid and external, or an ordinary site link. */
export const sponsorRel = (v: SponsorView) => (v.external ? 'sponsored external noopener' : undefined);

const paid = (m: Messages, s: Sponsor, slot: SponsorSlot): SponsorView => ({
  title: s.name,
  line: s.line,
  cta: m.content.sponsorCta,
  href: sponsorHref(s, slot),
  external: true,
  logo: s.logo,
  slot,
});

/** The "sponsor this spot" invitation every empty slot shows. */
export const inviteView = (m: Messages, contactHref: string): SponsorView => ({
  title: m.content.sponsorOpenTitle,
  line: m.content.sponsorOpenLine,
  cta: m.content.sponsorOpenCta,
  href: contactHref,
  external: false,
});

/**
 * The sponsor a tool page shows: one per page, picked from the tool's key, so
 * the prerendered page and the hydrated one always agree and every sponsor
 * gets a fair share of pages.
 */
export function toolSponsorView(
  m: Messages,
  key: string,
  contactHref: string,
  sponsors: readonly Sponsor[] = SPONSORS,
): SponsorView {
  const live = sponsors.filter(isValidSponsor);
  // FNV-1a: a plain *31 hash keeps the low bits too regular, and with two
  // sponsors nearly every page landed on the same one.
  let h = 0x811c9dc5;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  const pick = live[h % Math.max(live.length, 1)];
  return pick ? paid(m, pick, 'tool') : inviteView(m, contactHref);
}

/** The home page grid: every valid sponsor, then the invitation tile. */
export function gridViews(m: Messages, contactHref: string, sponsors: readonly Sponsor[] = SPONSORS): SponsorView[] {
  return [...sponsors.filter(isValidSponsor).map((s) => paid(m, s, 'homepage')), inviteView(m, contactHref)];
}

/** The "Powered by" line, or null when no headline sponsor is set. */
export function headlineView(m: Messages, headline: Sponsor | null = HEADLINE): SponsorView | null {
  return headline && isValidSponsor(headline) ? paid(m, headline, 'powered_by') : null;
}
