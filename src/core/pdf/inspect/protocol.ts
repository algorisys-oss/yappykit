/**
 * What the page and the inspector worker say to each other. Kept free of
 * pdf-lib so a page can import it without pulling the parser onto the main
 * thread: everything here is a type or a string.
 */
import type { PdfReport } from './inspect';
import type { StripResult } from './clean';

export type InspectRequest =
  | { job: 'inspect'; bytes: Uint8Array }
  | { job: 'strip'; bytes: Uint8Array }
  | { job: 'flatten'; bytes: Uint8Array }
  | { job: 'count'; bytes: Uint8Array };

export type InspectReply =
  | { job: 'inspect'; report: PdfReport }
  | { job: 'count'; pages: number; encrypted: boolean }
  | { job: 'strip'; before: PdfReport; after: PdfReport; bytes: Uint8Array; removed: StripResult['removed'] }
  | { job: 'flatten'; before: PdfReport; bytes: Uint8Array | null; fields: number; signatures: number };

/**
 * Errors cross the worker boundary as a message string, so the reason a file
 * was refused travels as a fixed token the page turns back into words.
 */
export const ENCRYPTED = 'pdf:encrypted';
export const UNREADABLE = 'pdf:unreadable';
