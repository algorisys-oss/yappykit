/**
 * A contact card as vCard 3.0 text, the version phone cameras read most
 * widely from a QR code. Only filled fields are written, because every line
 * makes the code denser and harder to scan.
 *
 * Lines end in CRLF as RFC 2426 asks. Long lines are not folded: folding is a
 * SHOULD, readers accept unfolded lines, and folding would add bytes.
 */

export interface Contact {
  first?: string;
  last?: string;
  org?: string;
  title?: string;
  mobile?: string;
  work?: string;
  email?: string;
  url?: string;
  street?: string;
  city?: string;
  region?: string;
  postcode?: string;
  country?: string;
  note?: string;
}

export function escapeVcard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r\n|\r|\n/g, '\\n');
}

export function vcardPayload(c: Contact): string {
  const t = (v?: string) => (v ?? '').trim();
  const e = (v?: string) => escapeVcard(t(v));
  const person = [t(c.first), t(c.last)].filter(Boolean).join(' ');
  if (!person && !t(c.org)) throw new Error('Type a name or an organisation. A contact card needs one of them.');
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${e(c.last)};${e(c.first)};;;`, `FN:${escapeVcard(person || t(c.org))}`];
  if (t(c.org)) lines.push(`ORG:${e(c.org)}`);
  if (t(c.title)) lines.push(`TITLE:${e(c.title)}`);
  if (t(c.mobile)) lines.push(`TEL;TYPE=CELL:${e(c.mobile)}`);
  if (t(c.work)) lines.push(`TEL;TYPE=WORK,VOICE:${e(c.work)}`);
  if (t(c.email)) lines.push(`EMAIL;TYPE=INTERNET:${e(c.email)}`);
  if (t(c.url)) lines.push(`URL:${e(c.url)}`);
  const adr = [c.street, c.city, c.region, c.postcode, c.country];
  if (adr.some((v) => t(v))) lines.push(`ADR;TYPE=WORK:;;${adr.map(e).join(';')}`);
  if (t(c.note)) lines.push(`NOTE:${e(c.note)}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}
