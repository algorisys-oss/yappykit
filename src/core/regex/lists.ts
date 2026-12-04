/**
 * The finishing steps of the regex list tools (match extractor, splitter):
 * which group to pull out, and tidying the list a run produced. The run itself
 * is ./run inside the worker; these only touch its output, so they are cheap
 * enough for the page.
 */

export interface GroupChoice {
  /** "n:2" for a numbered group, "s:name" for a named one, so a group named "2" cannot collide. */
  value: string;
  label: string;
}

export function groupChoices(groupCount: number, groupNames: readonly string[]): GroupChoice[] {
  const out: GroupChoice[] = [{ value: 'n:0', label: 'Whole match' }];
  for (let i = 1; i <= groupCount; i++) out.push({ value: `n:${i}`, label: `Group ${i}` });
  for (const name of groupNames) out.push({ value: `s:${name}`, label: `Group <${name}>` });
  return out;
}

/** The value runRegex expects for a choice. */
export const groupOf = (choice: string): number | string => (choice.startsWith('s:') ? choice.slice(2) : Number(choice.slice(2)));

export interface TidyOptions {
  trim?: boolean;
  dropEmpty?: boolean;
  /** Keep the first of each repeated value. Case sensitive, because regex output usually is. */
  unique?: boolean;
}

/** split() gives undefined for a capture group that took no part; it is shown as an empty line. */
export function tidyList(values: readonly (string | undefined)[], o: TidyOptions): string[] {
  let out = values.map((v) => (o.trim ? (v ?? '').trim() : (v ?? '')));
  if (o.dropEmpty) out = out.filter((v) => v !== '');
  if (o.unique) out = [...new Set(out)];
  return out;
}
