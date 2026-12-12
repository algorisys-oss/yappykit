/** Markup and its rules as one block that can be pasted straight into an HTML file. */
export function htmlCssSnippet(html: string, css: string): string {
  return `${html}\n\n<style>\n${css}\n</style>`;
}
