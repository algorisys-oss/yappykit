/** A CSS rule, written the way a person would paste it: one declaration a line, two-space indent. */
export function cssRule(selector: string, declarations: string | readonly string[]): string {
  const list = typeof declarations === 'string' ? declarations.split('\n') : declarations;
  const body = list
    .map((d) => d.trim())
    .filter((d) => d !== '')
    .map((d) => `  ${d.endsWith(';') ? d : `${d};`}`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}
