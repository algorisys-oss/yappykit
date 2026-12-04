/** Where a value sits in a document: object keys and array indexes from the root. */
export type PathPart = string | number;

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** JSONPath as most tools write it, which is also valid JavaScript after the $: $.store.book[0]["first name"]. */
export function formatPath(parts: readonly PathPart[]): string {
  let out = '$';
  for (const p of parts) {
    if (typeof p === 'number') out += `[${p}]`;
    else if (IDENT.test(p)) out += `.${p}`;
    else out += `[${JSON.stringify(p)}]`;
  }
  return out;
}

/** JSON Pointer (RFC 6901), the form JSON Patch and JSON Schema $ref use. */
export function jsonPointer(parts: readonly PathPart[]): string {
  return parts.map((p) => '/' + String(p).replace(/~/g, '~0').replace(/\//g, '~1')).join('');
}
