/**
 * JavaScript formatting, through Prettier's standalone build with the Babel
 * parser, so JSX and current syntax both work. Runs in format.worker.ts.
 */
import { format } from 'prettier/standalone';
import babel from 'prettier/plugins/babel';
import estree from 'prettier/plugins/estree';
import { syntaxError } from './errors';
import { MAX_JS_CHARS } from './minify';

export interface FormatOptions {
  indent: 2 | 4 | 'tab';
  semi: boolean;
  singleQuote: boolean;
}

export async function formatJs(code: string, options: FormatOptions): Promise<string> {
  if (code.length > MAX_JS_CHARS) throw new Error(`That is ${code.length.toLocaleString('en')} characters; this tool takes up to ${MAX_JS_CHARS.toLocaleString('en')}.`);
  try {
    return await format(code, {
      parser: 'babel',
      plugins: [babel, estree],
      tabWidth: options.indent === 'tab' ? 2 : options.indent,
      useTabs: options.indent === 'tab',
      semi: options.semi,
      singleQuote: options.singleQuote,
    });
  } catch (err) {
    const e = err as { message?: string; loc?: { start?: { line?: number; column?: number } } };
    throw syntaxError(e.message ?? 'This JavaScript could not be read.', e.loc?.start?.line, e.loc?.start?.column);
  }
}
