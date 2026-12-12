/**
 * JavaScript minifying, through terser. Runs in minify.worker.ts: terser is
 * a full parser and optimiser, and its run time grows with the file.
 */
import { minify } from 'terser';
import { syntaxError } from './errors';

export interface MinifyOptions {
  /** Shorten local variable and function names. */
  mangle: boolean;
  /** Keep /*! ... *\/ and @license comments, which licences usually require. */
  keepLicense: boolean;
}

export const MAX_JS_CHARS = 5_000_000;

export async function minifyJs(code: string, options: MinifyOptions): Promise<{ code: string }> {
  if (code.length > MAX_JS_CHARS) throw new Error(`That is ${code.length.toLocaleString('en')} characters; this tool takes up to ${MAX_JS_CHARS.toLocaleString('en')}.`);
  try {
    const out = await minify(code, {
      compress: true,
      mangle: options.mangle,
      // Without a module flag terser treats input as a script, which is right for pasted code; ES module syntax still parses.
      module: /^\s*(import|export)\b/m.test(code),
      format: { comments: options.keepLicense ? 'some' : false },
    });
    return { code: out.code ?? '' };
  } catch (err) {
    const e = err as { message?: string; line?: number; col?: number };
    throw syntaxError(e.message ?? 'This JavaScript could not be read.', e.line, e.col !== undefined ? e.col + 1 : undefined);
  }
}
