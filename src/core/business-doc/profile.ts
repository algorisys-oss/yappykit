/**
 * The visitor's own details, kept on this device only if they ask.
 *
 * Someone who sends an invoice every month should not retype their address and
 * bank details each time, but nothing is stored unless they tick the box, and
 * "Forget" removes it. This module only turns a profile into text and back; the
 * page owns localStorage. What comes back from storage is checked field by
 * field, since another version of the site or a hand edit may have written it.
 *
 * Only the sender's side is kept: the customer, the items and the document
 * number change every time, and storing them would keep someone else's data
 * on this device for no reason.
 */
import { CURRENCIES } from '@core/calc/money';
import type { Paper } from './model';
import type { TaxRounding } from './totals';

/** One profile for every business-document tool: the same seller sends invoices, quotes and receipts. */
export const PROFILE_KEY = 'yappykit:business-doc:me';
const VERSION = 1;
const MAX_TEXT = 2000;

export interface Profile {
  name?: string;
  details?: string;
  currency?: string;
  taxLabel?: string;
  taxRounding?: TaxRounding;
  paper?: Paper;
  payment?: string;
  terms?: string;
}

const TEXT_FIELDS = ['name', 'details', 'taxLabel', 'payment', 'terms'] as const;

export function writeProfile(p: Profile): string {
  return JSON.stringify({ v: VERSION, ...p });
}

export function readProfile(stored: string | null): Profile | null {
  if (stored === null) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(stored);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== VERSION) return null;
  const p: Profile = {};
  for (const k of TEXT_FIELDS) if (typeof r[k] === 'string') p[k] = (r[k] as string).slice(0, MAX_TEXT);
  if (typeof r.currency === 'string' && CURRENCIES.some((c) => c.code === r.currency)) p.currency = r.currency;
  if (r.taxRounding === 'document' || r.taxRounding === 'line') p.taxRounding = r.taxRounding;
  if (r.paper === 'a4' || r.paper === 'letter') p.paper = r.paper;
  return p;
}
