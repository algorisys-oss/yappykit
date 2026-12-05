/**
 * An SVG as a data: URI, written to stay readable.
 *
 * Base64 makes an SVG a third larger and unreadable. Percent-encoding the
 * whole thing works but turns every space and quote into three characters.
 * This escapes only what a URL or a CSS url("") cannot carry, and swaps the
 * SVG's double quotes for single ones so the URI can sit in double quotes.
 */

const UNSAFE = /[%#<>?[\\\]^`{|}\n\r\t"]/g;

export function svgDataUri(svg: string): string {
  const body = svg.includes("'") ? svg : svg.replace(/"/g, "'");
  return `data:image/svg+xml,${body.replace(UNSAFE, (c) => encodeURIComponent(c))}`;
}

/** The URI inside a CSS url(), for background-image and friends. */
export function cssUrl(svg: string): string {
  return `url("${svgDataUri(svg)}")`;
}
