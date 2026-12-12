import { serve } from '../workers/once';
import { minifyJs, type MinifyOptions } from './minify';
import { formatJs, type FormatOptions } from './format';

export type JsRequest = { kind: 'minify'; code: string; options: MinifyOptions } | { kind: 'format'; code: string; options: FormatOptions };

serve(async (r: JsRequest) => (r.kind === 'minify' ? (await minifyJs(r.code, r.options)).code : formatJs(r.code, r.options)));
