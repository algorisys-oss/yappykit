/** Input a formatter cannot read, with where it went wrong when that is known (1-based). */
export class FormatError extends Error {
  override name = 'FormatError';
  constructor(
    message: string,
    readonly line: number | null = null,
    readonly column: number | null = null,
  ) {
    super(line ? `Line ${line}, column ${column}: ${message}` : message);
  }
}
