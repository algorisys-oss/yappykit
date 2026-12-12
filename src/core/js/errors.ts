/** "Unexpected token on line 3, column 7": one shape for both libraries' syntax errors. */
export function syntaxError(message: string, line?: number, column?: number): Error {
  const clean = message.replace(/\s*\(\d+:\d+\)\s*$/, '').split('\n')[0]!.trim();
  return new Error(line ? `${clean} on line ${line}, column ${column ?? 0}.` : clean);
}
