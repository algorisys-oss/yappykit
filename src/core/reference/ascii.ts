/**
 * The 128 ASCII codes, generated from the numbers so no base can be mistyped.
 * Codes 0 to 31 and 127 are control characters: they have names, not glyphs.
 */
import type { RefEntry } from './search';

export const CONTROL_NAMES = [
  ['NUL', 'Null'],
  ['SOH', 'Start of heading'],
  ['STX', 'Start of text'],
  ['ETX', 'End of text'],
  ['EOT', 'End of transmission'],
  ['ENQ', 'Enquiry'],
  ['ACK', 'Acknowledge'],
  ['BEL', 'Bell'],
  ['BS', 'Backspace'],
  ['HT', 'Horizontal tab'],
  ['LF', 'Line feed (new line)'],
  ['VT', 'Vertical tab'],
  ['FF', 'Form feed'],
  ['CR', 'Carriage return'],
  ['SO', 'Shift out'],
  ['SI', 'Shift in'],
  ['DLE', 'Data link escape'],
  ['DC1', 'Device control 1 (XON)'],
  ['DC2', 'Device control 2'],
  ['DC3', 'Device control 3 (XOFF)'],
  ['DC4', 'Device control 4'],
  ['NAK', 'Negative acknowledge'],
  ['SYN', 'Synchronous idle'],
  ['ETB', 'End of transmission block'],
  ['CAN', 'Cancel'],
  ['EM', 'End of medium'],
  ['SUB', 'Substitute'],
  ['ESC', 'Escape'],
  ['FS', 'File separator'],
  ['GS', 'Group separator'],
  ['RS', 'Record separator'],
  ['US', 'Unit separator'],
] as const;

/** Escapes people type for the control characters that have one. */
const ESCAPES: Record<number, string> = { 0: '\\0', 7: '\\a', 8: '\\b', 9: '\\t', 10: '\\n', 11: '\\v', 12: '\\f', 13: '\\r', 27: '\\e' };

function describe(n: number): { code: string; title: string; group: string } {
  if (n < 32) return { code: CONTROL_NAMES[n]![0], title: CONTROL_NAMES[n]![1], group: 'Control characters (0 to 31)' };
  if (n === 127) return { code: 'DEL', title: 'Delete', group: 'Delete (127)' };
  // A bare space would print as nothing, so it is shown by its name.
  if (n === 32) return { code: 'SP', title: 'Space', group: 'Printable characters (32 to 126)' };
  const ch = String.fromCharCode(n);
  let title = 'Symbol';
  if (n >= 48 && n <= 57) title = `Digit ${ch}`;
  else if (n >= 65 && n <= 90) title = `Capital ${ch}`;
  else if (n >= 97 && n <= 122) title = `Small ${ch}`;
  return { code: ch, title, group: 'Printable characters (32 to 126)' };
}

export const ASCII_TABLE: readonly RefEntry[] = Array.from({ length: 128 }, (_, n) => {
  const d = describe(n);
  const printable = n >= 32 && n < 127;
  const details = [
    { label: 'Dec', value: String(n), mono: true },
    { label: 'Hex', value: `0x${n.toString(16).toUpperCase().padStart(2, '0')}`, mono: true },
    { label: 'Oct', value: `0o${n.toString(8).padStart(3, '0')}`, mono: true },
    { label: 'Bin', value: `0b${n.toString(2).padStart(8, '0')}`, mono: true },
  ];
  if (ESCAPES[n]) details.push({ label: 'Escape', value: ESCAPES[n]!, mono: true });
  return {
    id: String(n),
    code: d.code,
    title: d.title,
    details,
    group: d.group,
    // A control character cannot be pasted usefully, so its decimal code is copied instead.
    copy: printable ? String.fromCharCode(n) : String(n),
    keywords: printable ? '' : 'control',
  };
});
