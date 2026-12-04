/**
 * Text to a regular expression that matches it literally.
 *
 * Escapes only the syntax characters (^ $ \ . * + ? ( ) [ ] { } |) and "/".
 * Escaping anything else, "-" for instance, is an error in JavaScript's unicode
 * mode, while every one of these is accepted escaped by JavaScript, PCRE,
 * Python, Java, Go and .NET alike.
 */
export function escapeRegex(text: string, opts: { joinLines?: boolean; verbose?: boolean } = {}): string {
  const one = (s: string) => {
    const out = s.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
    return opts.verbose ? out.replace(/[ #]/g, '\\$&') : out;
  };
  if (!opts.joinLines) return one(text);
  return text
    .split(/\r\n|\n|\r/)
    .filter((l) => l !== '')
    .map(one)
    .join('|');
}
