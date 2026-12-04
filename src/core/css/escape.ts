/**
 * Guards for the generators' previews, which build markup and a stylesheet
 * from what a person typed and put them into a shadow root.
 */

const HTML: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text that is safe inside an element or a quoted attribute. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => HTML[c]!);
}

/**
 * A free-typed CSS value cut down to one value: everything from the first
 * character that could end the declaration, close the rule or the <style>
 * element is dropped, and url() is refused outright because the tools promise
 * that nothing on the page reaches the network.
 */
export function safeCssValue(s: string): string {
  const cut = s.split(/[;{}<>]/)[0]!.trim();
  return /url\s*\(|@import|expression\s*\(/i.test(cut) ? '' : cut;
}
